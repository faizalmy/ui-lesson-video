"""Checks a finished video. What a tool can measure, so your eyes and ears are free for the rest.
  python3 tools/check.py out/my-lesson.mp4 [--listen]      --listen also reads the voice back with Whisper
OK passes. LOOK is worth a look and may be fine. FIX is broken."""
import argparse, json, subprocess, sys
import numpy as np
from audio import SR, load, lufs
from lesson import AT, BEAT, ENDS, FPS, LESSON, LINES, SECONDS, SOUND, lights, need_picture, placed, said, shown, too_many, unexplained

def frames(f, vf, w, h): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-i', f, '-vf', vf + ',format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout, np.uint8).reshape(-1, h, w)
def contrast(a, b):
    def light(c): v = [int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)]; v = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in v]; return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]
    x, y = sorted((light(a), light(b))); return (y + 0.05) / (x + 0.05)
at = lambda f: f'{f / FPS:.2f} s (beat {f / FPS / BEAT:.1f})'; bad = 0
def say(state, what):
    global bad; bad += state == 'FIX'; print(f'{state:5s}{what}')

if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); p.add_argument('file'); p.add_argument('--listen', action='store_true'); o = p.parse_args(); F = o.file; need_picture()
    i = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-count_frames', '-show_streams', '-show_format', '-of', 'json', F], capture_output=True, check=True).stdout); v, a = (next((s for s in i['streams'] if s['codec_type'] == t), None) for t in ('video', 'audio'))
    if not a: sys.exit('FIX  there is no sound in this file')
    n = int(v['nb_read_frames']); want = round(SECONDS * FPS); good = (v['width'], v['height'], v['codec_name'], v['pix_fmt'], v.get('color_space'), a['codec_name'], v['avg_frame_rate']) == (1080, 1920, 'h264', 'yuv420p', 'bt709', 'aac', f'{FPS}/1')
    say('OK' if good and n == want and not v['has_b_frames'] else 'FIX', f'file: {v["width"]}x{v["height"]}, {v["codec_name"]} {v["pix_fmt"]} {v.get("color_space")}, {n} of {want} frames at {v["avg_frame_rate"]}, {a["codec_name"]}, {int(i["format"]["size"]) / 2 ** 20:.1f} MB' + (', has B-frames: use tools/finish.py' if v['has_b_frames'] else ''))

    # sound
    x = load(F, af='aresample=async=1:first_pts=0'); loud, peak = lufs(x); say('OK' if -16.5 <= loud <= -13.5 and peak <= -1 else 'FIX', f'loudness: {loud:.1f} LUFS (-16.5 to -13.5), true peak {peak:.1f} dB (-1 or less)')
    m = load(SOUND / 'mix.wav').mean(1)[:10 * SR]; y = x.mean(1)[:10 * SR]; k = len(m) + len(y); c = np.fft.irfft(np.fft.rfft(y, k) * np.conj(np.fft.rfft(m, k))); s = int(c.argmax()); s = s - k if s > k // 2 else s
    same = c.max() / np.sqrt((m ** 2).sum() * (y ** 2).sum()); say('OK' if abs(s) / SR < 0.03 and same > 0.95 else 'FIX', f'the sound is the latest mix, {1000 * s / SR:+.0f} ms from where it should be' if same > 0.95 else 'the sound isn\'t the latest mix: run tools/finish.py again')

    # picture
    g = frames(F, 'fps=30,scale=135:240', 135, 240).astype(np.int16); d = np.abs(np.diff(g, axis=0)).mean((1, 2)); still, run = [], None
    for j, q in enumerate(np.append(d < 0.02, False)):
        if q and run is None: run = j
        if not q and run is not None: still += [(run / 30, j / 30)] if j - run >= 21 else []; run = None
    say('LOOK' if still else 'OK', 'nothing stands still for 0.7 s or more' if not still else 'the picture stands still: ' + ', '.join(f'{a:.1f} to {z:.1f} s' for a, z in still))
    g = frames(F, 'scale=270:480:flags=area', 270, 480).astype(np.float32); tile = lambda q: np.abs(q).reshape(len(q), 32, 15, 18, 15).mean((2, 4)); d1 = tile(np.diff(g, axis=0)); odd = (np.minimum(d1[:-1], d1[1:]) - tile(g[2:] - g[:-2])).reshape(len(g) - 2, -1); top = odd.max(1)
    near = lambda j: np.sort([top[k] for k in range(max(0, j - 8), min(len(top), j + 9)) if abs(k - j) > 1])[-3] # while the camera moves, strokes sliding past look odd too, several frames in a row. A real one stands alone
    hits = [j for j in np.argsort(-top)[:40] if top[j] > max(25, 12 * near(j))][:6]; say('LOOK' if hits else 'OK', 'no frame is unlike both its neighbors' if not hits else 'a frame unlike both its neighbors: ' + ', '.join(f'{at(j + 1)} near x {odd[j].argmax() % 18 * 60 + 30}, y {odd[j].argmax() // 18 * 60 + 30}' for j in sorted(hits)))
    W = placed()['words']; g = frames(F, 'crop=900:230:100:210', 900, 230).astype(np.int16); moving = []
    for j, line in enumerate(LINES): # from when the last word's block has landed until the next headline
        a, z = round((max(lights(j)[-1], AT[j]) + 1.3) * BEAT * FPS), round((ENDS[j] - 0.1) * BEAT * FPS)
        if z - a > 6: q = g[a:z]; moving.append((int((np.abs(np.diff(q, axis=0)) > 24).any(0).sum()), shown(line)))
    worst = max(moving, default=(0, '')); say('OK' if worst[0] <= 5 else 'FIX', f'standing headlines stand still ({len(moving)} looked at)' if worst[0] <= 5 else f'a standing headline flickers: "{worst[1]}", {worst[0]} pixels')

    # words
    over = too_many(); say('LOOK' if over else 'OK', 'few enough words at a time' if not over else 'a lot to read at once: ' + '; '.join(over))
    lost = unexplained(); say('LOOK' if lost else 'OK', 'every number in the words says what it counts' if not lost else 'a number nobody can place: ' + '; '.join(lost))
    fast = [f'"{shown(l)}" ({len(shown(l)) / ((z - a) * BEAT):.0f} letters a second)' for l, a, z in zip(LINES, AT, ENDS) if len(shown(l)) / ((z - a) * BEAT) > 14]; say('LOOK' if fast else 'OK', 'every headline is up long enough to read' if not fast else 'gone quickly: ' + '; '.join(fast))
    K = LESSON['look']; low = [f'{n} {contrast(x, y):.1f}:1 (needs {need})' for n, x, y, need in (('headline', K['ink'], K['desk'][1], 4.5), ('words not said yet', K['waiting'], K['desk'][1], 3), ('small lines', K['label'], K['desk'][1], 4.5), ('words in the block', K['onInk'], K['ink'], 4.5), ('marks on the part', K['ink'], K['card'], 4.5)) if contrast(x, y) < need]
    say('FIX' if low else 'OK', 'the words stand out from what\'s behind them' if not low else 'hard to read: ' + ', '.join(low))
    if o.listen and W:
        from place import listen, word_times; lang = LESSON.get('language', 'en'); words = [w for l in LINES for w in said(l).split()]; s, _, same = word_times(words, listen(F, 'small.en' if lang == 'en' else 'small', lang)); lit, heard, k = [], [], 0
        for line, t in zip(LINES, W):
            j = 0
            for sh, w, _ in line:
                if sh: lit.append(t[j] * BEAT); heard.append(s[k]); j += 1
                k += len(w)
        off = np.array(lit) - np.array(heard); say('OK' if same > 0.97 and np.abs(np.median(off)) < 0.1 else 'LOOK', f'read back with music and effects: {100 * same:.0f}% of the script; a word lights {np.median(off):+.2f} s from when it\'s heard, 9 of 10 within {np.percentile(np.abs(off), 90):.2f}, {np.abs(off).max():.2f} at worst')
    print('\nNow the part no tool can do: play it at full speed on a phone, once without sound and once with. ' + ('Something above needs fixing first.' if bad else '')); sys.exit(bad > 0)
