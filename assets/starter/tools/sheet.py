"""Frames from a finished video, to see a movement or a moment as it really came out
  python3 tools/sheet.py out/my-lesson.mp4 <from beat> <to beat> [frames=20]      small frames in a row -> out/sheet.png
  python3 tools/sheet.py out/my-lesson.mp4 <beat>                                 one frame at full size -> out/frame.png"""
import subprocess, sys
import numpy as np
from lesson import BEAT, FPS, OUT

F = sys.argv[1]; a, *to = map(float, sys.argv[2:]); z = to[0] if to else a; n = int(to[1]) if len(to) > 1 else 20; pick = sorted({round(b * BEAT * FPS) for b in np.linspace(a, z, n)}); cols = min(10, len(pick)); rows = -(-len(pick) // cols)
small = f',scale=270:-2:flags=area,tile={cols}x{rows}:padding=8:color=0x303030' if to else ''; these = '+'.join('eq(n\\,%d)' % f for f in pick); png = OUT / ('sheet.png' if to else 'frame.png')
subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-y', '-i', F, '-vf', f'select={these}{small}', '-fps_mode', 'vfr', '-frames:v', '1', str(png)], check=True); print(png.relative_to(OUT.parent))
if to:
    for r in range(rows): print(f'row {r + 1}, beats:', ' '.join(f'{f / FPS / BEAT:.2f}' for f in pick[r * cols:(r + 1) * cols]))
