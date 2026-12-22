"""Original music bed + clean synths + the AI voice -> draft wav.
python sound.py <timeline.json> <voice.wav> <out.wav>
Music: calm dark D-minor pad (Dm7 - Bbmaj7 - Fmaj7 - Am7), soft bass, heartbeat pulse, quiet plucks from scene 5.
Effects are tied to the words in timeline.json. Nothing is sampled; all synthesized here.
"""
import json, os, subprocess, sys
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
FF = os.environ.get('FFMPEG') or os.path.join(ROOT, 'rev-tool', 'node_modules', 'ffmpeg-static', 'ffmpeg')
SR = 44100
DUR = 60.0
rng = np.random.default_rng(7)


def db(x): return 10 ** (x / 20)
def t_(n): return np.arange(int(n * SR)) / SR
def NOTE(m): return 440 * 2 ** ((m - 69) / 12)


def add(buf, sig, at, g=1.0):
    i = int(round(at * SR))
    if i < 0:
        sig = sig[-i:]; i = 0
    if i >= len(buf): return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[:j - i] * g


def read_wav(path):
    p = subprocess.run([FF, '-loglevel', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.float32).astype(np.float64)


def ff_filter(x, af):
    p = subprocess.run([FF, '-v', 'error', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', af, '-f', 'f64le', '-'],
                       input=np.ascontiguousarray(x, np.float64).tobytes(), capture_output=True, check=True)
    y = np.frombuffer(p.stdout, np.float64)
    return np.pad(y, (0, max(0, len(x) - len(y))))[:len(x)].copy()


def noise(n): return rng.uniform(-1, 1, int(n * SR))


# ---------------- music instruments ----------------
def pad_note(f, dur, att=0.9, rel=1.0, det=0.25):
    n = dur + rel; t = t_(n)
    s = np.sin(2 * np.pi * (f - det) * t) + np.sin(2 * np.pi * (f + det) * t)
    s += 0.35 * (np.sin(2 * np.pi * 2 * (f - det) * t) + np.sin(2 * np.pi * 2 * (f + det) * t))
    s += 0.10 * (np.sin(2 * np.pi * 3 * (f - det) * t) + np.sin(2 * np.pi * 3 * (f + det) * t))
    return s * np.minimum(t / att, 1) * np.minimum(np.maximum((n - t) / rel, 0), 1)


def bass_note(f, dur):
    n = dur + 0.5; t = t_(n)
    s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t)
    return s * np.minimum(t / 0.25, 1) * np.minimum(np.maximum((n - t) / 0.6, 0), 1)


def pluck(f, dur=0.6):
    t = t_(dur)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 8)) * np.minimum(t / 0.004, 1) * np.exp(-t * 5)


def thump(f0=60, dur=0.32):
    t = t_(dur); f = f0 * np.exp(-t * 9) + 38
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(t / 0.004, 1) * np.exp(-t * 11)


def build_music(dur):
    bpm = 90; beat = 60 / bpm; bar = 4 * beat
    prog = [(38, [50, 53, 57, 60]), (34, [46, 50, 53, 57]), (41, [53, 57, 60, 64]), (33, [45, 48, 52, 55])]
    N = int((dur + 3) * SR)
    pad = np.zeros(N); bass = np.zeros(N); arp = np.zeros(N); pulse = np.zeros(N)
    for b in range(int(np.ceil(dur / bar)) + 1):
        t0 = b * bar; root, ch = prog[b % 4]
        for m in ch: add(pad, pad_note(NOTE(m), bar), t0, 0.20)
        add(bass, bass_note(NOTE(root + 12), bar), t0, 0.5)
        seq = [ch[1] + 12, ch[2] + 12, ch[3] + 12, ch[2] + 12, ch[0] + 24, ch[2] + 12, ch[3] + 12, ch[2] + 12]
        for k in range(8):
            tk = t0 + k * beat / 2
            if tk < 25.7: continue
            add(arp, pluck(NOTE(seq[k]), 0.6), tk, 0.055 + 0.03 * min(1, (tk - 25.7) / 25))
    tt = 2 * beat
    while tt < dur:
        if tt >= 5.3: add(pulse, thump(62, 0.3), tt, 0.16 + 0.10 * min(1, (tt - 5.3) / 40))
        tt += 2 * beat
    n = int(dur * SR)
    return pad[:n], bass[:n], arp[:n], pulse[:n]


