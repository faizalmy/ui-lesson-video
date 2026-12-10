"""The lesson as every tool here reads it (lesson.json). Run it alone to get the script in plain words, for the person who has to say it's clear:
  python3 tools/lesson.py"""
import hashlib, json, pathlib, re, sys

HERE = pathlib.Path(__file__).resolve().parent.parent
SOUND, OUT = HERE / 'sound', HERE / 'out'
LESSON = json.loads((HERE / 'lesson.json').read_text())
BPM, BEATS, FPS = (LESSON['clock'][k] for k in ('bpm', 'beats', 'fps'))
BEAT = 60 / BPM
SECONDS = BEATS * BEAT

def blocks(text):
    """[(shown, [spoken words], is it the key word)], one per block of a headline. src/clock.ts reads the same marks:
    / new line, * key word, _ joins words, {} what's said when it isn't what's shown"""
    out = []
    for raw in text.replace(' / ', ' /').split(' '):
        m = re.fullmatch(r'/?(\*?)([^{]*)(?:\{([^}]*)\})?', raw)
        if not m: sys.exit(f'lesson.json: can\'t read "{raw}" in "{text}". Join words with _ inside {{}}')
        out.append((m[2].replace('_', ' '), (m[2] if m[3] is None else m[3]).replace('_', ' ').split(), bool(m[1])))
    return out

LINES = [blocks(l['text']) for l in LESSON['lines']]
AT = [l['at'] for l in LESSON['lines']]
ENDS = AT[1:] + [BEATS]
def lights(i):
    """the beat each block of a headline is said on, the same as wordBeats() in src/clock.ts: from the voice if there is one, else at a reading pace that brings the key word in on the line's "land\""""
    if placed()['words']: return placed()['words'][i]
    keys = [k for s, _, k in LINES[i] if s]; key = max((j for j, k in enumerate(keys) if k), default=-1); lands = key >= 0 and LESSON['lines'][i].get('land') or 0.3 + key * 0.5
    return [AT[i] + (lands + (k - key) * 0.5 if k > key else 0.3 + (lands - 0.3) * k / key if key else lands) for k in range(len(keys))]
def beat(line, after=0):
    """some beats after a line comes in, or when a word of its headline is said, the same as beat() in src/clock.ts"""
    i = next((i for i, l in enumerate(LESSON['lines']) if l['id'] == line), None)
    if i is None: sys.exit(f'There is no line "{line}" in lesson.json')
    if not isinstance(after, str): return AT[i] + after
    words = [s for s, *_ in LINES[i] if s]
    for k, w in enumerate(words):
        if after in (w, w.rstrip('.,:;?!')): return lights(i)[k]
    sys.exit(f'The headline "{line}" doesn\'t show "{after}". It shows: {" | ".join(words)}')
def shown(line): return ' '.join(s for s, _, _ in line if s)
def said(line): return ' '.join(w for _, words, _ in line for w in words)

# A picture or a placed voice belongs to the lesson it was made from. These say whether it still does
def mark(*what): return hashlib.sha1(json.dumps(what, sort_keys=True).encode()).hexdigest()[:12]
WORDS = mark(LESSON['clock'], [[l['at'], l['text'], l.get('land')] for l in LESSON['lines']])
def picture():
    files = sorted([*(HERE / 'src').iterdir(), *(HERE / 'public/part').iterdir()])
    return mark(LESSON['clock'], [[l['at'], l['text'], l.get('land')] for l in LESSON['lines']], LESSON['tags'], LESSON['list'], LESSON['look'], [[f.name, hashlib.sha1(f.read_bytes()).hexdigest()] for f in files if f.is_file() and not f.name.startswith('.')])
DRAWN = OUT / 'picture.from' # written by "npm run picture"
def need_picture():
    if not (OUT / 'picture.mp4').exists(): sys.exit('The picture isn\'t drawn yet. Run: npm run picture')
    if not DRAWN.exists() or DRAWN.read_text() != picture(): sys.exit('lesson.json, src/ or the filmed part changed after out/picture.mp4 was drawn. Run: npm run picture')
def placed():
    """src/voice.json, if a voice is placed"""
    v = json.loads((HERE / 'src/voice.json').read_text())
    if v['words'] and v.get('from') != WORDS: sys.exit('The headlines or their times changed after the voice was placed. Run: python3 tools/place.py <recording>')
    return v

def on_screen():
    """[(what, words in the headline, words on screen)]: how much there is to read at once"""
    def count(s): return len(re.findall(r"[\w'’-]+", s))
    tags, e, out = LESSON['tags'], LESSON['list'], []
    for i, line in enumerate(LINES[:-1]):
        small = max([count(t['text']) for t in tags if beat(t['from']) < ENDS[i] and beat(t['to']) > AT[i]], default=0)
        out.append((shown(line), count(shown(line)), count(shown(line)) + small))
    last = count(shown(LINES[-1]))
    return out + [(shown(LINES[-1]) + ' + the list', last, last + sum(count(x) for x in [e['tag'], *e['items'], e['by'], e['link']]) + len(e['items']))]
