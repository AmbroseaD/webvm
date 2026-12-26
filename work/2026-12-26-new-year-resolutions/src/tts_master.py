"""Voice per scene at NORMAL speed (calm pace, no rate tweak), placed on the timeline with word timings.
python tts_master.py <outdir> [voice]
-> outdir/voice.wav (24 kHz mono), outdir/timeline.json (lines, words, scene starts), copied to src/audio/.
"""
import asyncio, json, math, os, shutil, subprocess, sys, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
FF = os.environ.get('FFMPEG') or os.path.join(ROOT, 'rev-tool', 'node_modules', 'ffmpeg-static', 'ffmpeg')
if not (os.path.exists(FF) or shutil.which(FF)):
    FF = shutil.which('ffmpeg') or FF
SR = 24000
RATE = '+0%'
GAP = 0.42          # pause between scene lines
LEAD = 0.32         # first word starts here
TAIL = 1.5          # after the last word
LINES = [
    ('s1', 'Every January 1, millions of people make a resolution. Most will break it.'),
    ('s2', "In 1985, John Norcross followed 200 New Year's resolvers."),
    ('s3', 'After one week, 77 percent had kept theirs. After a month, 55 percent. After six months, 40 percent. After two years, only 19 percent.'),
    ('s4', 'Why? In 1991, Gabriele Oettingen asked 25 women losing weight to picture themselves thin. The more positively they pictured it, the fewer pounds they lost.'),
    ('s5', 'Her fix: name the obstacle, then plan: "If it rains, then I will run indoors."'),
    ('s6', 'In 2009, 256 women learned this. Four months later, they exercised twice as much.'),
    ('s7', 'Then 61,293 gym members tested 54 plans. 45 percent worked: 9 to 27 percent more visits. The best rewarded coming back after a missed workout. The catch: only 8 percent lasted.'),
    ('s8', 'A resolution is not a wish. It is a plan for the hard moment.'),
    ('s9', 'What is your "if" this year?'),
]


async def synth(text, voice, rate, mp3):
    import edge_tts
    for attempt in range(6):
        try:
            c = edge_tts.Communicate(text, voice, rate=rate, boundary='WordBoundary')
            words = []
            with open(mp3, 'wb') as f:
                async for ch in c.stream():
                    if ch['type'] == 'audio':
                        f.write(ch['data'])
                    elif ch['type'] == 'WordBoundary':
                        words.append({'w': ch['text'], 'start': ch['offset'] / 1e7, 'end': (ch['offset'] + ch['duration']) / 1e7})
            if words:
                return words
        except Exception as e:
            print('retry', e)
        await asyncio.sleep(4 * (attempt + 1))
    raise SystemExit('tts failed')


def to_pcm(mp3):
    return subprocess.run([FF, '-loglevel', 'error', '-i', mp3, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout


def trim(a, words, thr=400, pad=0.03):
    s = np.frombuffer(a, np.int16)
    loud = np.nonzero(np.abs(s) > thr)[0]
    if not len(loud):
        return a, words
    i0 = max(0, loud[0] - int(pad * SR))
    i1 = min(len(s), loud[-1] + int(pad * SR))
    sh = i0 / SR
    return s[i0:i1].tobytes(), [{**w, 'start': max(0, w['start'] - sh), 'end': max(0, w['end'] - sh)} for w in words]


async def get_line(text, voice, rate, cache_dir, tag):
    mp3 = os.path.join(cache_dir, f'{tag}.mp3')
    js = mp3 + '.json'
    if os.path.exists(js) and os.path.exists(mp3):
        words = json.load(open(js))['words']
    else:
        words = await synth(text, voice, rate, mp3)
        json.dump({'words': words}, open(js, 'w'))
        await asyncio.sleep(0.8)
    a, words = trim(to_pcm(mp3), words)
    return a, words


async def main():
    out = sys.argv[1]
    voice = sys.argv[2] if len(sys.argv) > 2 else 'en-US-AndrewMultilingualNeural'
    cache = os.path.join(out, 'cache')
    os.makedirs(cache, exist_ok=True)
    placed, lines = [], []
    t = LEAD
    for lid, text in LINES:
        a, words = await get_line(text, voice, RATE, cache, lid)
        dur = len(a) / 2 / SR
        t0 = t
        ws = [{'w': w['w'], 'start': round(t0 + w['start'], 3), 'end': round(t0 + w['end'], 3)} for w in words]
        lines.append({'id': lid, 'text': text, 'rate': RATE, 'start': round(t0, 3), 'end': round(t0 + dur, 3), 'words': ws})
        placed.append((t0, a))
        print(f'{lid} {t0:5.2f}-{t0 + dur:5.2f} ({dur:.2f} s, {len(ws)} words) {text[:44]}')
        t = t0 + dur + GAP
    total = math.ceil((t - GAP + TAIL) * 10) / 10
    pcm = np.zeros(int(total * SR) + SR, np.int16)
    for t0, a in placed:
        i0 = int(t0 * SR)
        s = np.frombuffer(a, np.int16)
        pcm[i0:i0 + len(s)] += s
    pcm = pcm[:int(total * SR)]
    scenes = []
    for i, ln in enumerate(lines):
        a = 0.0 if i == 0 else round(ln['start'] - 0.14, 3)
        b = total if i == len(lines) - 1 else round(lines[i + 1]['start'] - 0.14, 3)
        scenes.append({'id': ln['id'], 'a': a, 'b': b})
    with wave.open(os.path.join(out, 'voice.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    tl = {'duration': total, 'voice': voice, 'rate': RATE, 'scenes': scenes, 'lines': lines}
    json.dump(tl, open(os.path.join(out, 'timeline.json'), 'w'), indent=1)
    os.makedirs(os.path.join(out, '..', 'src', 'audio'), exist_ok=True)
    shutil.copy(os.path.join(out, 'timeline.json'), os.path.join(out, '..', 'src', 'audio', 'timeline.json'))
    print('total', total, 's')


asyncio.run(main())