# ---------------- effects (peak-normalized) ----------------
def nrm(x): return x / (np.abs(x).max() + 1e-9)


def sfx_pop():
    n = 0.09; t = t_(n)
    return nrm(np.sin(2 * np.pi * np.cumsum(520 * np.exp(-t * 18) + 320) / SR) * np.minimum(t / 0.003, 1) * np.exp(-t * 36))


def sfx_tick():
    n = 0.03; t = t_(n); return nrm(np.sin(2 * np.pi * 1600 * t) * np.minimum(t / 0.002, 1) * np.exp(-t * 90))


def sfx_whoosh():
    n = 0.5; t = t_(n)
    return nrm(ff_filter(noise(n), 'bandpass=f=650:width_type=o:w=1.1,lowpass=f=1800') * np.sin(np.pi * t / n) ** 3)


def sfx_thud():
    n = 0.35; t = t_(n); f = 120 * np.exp(-t * 20) + 52
    return nrm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(t / 0.003, 1) * np.exp(-t * 10))


def sfx_ding():
    n = 1.1; t = t_(n)
    return nrm((np.sin(2 * np.pi * 880 * t) + 0.3 * np.sin(2 * np.pi * 1760 * t) * np.exp(-t * 10)) * np.minimum(t / 0.003, 1) * np.exp(-t * 4.5))


def sfx_stamp():
    n = 0.22; t = t_(n)
    knock = ff_filter(noise(n), 'lowpass=f=1100:p=2,highpass=f=200') * np.minimum(t / 0.001, 1) * np.exp(-t * 70)
    body = np.sin(2 * np.pi * np.cumsum(180 * np.exp(-t * 22) + 90) / SR) * np.minimum(t / 0.002, 1) * np.exp(-t * 14)
    return nrm(body + nrm(knock) * 0.3)


def sfx_slide():
    n = 0.7; t = t_(n); f = 900 * (240 / 900) ** (t / n)
    return nrm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(t / 0.03, 1) * np.minimum((n - t) / 0.08, 1))


def sfx_chime(f, dur=0.9):
    t = t_(dur)
    return nrm((np.sin(2 * np.pi * f * t) + 0.2 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 9)) * np.minimum(t / 0.004, 1) * np.exp(-t * 4))


SND = {'pop': sfx_pop(), 'tick': sfx_tick(), 'whoosh': sfx_whoosh(), 'thud': sfx_thud(), 'ding': sfx_ding(),
       'stamp': sfx_stamp(), 'slide': sfx_slide()}


def word_time(tl, line, word, n=0):
    L = next(l for l in tl['lines'] if l['id'] == line)
    if not word: return L['start']
    k = 0
    for w in L['words']:
        cw = ''.join(ch for ch in w['w'].lower() if ch.isalnum())
        if cw.startswith(word):
            if k == n: return w['start']
            k += 1
    raise ValueError(f'{line}: no word {word} #{n}')


