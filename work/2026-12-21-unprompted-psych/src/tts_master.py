"""Voice per scene, placed on the 60 s timeline with word timings.
python tts_master.py <outdir> [voice]
-> outdir/voice.wav (24 kHz mono, 60.0 s), outdir/timeline.json (absolute word times, also copied to src/audio/).
Each line is placed at its scene cut so captions and picture beats follow the voice. The speaking rate of a
line is tuned (edge-tts rate) so the line fills ~94 % of its scene window.
"""
import asyncio, json, os, shutil, subprocess, sys, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
FF = os.environ.get('FFMPEG') or os.path.join(ROOT, 'rev-tool', 'node_modules', 'ffmpeg-static', 'ffmpeg')
SR = 24000
DUR = 60.0
LINES = [
    ('s1', 'Two strangers talked for five minutes. Both walked away thinking the same wrong thing.', 0.25, 5.30),
    ('s2', 'Researchers asked two questions. How much did you like them? And how much do you think they liked you?', 5.50, 12.55),
    ('s3', 'On a one-to-seven scale, people rated the other person five point eight. They guessed they were rated five point two.', 12.80, 20.15),
    ('s4', 'Both thought: I liked them more than they liked me. Both cannot be true.', 20.40, 25.55),
    ('s5', 'Two coders watched the videos. They could see how much the strangers liked each other. The signals were there. The strangers missed them.', 25.80, 34.35),
    ('s6', 'They were too busy watching themselves. Their own thoughts were harsher than the truth.', 34.60, 39.65),
    ('s7', 'It lasts, too. Roommates still underestimated how much they were liked in February. By May, the gap was gone.', 39.90, 46.95),
    ('s8', 'In 2025, a researcher combined twelve studies. One thousand eight hundred and thirty-five people. Same gap.', 47.20, 53.05),
    ('s9', 'So when you leave a conversation sure it went badly, remember: they liked you more than you know.', 53.30, 58.65),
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
    mp3 = os.path.join(cache_dir, f'{tag}_{rate.replace("%", "p").replace("+", "u")}.mp3')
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
    pcm = np.zeros(int(DUR * SR), np.int16)
    lines = []
    for lid, text, t0, t1 in LINES:
        win = t1 - t0
        rate = '+0%'
        a, words = await get_line(text, voice, rate, cache, lid)
        dur = len(a) / 2 / SR
        target = 0.94 * win
        for _ in range(4):
            if 0.80 * target <= dur <= win - 0.02:
                break
            ratio = (1 + float(rate.strip('%')) / 100) * dur / target
            new_rate = int(round(max(-8, min(38, (ratio - 1) * 100))))
            nr = f'+{new_rate}%' if new_rate >= 0 else f'{new_rate}%'
            if nr == rate:
                break
            rate = nr
            a, words = await get_line(text, voice, rate, cache, lid)
            dur = len(a) / 2 / SR
        if dur > win:  # last resort: shift a little earlier (never before the previous word end)
            t0 = max(t0 - (dur - win) - 0.02, 0.2)
        s = np.frombuffer(a, np.int16)
        i0 = int(t0 * SR)
        pcm[i0:i0 + len(s)] = s[:max(0, len(pcm) - i0)]
        lines.append({'id': lid, 'text': text, 'rate': rate, 'start': round(t0, 3), 'end': round(t0 + dur, 3),
                      'words': [{'w': w['w'], 'start': round(t0 + w['start'], 3), 'end': round(t0 + w['end'], 3)} for w in words]})
        print(f'{lid} {rate:>4} {t0:5.2f}-{t0 + dur:5.2f} (window {win:.2f}) {text[:50]}')
    with wave.open(os.path.join(out, 'voice.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    tl = {'duration': DUR, 'lines': lines}
    json.dump(tl, open(os.path.join(out, 'timeline.json'), 'w'), indent=1)
    os.makedirs(os.path.join(out, '..', 'src', 'audio'), exist_ok=True)
    shutil.copy(os.path.join(out, 'timeline.json'), os.path.join(out, '..', 'src', 'audio', 'timeline.json'))
    print('done', len(lines), 'lines')

asyncio.run(main())
