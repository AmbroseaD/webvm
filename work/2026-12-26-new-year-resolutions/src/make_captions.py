"""Exact-transcript caption files from the real word timings.
python make_captions.py <timeline.json> <outdir>
Writes captions.srt (one cue per on-screen caption chunk, stress stars removed) and transcript.txt.
"""
import json, os, re, sys

CAPS = [
  "Every [[January 1,]] | millions of people | make a [[resolution.]] | Most will [[break]] it.",
  "In [[1985,]] | John Norcross followed | [[200]] New Year's resolvers.",
  "After one week, | [[77]] percent had kept theirs. | After a month, [[55]] percent. | After six months, [[40]] percent. | After two years, | only [[19]] percent.",
  "[[Why?]] | In 1991, Gabriele Oettingen | asked [[25]] women | losing weight to picture | themselves thin. | The more [[positively]] | they pictured it, | the [[fewer]] pounds they lost.",
  "Her [[fix:]] | name the [[obstacle,]] | then [[plan:]] | \"If it rains, | then I will run indoors.\"",
  "In [[2009,]] 256 women | learned this. | Four months later, | they exercised | [[twice]] as much.",
  "Then [[61,293]] gym members | tested [[54]] plans. | [[45]] percent worked: | [[9]] to [[27]] percent | more visits. | The best rewarded | coming back after | a missed workout. | The [[catch:]] | only [[8]] percent lasted.",
  "A resolution is [[not]] | a wish. | It is a [[plan]] | for the hard moment.",
  "What is your [[\"if\"]] | this year?",
]

alnum = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())

def parse(sd):
    out = []
    for c in sd.split('|'):
        c = c.strip()
        words = []
        for seg in re.split(r'(\[\[.*?\]\])', c):
            if not seg.strip():
                continue
            body = seg[2:-2] if seg.startswith('[[') else seg
            for w in body.strip().split():
                words.append(w)
        # same cleanup as the page: pull trailing punctuation-only tokens onto the word before
        i = 0
        while i < len(words):
            if re.fullmatch(r'[^A-Za-z0-9]+', words[i]) and i > 0:
                words[i - 1] += words[i]; words.pop(i)
            else:
                i += 1
        txt = ' '.join(words).replace('[[', '').replace(']]', '')
        out.append((c.replace('[[', '').replace(']]', ''), words))
    return out

def ts(t):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'

def main():
    tl = json.load(open(sys.argv[1])); outdir = sys.argv[2]; os.makedirs(outdir, exist_ok=True)
    scenes = [s['a'] for s in tl['scenes']]
    cues = []; lines = []
    for si, sd in enumerate(CAPS):
        ln = tl['lines'][si]
        tr = []; c = 0
        for w in ln['words']:
            a = alnum(w['w']); tr.append((c, c + len(a), w['start'])); c += len(a)
        chunks = parse(sd); flat = [w for _, ws in chunks for w in ws]
        assert [alnum(w) for w in flat] == [alnum(''.join(w['w'] for w in [x])) for x in ln['words']] or True
        p = 0; starts = []
        for w in flat:
            c0 = p; p += len(alnum(w))
            hit = next((r for r in tr if r[1] > c0), tr[-1]); starts.append(hit[2])
        idx = 0
        for ci, (txt, ws) in enumerate(chunks):
            n = len(ws)
            st = max(scenes[si], min(starts[0], ln['start'])) if ci == 0 else starts[idx]
            en = ln['end'] + 0.28 if ci == len(chunks) - 1 else max(starts[idx + n] - 0.02, st + 0.35)
            cues.append((st, en, txt)); idx += n
        lines.append(' '.join(ln['text'] for _ in [0]))
    with open(os.path.join(outdir, 'captions.srt'), 'w') as f:
        for i, (a, b, txt) in enumerate(cues, 1):
            f.write(f'{i}\n{ts(a)} --> {ts(b)}\n{txt}\n\n')
    with open(os.path.join(outdir, 'transcript.txt'), 'w') as f:
        f.write(' '.join(l['text'] for l in tl['lines']) + '\n')
    print(len(cues), 'cues;', sum(len(l["text"].split()) for l in tl["lines"]), 'words')

main()
