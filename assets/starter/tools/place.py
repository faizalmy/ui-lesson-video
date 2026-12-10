"""Puts a voice recording on the lesson's lines: cuts it in its own pauses, one piece per headline, and finds when each word is said.
  python3 tools/place.py <recording> [--fit] [--model small.en]
The recording is the whole script read once, in order, with a short pause after each sentence (python3 tools/lesson.py prints it).
Your own voice or any service's. The file itself is never touched.
A sentence may run over several headlines. Without a pause between them the recording isn't cut there, and the next headline comes in on its first word.
--fit: when the voice needs more room, move the lines in lesson.json. The picture and the sounds are timed from their lines, so they follow.
Nothing leaves this computer: Whisper listens here. It needs faster-whisper, mlx-whisper or openai-whisper (pip install faster-whisper),
and fetches its model the first time.
A line starts just after its headline comes in. To land its key word on a beat instead, give the line "land": 2 in lesson.json (2 beats after it).
Writes sound/voice.wav, src/voice.json (when each word lights up) and out/captions.srt."""
import argparse, difflib, hashlib, json, math, pathlib, re, subprocess, sys
import numpy as np
from audio import SR, gain, load, save
from lesson import AT, BEAT, BEATS, ENDS, HERE, LESSON, LINES, OUT, SECONDS, SOUND, WORDS, said

BETWEEN = 0.12 # seconds between two lines, at least
PAUSE = 0.12   # a shorter silence is part of a word, such as the stop before a d or a k, and never cut

# ---------------------------------------------------------------- listening
def listen(path, model, language):
    """[(word, start, end)] in seconds"""
    how = dict(language=language, word_timestamps=True, condition_on_previous_text=False)
    try:
        from faster_whisper import WhisperModel
        try: m = WhisperModel(model, compute_type='int8', local_files_only=True)
        except Exception: print(f'fetching the {model} model, once'); m = WhisperModel(model, compute_type='int8')
        return [(w.word, w.start, w.end) for s in m.transcribe(str(path), **how)[0] for w in s.words]
    except ImportError: pass
    try:
        import mlx_whisper
        r = mlx_whisper.transcribe(str(path), path_or_hf_repo=f'mlx-community/whisper-{model}' + ('' if 'turbo' in model else '-mlx'), **how)
    except ImportError:
        try: import whisper
        except ImportError: sys.exit('No Whisper here to find the words with. Run: pip install faster-whisper')
        r = whisper.load_model(model).transcribe(str(path), **how)
    return [(w['word'], float(w['start']), float(w['end'])) for s in r['segments'] for w in s['words']]

