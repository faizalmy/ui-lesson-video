"""The picture (out/picture.mp4) and the sound (sound/mix.wav) -> the file to post
  python3 tools/finish.py out/my-lesson.mp4 [--max-mb 100]
No B-frames, key frames only where a headline changes, and a gentle deblocking filter: with the usual settings the compression redraws standing words slightly differently every few frames, and a still headline shimmers."""
import argparse, pathlib, subprocess, sys
from lesson import AT, BEAT, FPS, OUT, SECONDS, SOUND, need_picture

p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); p.add_argument('file'); p.add_argument('--max-mb', type=float, default=100); o = p.parse_args()
need_picture()
if not (SOUND / 'mix.wav').exists(): sys.exit('There is no sound yet. Run: python3 tools/mix.py')
for crf in range(12, 30, 2):
    subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-y', '-i', OUT / 'picture.mp4', '-i', SOUND / 'mix.wav', '-map', '0:v', '-map', '1:a', '-t', f'{SECONDS:.4f}', '-c:v', 'libx264', '-preset', 'slow', '-crf', str(crf), '-profile:v', 'high', '-pix_fmt', 'yuv420p',
                    '-bf', '0', '-g', '9999', '-sc_threshold', '0', '-refs', '1', '-x264-params', 'deblock=-2,-2', '-force_key_frames', ','.join(f'{round(a * BEAT * FPS) / FPS:.4f}' for a in AT), '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-movflags', '+faststart', o.file], check=True)
    mb = pathlib.Path(o.file).stat().st_size / 2 ** 20
    if mb <= o.max_mb: break
print(f'{o.file}: {mb:.1f} MB, {SECONDS:.2f} s, quality {crf} (12 is the best here, over 20 starts to show)')
