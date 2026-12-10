"""Makes the sounds a lesson needs from nothing, so they belong to nobody else: short effects in sound/fx, and sound/bed.wav, a plain beat at the lesson's speed.
The beat is a stand-in. You may post it, but a track you like and have the right to use will carry the video better (lesson.json, sound.music).
  python3 tools/sounds.py"""
import numpy as np
from audio import SR, gain, save
from lesson import BEAT, BEATS, SOUND

rng = np.random.default_rng(5); T = lambda s: np.arange(round(s * SR)) / SR
def band(s, lo, hi):
    """noise between two pitches, with soft edges"""
    n = round(s * SR); f = np.maximum(np.fft.rfftfreq(n, 1 / SR), 1); p = np.fft.rfft(rng.standard_normal(n)) * np.exp(-np.maximum(0, np.log2(lo / f)) ** 2 * 6 - np.maximum(0, np.log2(f / hi)) ** 2 * 6); x = np.fft.irfft(p, n); return x / np.abs(x).max()
def fall(s, a, z, speed, decay):
    """a note that slides from one pitch to another and dies away"""
    t = T(s); f = z + (a - z) * np.exp(-t / speed); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / decay)
def sweep(s, path, peak, wide=0.9):
    """air moving past: bands of noise, each loudest when the sweep reaches its pitch"""
    t = T(s); u = t / s; center = np.interp(u, np.linspace(0, 1, len(path)), np.log2(path)); out = np.zeros((len(t), 2))
    for f in 2 ** np.arange(7, 13.6, 0.5): out += np.stack([band(s, f, f * 1.41), band(s, f, f * 1.41)], 1) * np.exp(-(((np.log2(f) - center) / wide) ** 2))[:, None]
    return out * (np.where(u < peak, (u / peak) ** 2, ((1 - u) / (1 - peak)) ** 1.6))[:, None]
def room(x, s=0.07, wet=0.18):
    """a small room, different left and right, so nothing sounds pasted on"""
    x = x if x.ndim == 2 else np.stack([x, x], 1); t = T(s); n = len(x) + len(t); out = np.zeros((n, 2)); out[:len(x)] = x
    for c in (0, 1): h = band(s, 400, 6000) * np.exp(-t / (s / 4)); out[:, c] += wet * np.fft.irfft(np.fft.rfft(x[:, c], n) * np.fft.rfft(h, n), n) / np.sqrt((h ** 2).sum())
    return out
def finish(x): x = room(x); k = round(0.02 * SR); x[-k:] *= np.linspace(1, 0, k)[:, None]; return x / np.abs(x).max() * gain(-3)

t = T(0.08)
FX = {
    'tick': np.sin(2 * np.pi * 2900 * t) * np.exp(-t / 0.004) + 0.5 * band(0.08, 3000, 9000) * np.exp(-t / 0.002),                                             # a number counts, a list line lands
    'click': np.sin(2 * np.pi * 1750 * t) * np.exp(-t / 0.007) + 0.5 * np.sin(2 * np.pi * 2900 * t) * np.exp(-t / 0.004) + 0.8 * band(0.08, 2000, 8000) * np.exp(-t / 0.0025), # something is pressed
    'tock': np.sin(2 * np.pi * 980 * t) * np.exp(-t / 0.014) + 0.5 * np.sin(2 * np.pi * 1560 * t) * np.exp(-t / 0.009) + 0.4 * band(0.08, 1500, 5000) * np.exp(-t / 0.003),    # a second passes, a thing meets a line
    'snap': fall(0.16, 1500, 520, 0.018, 0.04) + 0.5 * np.pad(band(0.03, 2500, 8000) * np.exp(-T(0.03) / 0.003), (0, round(0.16 * SR) - round(0.03 * SR))),    # something jumps into place
    'drop': fall(0.3, 620, 170, 0.07, 0.1),                                                                                                                      # something is wrong, or sinks
    'thump': 0.7 * fall(0.4, 170, 55, 0.035, 0.13) + fall(0.4, 560, 130, 0.022, 0.07) + 0.2 * np.pad(band(0.03, 1000, 5000) * np.exp(-T(0.03) / 0.004), (0, round(0.4 * SR) - round(0.03 * SR))), # the fix, the last line. Most of it is high enough for a phone's speaker
    'swish': sweep(0.26, [700, 2600, 4200], 0.45),                                                                                                               # something slides or is drawn
    'whoosh': sweep(0.62, [260, 1500, 520], 0.5),                                                                                                                # the camera goes somewhere
}

def bed(beats):
    """four chords round and round: kick, hats, a rim on two and four, a bass and a soft electric piano"""
    n = round((beats + 2) * BEAT * SR); drums, keys = np.zeros((n, 2)), np.zeros((n, 2)); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    def put(track, beat, x, db=0.0, pan=0.0):
        a = round(beat * BEAT * SR)
        if 0 <= a < n: x = x[:n - a]; track[a:a + len(x)] += x[:, None] * gain(db) * np.array([1 - max(0, pan), 1 + min(0, pan)])
    kick = fall(0.3, 150, 48, 0.028, 0.1); hats = [band(0.07, 7000, 12000) * np.exp(-T(0.07) / d) for d in (0.016, 0.006)]; rim = band(0.12, 900, 3800) * np.exp(-T(0.12) / 0.022)
    def note(m, s): t = T(s); f = hz(m); return (np.sin(2 * np.pi * f * t + 1.1 * np.exp(-t / 0.12) * np.sin(2 * np.pi * 2 * f * t)) * np.exp(-t / (s / 3.2)) * np.minimum(1, t / 0.004))
    def low(m, s): t = T(s); f = hz(m); return sum(np.sin(2 * np.pi * f * h * t) / h ** 1.7 for h in (1, 2, 3, 4)) * np.minimum(1, t / 0.005) * np.minimum(1, (s - t) / 0.03)
    for b in range(beats + 1):
        put(drums, b, kick, -2); put(drums, b + 0.5, hats[0], -15, 0.25); put(drums, b + 0.25, hats[1], -24, -0.3); put(drums, b + 0.75, hats[1], -21, -0.3)
        if b % 2: put(drums, b, rim, -11, -0.1)
    for bar in range(beats // 4 + 1):
        root, chord = [(33, (57, 60, 64, 71)), (29, (57, 60, 64, 67)), (36, (55, 60, 64, 71)), (31, (55, 59, 62, 69))][bar % 4]
        for at, s in ((0, 0.6), (0.75, 0.3), (1.5, 0.45), (2.75, 0.3), (3.5, 0.35)): put(keys, bar * 4 + at, low(root, s * BEAT), -10)
        for at, db in ((0, -17), (1.5, -20), (3.25, -23)):
            for k, m in enumerate(chord): put(keys, bar * 4 + at, note(m, 1.3), db - 1.5 * k, (k - 1.5) / 4)
    since = (np.arange(n) / SR) % BEAT; keys *= (1 - 0.55 * np.exp(-since / 0.09))[:, None] # everything steps back for the kick
    return np.tanh((drums + keys) * 1.3)[:round(beats * BEAT * SR)] * 0.8

if __name__ == '__main__':
    for name, x in FX.items(): save(SOUND / 'fx' / f'{name}.wav', finish(x))
    save(SOUND / 'bed.wav', bed(BEATS)); print('sound/fx:', ', '.join(FX), '| sound/bed.wav:', f'{BEATS} beats, {BEATS * BEAT:.1f} s')