def heard(path, model, language):
    """listens once per recording: a second run, after a change to the words or the times, starts at once"""
    of, f = [hashlib.sha1(pathlib.Path(path).read_bytes()).hexdigest(), model, language], SOUND / 'heard.json'
    if f.exists():
        was = json.loads(f.read_text())
        if was['of'] == of: return was['words']
    words = listen(path, model, language); SOUND.mkdir(exist_ok=True); f.write_text(json.dumps({'of': of, 'words': words}))
    return words

ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'twenty thirty forty fifty sixty seventy eighty ninety'.split()
def number(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10 - 2] + (ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + 'hundred' + (number(n % 100) if n % 100 else '')
    return number(n // 1000) + 'thousand' + (number(n % 1000) if n % 1000 else '') if n < 10 ** 6 else str(n)
def letters(word):
    """"28" and "twenty eight" are the same letters, so it doesn't matter which one was heard"""
    word = re.sub(r'(?<=\d)[.](?=\d)', 'point', re.sub(r'(?<=\d),(?=\d{3})', '', word.lower()))
    return ''.join(c for c in re.sub(r'\d+', lambda m: number(int(m[0])), word) if c.isalnum())

def word_times(words, said_as):
    """when each scripted word starts and ends, matched letter by letter, however the listener splits or spells them"""
    H = []
    for w, a, z in said_as:
        w = letters(w); H += [(c, a + (z - a) * k / len(w), a + (z - a) * (k + 1) / len(w)) for k, c in enumerate(w)]
    L = [letters(w) for w in words]
    m = difflib.SequenceMatcher(None, ''.join(L), ''.join(c for c, *_ in H), autojunk=False)
    if m.ratio() < 0.9: sys.exit(f'What I hear isn\'t the script ({100 * m.ratio():.0f}% the same):\n  script: {" ".join(words)}\n  heard:  {"".join(w for w, *_ in said_as).strip()}')
    pairs = [(b.a + k, H[b.b + k]) for b in m.get_matching_blocks() for k in range(b.size)]
    i, first = [k for k, _ in pairs], np.cumsum([0] + [len(w) for w in L])
    return np.interp(first[:-1], i, [h[1] for _, h in pairs]), np.interp(first[1:] - 1, i, [h[2] for _, h in pairs]), m.ratio()

def silences(x):
    """[(from, to)] where nobody speaks, in seconds, judged against this recording's own voice and its own background"""
    h = SR // 200
    db = 10 * np.log10(np.convolve(x ** 2, np.ones(2 * h) / (2 * h), 'same')[::h] + 1e-12)
    voice, room = np.percentile(db, 95), np.percentile(db, 3)
    out, since = [], None
    for i, q in enumerate(np.append(db < min(voice - 15, max(room + 8, voice - 32)), False)):
        if q and since is None: since = i
        if not q and since is not None:
            if i - since >= 10: out.append((since * h / SR, i * h / SR))
            since = None
    return out

# ---------------------------------------------------------------- placing
def cut(count, start, end, quiet, length):
    """where each line starts and stops in the recording, and whether it runs on from the line before.
    Between two lines that's the longest pause around the place where one ends and the next begins. No pause: one sentence over two headlines"""
    on, off, runs, k = [next((z for a, z in quiet if a == 0), 0)], [], [False], 0
    for c in count[:-1]:
        k += c
        near = [(a, z) for a, z in quiet if a > 0 and z - a >= PAUSE and z > start[k - 1] + 0.05 and a < end[k] - 0.02]
        a, z = max(near, key=lambda q: q[1] - q[0]) if near else (start[k], start[k])
        off.append(a); on.append(z); runs.append(not near)
    return on, off + [next((a for a, z in quiet if z >= length - 0.02), length)], runs

def fit(lead, on, off, runs):
    """the lines' beats, moved later where the voice needs it, and how many beats the film then has.
    A line keeps at least the room it had, for what happens in it, and moves by half beats, so its sounds stay on the music.
    Only a line that runs on from the one before comes in exactly on its first word, which may also be earlier"""
    at, free, moved, says = [], 0.0, 0.0, 0.0
    for i, was in enumerate(AT):
        if runs[i]: says += on[i] - on[i - 1]; at.append(math.floor(says / BEAT * 100) / 100); moved = max(moved, at[i] - was)
        else: moved = math.ceil(round(max(moved, max(free, free + BETWEEN - lead[i]) / BEAT - was) * 2, 3)) / 2; at.append(round(was + moved, 3)); says = at[i] * BEAT + lead[i]
        free = says + off[i] - on[i]
    return at, max(math.ceil(BEATS + moved), math.ceil(free / BEAT) + 4)

def write_times(at, beats):
    p = HERE / 'lesson.json'; s = p.read_text()
    for l, b in zip(LESSON['lines'], at):
        s, n = re.subn(rf'("id":\s*"{re.escape(l["id"])}",\s*"at":\s*)[\d.]+', lambda m: f'{m[1]}{b:g}', s)
        if n != 1: sys.exit(f'I can\'t find "id": "{l["id"]}", "at": ... in lesson.json. Change the times by hand: {at}, {beats} beats in all')
    p.write_text(re.sub(r'("beats":\s*)\d+', lambda m: f'{m[1]}{beats}', s, count=1))

if __name__ == '__main__':
    language = LESSON.get('language', 'en')
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('recording'); p.add_argument('--fit', action='store_true'); p.add_argument('--model', default='small.en' if language == 'en' else 'small'); o = p.parse_args()

    x = load(o.recording, 1, 'highpass=f=60')
    count = [len(said(l).split()) for l in LINES]; words = [w for l in LINES for w in said(l).split()]
    start, end, same = word_times(words, heard(o.recording, o.model, language))
    quiet = silences(x)
    on, off, runs = cut(count, start, end, quiet, len(x) / SR)
    for k in range(len(words)): start[k] = max([start[k]] + [z for a, z in quiet if a > 0 and a - 0.05 <= start[k] < z]) # after a pause a word starts where the sound does: the listener puts it too early
    start[np.cumsum([0] + count[:-1])] = on

    # each line's start, from when its headline comes in
    lead, shows, k = [], [], 0
    for i, (line, l) in enumerate(zip(LINES, LESSON['lines'])):
        seen, key = [], on[i]
        for word, spoken, star in line:
            if word: seen.append(start[k] - on[i]); key = start[k] if star else key
            k += len(spoken)
        shows.append(seen); lead.append(l['land'] * BEAT - (key - on[i]) if 'land' in l else 0.25 * BEAT if i else 0.12)
        if runs[i] and 'land' in l: sys.exit(f'"{l["id"]}" runs on from the line before it, so the voice decides when its word comes. Take its "land" out, or give one to the line that starts the sentence')
    speaks = []
    for i, (a, z) in enumerate(zip(on, off)): b = speaks[-1][0] + a - on[i - 1] if runs[i] else AT[i] * BEAT + lead[i]; speaks.append((b, b + z - a))

    wrong = []
    for i, (a, z) in enumerate(speaks):
        name = LESSON['lines'][i]['id']
        if a < AT[i] * BEAT - 0.02: wrong.append(f'"{name}" starts {AT[i] * BEAT - a:.2f} s before its headline is there' + ('' if runs[i] else '. Land it later'))
        if i and not runs[i] and a < speaks[i - 1][1] + BETWEEN - 1e-6: wrong.append(f'"{name}" starts {a - speaks[i - 1][1]:.2f} s after the line before it ends. It needs {BETWEEN}')
        if z > ENDS[i] * BEAT + 0.05: wrong.append(f'"{name}" ends {z - ENDS[i] * BEAT:.2f} s after its headline is gone')
    if wrong:
        at, beats = fit(lead, on, off, runs)
        times = ', '.join(f'{l["id"]} {b:g}' for l, b in zip(LESSON['lines'], at))
        if min(lead) < -0.02 or not o.fit: sys.exit('The voice doesn\'t fit the headlines:\n  ' + '\n  '.join(wrong) + f'\nThese times would fit: {times}, {beats} beats in all.\nRun this again with --fit to use them')
        write_times(at, beats); print(f'lesson.json now has the times the voice needs, {beats} beats in all. Placing it:', flush=True)
        failed = subprocess.run([sys.executable, __file__, o.recording, '--model', o.model]).returncode
        less = [f'{l["id"]} {z - a:.3g} (had {y - x:.3g})' for l, a, z, x, y in zip(LESSON['lines'], at, at[1:], AT, AT[1:]) if z - a < y - x - 0.01]
        if less and not failed: print(f'The voice runs on, so these lines have fewer beats than they had: {", ".join(less)}. Check that everything in them still happens in time')
        sys.exit(failed)

    first = [i for i, r in enumerate(runs) if not r]; last = [i - 1 for i in first[1:]] + [len(on) - 1] # a line and those that run on from it are one piece
    out, level = np.zeros(round(SECONDS * SR)), [10 * np.log10((x[round(on[i] * SR):round(off[j] * SR)] ** 2).mean()) for i, j in zip(first, last)]
    for i, j, l in zip(first, last, level):
        a, z = on[i], off[j]; lo = max(0, a - min(0.05, (a - off[i - 1]) / 2 if i else a)); hi = min(len(x) / SR, z + min(0.12, (on[j + 1] - z) / 2 if j + 1 < len(on) else 0.12)) # a little of the pause on both sides
        s = x[round(lo * SR):round(hi * SR)] * gain(np.clip(np.median(level) - l, -2, 2))                                                                      # the loudest and softest pieces meet, by 2 dB at most
        f, g = round(0.01 * SR), min(len(s) // 2, round(0.05 * SR)); s[:f] *= np.linspace(0, 1, f); s[-g:] *= np.linspace(1, 0, g)
        b = max(0, round((speaks[i][0] - (a - lo)) * SR)); s = s[:len(out) - b]; out[b:b + len(s)] += s
    save(SOUND / 'voice.wav', out)
    lit = [[round((a + t) / BEAT, 2) for t in seen] for (a, _), seen in zip(speaks, shows)]
    (HERE / 'src/voice.json').write_text(json.dumps({'words': lit, 'speaks': [[round(a, 3), round(z, 3)] for a, z in speaks], 'from': WORDS}) + '\n')

    def stamp(t): t = round(t * 1000); return f'{t // 3600000:02d}:{t // 60000 % 60:02d}:{t // 1000 % 60:02d},{t % 1000:03d}'
    OUT.mkdir(exist_ok=True); until = [a for a, _ in speaks[1:]] + [SECONDS]
    (OUT / 'captions.srt').write_text(''.join(f'{i + 1}\n{stamp(a)} --> {stamp(min(z + 0.4, until[i]))}\n{said(LINES[i])}\n\n' for i, (a, z) in enumerate(speaks)))
    for i, (a, z) in enumerate(speaks): print(f'  {a:5.2f} to {z:5.2f} s  {"... " * runs[i]}{said(LINES[i])}')
    by3 = ' '.join(said(l) for l, (_, z) in zip(LINES, speaks) if z <= 3.05) or 'nothing yet'
    print(f'{len(words)} words, {len(words) / sum(z - a for a, z in speaks) * 60:.0f} a minute while speaking, {100 * same:.0f}% heard as written\nsaid by 3 seconds: {by3}\nNow: python3 tools/mix.py, and npm run picture (the words light up at other times)')
