"""Reading, writing and measuring sound. The other tools use it."""
import subprocess
import numpy as np

SR = 48000

def load(path, channels=2, af='anull'):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-i', str(path), '-vn', '-af', af, '-f', 'f32le', '-ac', str(channels), '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(np.float64)
    return x.reshape(-1, channels) if channels > 1 else x

def save(path, x, af='anull'):
    path.parent.mkdir(parents=True, exist_ok=True)
    x = x if x.ndim == 2 else x[:, None]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', str(x.shape[1]), '-ar', str(SR), '-i', '-', '-af', af, '-c:a', 'pcm_s24le', str(path)], input=x.astype(np.float32).tobytes(), check=True)

def lufs(x):
    """(loudness, true peak), the way the platforms measure it"""
    x = x if x.ndim == 2 else np.stack([x, x], 1)
    e = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-af', 'ebur128=peak=true', '-f', 'null', '-'], input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stderr.decode().split('Summary:')[1]
    return float(e.split('I:')[1].split('LUFS')[0]), float(e.split('Peak:')[1].split('dBFS')[0])

def gain(db): return 10 ** (np.asarray(db) / 20)
