"""The video's sound: the voice (sound/voice.wav, if there is one), the music and the effects in lesson.json -> sound/mix.wav
  python3 tools/mix.py
A cue is [line, beats after it or a word of its headline, effect, dB over the music, why]. The level is worked out from the music under it, at the effect's own pitch,
so it holds with any track, and an effect never covers a word."""
import sys
import numpy as np
from audio import SR, gain, load, lufs, save
from lesson import BEAT, HERE, LESSON, SECONDS, SOUND, beat, placed

S, N = LESSON['sound'], round(SECONDS * SR)
VOICE = -16.0                                  # LUFS, measured only while it speaks
UNDER = S.get('musicUnderVoice', 10)           # dB
TARGET = S.get('loudness', -15.0)              # LUFS, the whole video
T = np.arange(N) / SR

def part(x, lo, hi):
    """only what sounds between two pitches"""
    p, f = np.fft.rfft(x, axis=0), np.fft.rfftfreq(len(x), 1 / SR)
    p[(f < lo) | (f >= hi)] = 0
    return np.fft.irfft(p, len(x), axis=0)

# ---- music
track = HERE / S['music']['file']
if not track.exists() or not (SOUND / 'fx').exists(): sys.exit(f'{S["music"]["file"]} or the effects aren\'t there yet. Run: python3 tools/sounds.py')
start = round(S['music'].get('from', 0) * SR)
bed = load(track)[start:start + N].copy()
if len(bed) < N: sys.exit(f'The music ends {(N - len(bed)) / SR:.1f} s before the video does. Run tools/sounds.py again, start the track earlier (sound.music.from), or use a longer one')
for a, p, z, q in S.get('quiet', []):          # the kick and the bass leave while something is wrong, and are back on the fix
    out = np.clip(np.minimum((T - beat(a, p) * BEAT) / 0.12 + 1, (beat(z, q) * BEAT - T) / 0.01), 0, 1)[:, None]
    bed = bed * (1 - out) + part(bed, 260, SR) * out

# ---- voice
speaks, voice, talk = placed()['speaks'], np.zeros((N, 2)), np.zeros(N, bool)
for a, z in speaks: talk[round(a * SR):round(z * SR)] = True
if speaks:
    voice = load(SOUND / 'voice.wav', af='highpass=f=75')
    voice *= gain(VOICE - lufs(voice[talk])[0])
    bed *= gain(VOICE - UNDER - lufs(bed[talk])[0])
    end = speaks[-1][1]                        # after the last word the music comes up
    bed *= gain(np.interp(T, [0, end + 0.1, end + 0.9], [0, 0, UNDER - 3]))[:, None]
else:
    bed *= gain(VOICE - lufs(bed)[0])

# ---- effects
fx, told = np.zeros((N, 2)), []
for line, after, name, over, *why in sorted(S['cues'], key=lambda c: beat(c[0], c[1])):
    s, when = load(SOUND / 'fx' / f'{name}.wav'), beat(line, after)
    k = round(0.005 * SR)
    loudest = int(np.convolve((s ** 2).sum(1), np.ones(k) / k, 'same').argmax())
    a = round(when * BEAT * SR) - loudest      # its loudest moment lands on the beat
    s, a = s[max(0, -a):], max(0, a)
    s = s[:N - a]
    here = slice(a, a + len(s))
    low = max((60 * 2 ** i for i in range(7)), key=lambda l: np.abs(part(s, l, 4 * l)).max()) # the two octaves where it's loudest
    def top(x): return 20 * np.log10(np.abs(part(x, low, 4 * low)).max() + 1e-5)
    up = over + max(top(bed[here]), -48) - top(s)
    behind = top(voice[here]) - 5 - top(s) if talk[here].mean() > 0.25 else 99                # while somebody speaks it stays 5 dB under the voice
    up, covered = min(up, behind, -4 - 20 * np.log10(np.abs(s).max())), behind < up
    fx[here] += s * gain(up)
    told.append((when, name, top(s) + up - top(bed[here]), covered, *why))

# ---- together
mix = voice + bed + fx
k = round(0.01 * SR); mix[:k] *= np.linspace(0, 1, k)[:, None]
k = round(0.5 * SR); mix[-k:] *= (np.linspace(1, 0, k) ** 1.5)[:, None]
g = TARGET - lufs(mix)[0]
for _ in range(4):                             # the limiter takes a little off, so ask again until it's right
    save(SOUND / 'mix.wav', mix, f'volume={g:.2f}dB,alimiter=limit=0.79:attack=2:release=60:level=false')
    now = lufs(load(SOUND / 'mix.wav')); g += TARGET - now[0]

for when, name, over, covered, *why in told: print(f'  beat {when:5.2f}  {name:7s} {over:+5.1f} dB over the music{", held down by the voice" if covered else ""}  {why[0] if why else ""}')
if speaks: print(f'the voice is {lufs(voice[talk])[0] - lufs(bed[talk])[0]:.1f} dB over the music while it speaks')
print(f'sound/mix.wav: {SECONDS:.2f} s, {now[0]:.1f} LUFS, true peak {now[1]:.1f} dB')
for what, which in (('lost in the music', False), ('lost behind a word', True)):
    weak = ', '.join(f'{name} on beat {when:g}' for when, name, over, covered, *_ in told if over < 2 and covered == which)
    if weak: print(f'{what}: {weak}')