def main():
    tl = json.load(open(sys.argv[1])); out = sys.argv[3]
    voice = read_wav(sys.argv[2])[:int(DUR * SR)]
    voice = np.pad(voice, (0, int(DUR * SR) - len(voice)))
    n = int(DUR * SR)
    # ---- music bus ----
    pad, bass, arp, pulse = build_music(DUR)
    mus = pad * 0.55 + bass * 0.5 + arp * 1.0 + pulse * 1.0
    mus = mus / (np.sqrt(np.mean(mus ** 2)) + 1e-9) * 0.045   # bed level before ducking
    a = np.abs(voice); w = int(0.15 * SR)
    venv = np.convolve(a, np.ones(w) / w, 'same')
    duck = 1 - 0.42 * np.clip(venv / (venv.max() * 0.25 + 1e-9), 0, 1)
    tt = np.arange(n) / SR
    fade = np.clip((59.6 - tt) / 1.8, 0, 1) ** 1.5               # bed fades out over the loop return
    mix = mus * duck * fade
    # ---- effects ----
    ev = []
    def E(t, kind, level, at=0.0, sig=None):
        if t is None: return
        add(mix, SND[kind] if sig is None else sig, t + at, db(level))
        ev.append((round(t + at, 2), kind, level))
    # scene cuts
    for c in [5.4, 12.7, 20.3, 25.7, 34.5, 39.8, 47.1, 53.2]:
        E(c, 'whoosh', -27, -0.26)
    # scene 1: countdown ticks
    for k in range(12): E(0.25 + k * 0.42, 'tick', -30)
    # scene 2: dots fill
    for base in (word_time(tl, 's2', 'like') - 0.25, word_time(tl, 's2', 'think') - 0.25):
        for k in range(7): E(base + k * 0.135, 'pop', -28)
    # scene 3: values land, gap tag pops
    E(word_time(tl, 's3', 'eight'), 'ding', -24, 0.15)
    E(word_time(tl, 's3', 'two'), 'ding', -24, 0.15)
    E(word_time(tl, 's3', 'two'), 'pop', -20, 0.45)
    # scene 4: bubbles, badge, "true" thud
    E(word_time(tl, 's4', 'liked'), 'pop', -20, 0.05)
    E(word_time(tl, 's4', 'liked'), 'pop', -20, 0.23)
    E(word_time(tl, 's4', 'true'), 'thud', -12, -0.02)
    E(word_time(tl, 's4', 'true'), 'pop', -18, 0.04)
    # scene 5: signals, coders, checks
    s0 = word_time(tl, 's5', 'there')
    for k in range(4): E(s0 - 0.95 + k * 0.2, 'pop', -24, 0.1)
    E(word_time(tl, 's5', 'coders'), 'pop', -22, 0.05)
    E(word_time(tl, 's5', 'coders'), 'pop', -22, 0.27)
    E(word_time(tl, 's5', 'see'), 'ding', -24, 0.25)
    E(word_time(tl, 's5', 'see'), 'ding', -24, 0.45)
    E(word_time(tl, 's5', 'missed'), 'pop', -22, 0.05)
    # scene 6: typing ticks, warm bubble
    l2 = word_time(tl, 's6', 'thoughts') - 0.1; l3 = word_time(tl, 's6', 'harsher') - 0.1
    for st in (34.9, l2, l3):
        for k in range(5): E(st + k * 0.13, 'tick', -33)
    E(word_time(tl, 's6', 'truth'), 'pop', -20, -0.3)
    # scene 7: month chips, drain, $100 tag
    for k, wd in enumerate(['too', 'roommates', 'underestimated', 'february', 'may']):
        E(word_time(tl, 's7', wd) if k else 40.1, 'pop', -22, 0.02 if k else 0)
    E(word_time(tl, 's7', 'gone'), 'slide', -26, -0.3)
    E(word_time(tl, 's7', 'may'), 'pop', -20, 0.3)
    # scene 8: 12 cards, counter ticks, same-gap thud
    for k in range(12): E(47.25 + k * 0.085, 'pop', -27)
    c0 = word_time(tl, 's8', 'thousand') - 0.9
    for k in range(9): E(c0 + k * 0.2, 'tick', -31)
    E(word_time(tl, 's8', 'same'), 'pop', -19, -0.15)
    # scene 9: bubbles, flip, check chime, loop return
    E(53.55, 'pop', -21, 0.0); E(53.55, 'pop', -21, 0.22)
    fl = word_time(tl, 's9', 'remember') - 0.05
    E(fl, 'pop', -19, 0.0)
    for k, m in enumerate((74, 77, 81)): E(fl, 'chime', -18, 0.05 + k * 0.13, sig=sfx_chime(NOTE(m), 0.9))
    E(fl, 'ding', -22, 0.34)
    E(58.8, 'thud', -14, 0.0); E(58.8, 'tick', -24, 0.02)
    # ---- voice ----
    voice = voice / (np.abs(voice).max() + 1e-9) * db(-5.0)
    mix[:len(voice)] += voice
    peak = np.abs(mix).max()
    if peak > db(-1.0):
        print('note: peak', round(20 * np.log10(peak), 1), 'dBFS, scaled down')
        mix = mix / peak * db(-1.0)
    pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
    import wave
    with wave.open(out, 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes(pcm.tobytes())
    print('mix', round(len(mix) / SR, 2), 's;', len(ev), 'events')


if __name__ == '__main__':
    main()