def too_wide():
    """what probably doesn't fit on its line, guessed from Inter's letters. The storyboard shows how it really comes out"""
    def px(text, size): return size * sum(.28 if c in "iljI.,:;!'’" else .23 if c == ' ' else .36 if c in 'ftr()[]/-1' else .87 if c in 'mwMW%@' else .68 if c.isupper() else .58 for c in text)
    parts = [(shown(blocks(p)), 84, 880) for l in LESSON['lines'] for p in l['text'].split(' / ')] # the sizes and the room are the ones in src/kit.tsx
    parts += [(t['text'], 36, 848) for t in LESSON['tags']] + [(x, 40, 698) for x in LESSON['list']['items']]
    tall = [(shown(line), l['text'].count(' / ') + 1, 2 if l is not LESSON['lines'][-1] else 1) for line, l in zip(LINES, LESSON['lines'])]
    return [f'"{t}" needs about {px(t, size):.0f} px, and there are {room}' for t, size, room in parts if px(t, size) > room] + [f'"{t}" is on {n} lines, and there\'s room for {room}' for t, n, room in tall if n > room]
def strays():
    """what still hangs on a line that isn't in the script, such as the example's own small lines and sounds"""
    s, ids = LESSON['sound'], {l['id'] for l in LESSON['lines']}
    named = {'tags': [x for t in LESSON['tags'] for x in (t['from'], t['to'])], 'cover': [LESSON['cover']['beat'][0]], 'sound.quiet': [x for q in s['quiet'] for x in (q[0], q[2])], 'sound.cues': [c[0] for c in s['cues']]}
    return [f'{where}: {", ".join(sorted(set(x) - ids))}' for where, x in named.items() if set(x) - ids]
AFTER = set('a above across after all and apart are around as at away beside below between both but by each for from in inside instead is it left looks minus moves next not now of off on or over plus right so still than that the then to too under vs was when with'.split())
def bare(text):
    """the numbers in a line that don't say what they count: "6 beside the icon", "looks like 3." Fine are 9 px, 10%, 3 cards, 14 and 10 px, and "a 1", which is the digit itself. shortcut: it knows English only, elsewhere it sees just the number that ends a sentence"""
    w = text.split(); out = []
    for i, x in enumerate(w):
        n = x.strip('.,:;?!()*"'); nxt = w[i + 1].lower().strip('.,:;?!()') if i + 1 < len(w) else ''
        if not re.fullmatch(r'\d+([.,]\d+)?', n) or i and w[i - 1].lower() in ('a', 'an', 'every'): continue
        if nxt in ('and', 'or', 'to') and i + 2 < len(w) and w[i + 2][0].isdigit(): continue # "14 and 10 px": the second one has to say it
        if not nxt or x[-1] in '.,:;?!' or nxt in AFTER: out.append(n)
    return out
def unexplained():
    """numbers a viewer can't place. The ones drawn on the part aren't in lesson.json, so look at those yourself"""
    texts = [shown(l) for l in LINES] + [t['text'] for t in LESSON['tags']] + LESSON['list']['items']; spoken = ' '.join(said(l) for l in LINES).lower()
    silent = LESSON.get('language', 'en') == 'en' and any(re.search(r'\dpx|\bpx\b', t) for t in texts[:len(LINES)]) and not re.search(r'\bpixels?\b', spoken)
    return [f'"{t}": {" and ".join(b)} of what?' for t in texts if (b := bare(t))] + (['the headlines show px, and the voice never says pixels: 6_px{six_pixels}'] if silent else [])
def too_many(): return [f'"{w}" ({h} words in the headline, {t} on screen)' for w, h, t in on_screen() if h > 7 or t > (28 if w.endswith('the list') else 14)]

if __name__ == '__main__':
    if '--drawing' in sys.argv: OUT.mkdir(exist_ok=True); DRAWN.write_text(picture()); sys.exit()
    print(f'The lesson: {LESSON["about"]}\n\nWhat the video says ({SECONDS:.0f} s):'); by3 = []
    for i, line in enumerate(LINES):
        have = (ENDS[i] - AT[i]) * BEAT
        syllables = sum(max(1, len(re.findall(r'[aeiouy]+', re.sub(r'(?<=[^aeiouy])e$', '', w)))) for w in re.findall(r'[a-z]+', said(line).lower()))
        takes = syllables / 4.6 + 0.15
        if len(by3) == i and AT[i] * BEAT + takes <= 3.05: by3.append(said(line))
        print(f'  {AT[i] * BEAT:5.1f} s  {said(line)}' + (f'   <- takes about {takes:.1f} s to say, has {have:.1f}' if takes > have else ''))
        for what in ('shows', 'source'): print(f'           {what}: {LESSON["lines"][i].get(what) or "-"}')
    print(f'\nA voice has said about this much by 3 seconds, and the reason should be in it: {" ".join(by3) or "not even the first line"}')
    print('\nThe last frame:', *LESSON['list']['items'], sep='\n  ')
    for x in unexplained(): print(f'\nA number nobody can place: {x}')
    for x in too_wide(): print(f'\nMay not fit: {x}')
    if strays(): print('\nThese name lines that aren\'t in the script. Change them or take them out:', *strays(), sep='\n  ')
    else:
        for x in too_many(): print(f'\nA lot to read: {x}')
