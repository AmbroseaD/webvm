"""Original music bed + synths + the AI voice -> draft wav (The Human Notebook).
python sound.py <timeline.json> <voice.wav> <out.wav>
Music: calm warm F-major pad (Fmaj7 - Dm7 - Bbmaj7 - Cadd9), soft bass, quiet plucks, soft pulse.
Effects follow the words in timeline.json: a sound never starts before the voice names its object.
Nothing is sampled; all synthesized here.
"""
import json, os, subprocess, sys, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
FF = os.environ.get('FFMPEG') or os.path.join(ROOT, 'rev-tool', 'node_modules', 'ffmpeg-static', 'ffmpeg')
SR = 44100
rng = np.random.default_rng(11)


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
def nrm(x): return x / (np.abs(x).max() + 1e-9)


# ---------------- music instruments ----------------
def pad_note(f, dur, att=1.1, rel=1.2, det=0.22):
    n = dur + rel; t = t_(n)
    s = np.sin(2 * np.pi * (f - det) * t) + np.sin(2 * np.pi * (f + det) * t)
    s += 0.32 * (np.sin(2 * np.pi * 2 * (f - det) * t) + np.sin(2 * np.pi * 2 * (f + det) * t))
    s += 0.08 * (np.sin(2 * np.pi * 3 * (f - det) * t) + np.sin(2 * np.pi * 3 * (f + det) * t))
    return s * np.minimum(t / att, 1) * np.minimum(np.maximum((n - t) / rel, 0), 1)


def bass_note(f, dur):
    n = dur + 0.5; t = t_(n)
    s = np.sin(2 * np.pi * f * t) + 0.22 * np.sin(2 * np.pi * 2 * f * t)
    return s * np.minimum(t / 0.3, 1) * np.minimum(np.maximum((n - t) / 0.6, 0), 1)


def pluck(f, dur=0.7):
    t = t_(dur)
    return (np.sin(2 * np.pi * f * t) + 0.28 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 8)) * np.minimum(t / 0.005, 1) * np.exp(-t * 4.5)


def soft_thump(f0=58, dur=0.32):
    t = t_(dur); f = f0 * np.exp(-t * 9) + 40
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(t / 0.006, 1) * np.exp(-t * 11)


def build_music(dur):
    bpm = 84; beat = 60 / bpm; bar = 4 * beat
    prog = [(41, [53, 57, 60, 64]), (38, [50, 53, 57, 60]), (34, [46, 50, 53, 57]), (36, [48, 52, 55, 62])]
    N = int((dur + 3) * SR)
    pad = np.zeros(N); bass = np.zeros(N); arp = np.zeros(N); pulse = np.zeros(N)
    for b in range(int(np.ceil(dur / bar)) + 1):
        t0 = b * bar; root, ch = prog[b % 4]
        for m in ch: add(pad, pad_note(NOTE(m), bar), t0, 0.20)
        add(bass, bass_note(NOTE(root + 12), bar), t0, 0.42)
        seq = [ch[1] + 12, ch[2] + 12, ch[3] + 12, ch[2] + 12, ch[0] + 24, ch[2] + 12, ch[3] + 12, ch[2] + 12]
        for k in range(8):
            tk = t0 + k * beat / 2
            if tk < 6.0: continue
            g = 0.035 + 0.035 * min(1, (tk - 6.0) / 18)
            if tk > 63.9: g *= max(0.35, 1 - (tk - 63.9) / 8)
            add(arp, pluck(NOTE(seq[k]), 0.7), tk, g)
        tt = t0
        while tt < t0 + bar and tt < dur:
            if tt >= 10.4: add(pulse, soft_thump(60, 0.3), tt, 0.13 + 0.06 * min(1, (tt - 10.4) / 30))
            tt += 2 * beat
    n = int(dur * SR)
    return pad[:n], bass[:n], arp[:n], pulse[:n]


# ---------------- effects (peak-normalized) ----------------
def sfx_pop():
    n = 0.10; t = t_(n)
    return nrm(np.sin(2 * np.pi * np.cumsum(520 * np.exp(-t * 18) + 330) / SR) * np.minimum(t / 0.003, 1) * np.exp(-t * 34))


def sfx_tick():
    n = 0.03; t = t_(n); return nrm(np.sin(2 * np.pi * 1700 * t) * np.minimum(t / 0.002, 1) * np.exp(-t * 90))


def sfx_click():
    n = 0.05; t = t_(n)
    s = np.sin(2 * np.pi * 720 * t) * np.exp(-t * 70) + 0.5 * ff_filter(noise(n), 'highpass=f=1500') * np.exp(-t * 140)
    return nrm(s * np.minimum(t / 0.0015, 1))


def sfx_whoosh():
    n = 0.36; t = t_(n)
    return nrm(ff_filter(noise(n), 'bandpass=f=800:width_type=o:w=1.2,lowpass=f=2200') * np.sin(np.pi * t / n) ** 3)


def sfx_thud():
    n = 0.36; t = t_(n); f = 115 * np.exp(-t * 20) + 50
    return nrm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(t / 0.003, 1) * np.exp(-t * 10))


def sfx_tear():
    n = 0.34; t = t_(n)
    s = ff_filter(noise(n), 'bandpass=f=2400:width_type=o:w=1.4,highpass=f=900')
    crack = 0.55 + 0.45 * np.abs(np.sin(2 * np.pi * 23 * t + 0.4 * np.sin(2 * np.pi * 7 * t)))
    return nrm(s * crack * np.minimum(t / 0.01, 1) * np.minimum((n - t) / 0.10, 1))


def sfx_ding():
    n = 1.1; t = t_(n)
    return nrm((np.sin(2 * np.pi * 880 * t) + 0.3 * np.sin(2 * np.pi * 1760 * t) * np.exp(-t * 10)) * np.minimum(t / 0.003, 1) * np.exp(-t * 4.5))


def sfx_chime(f, dur=0.9):
    t = t_(dur)
    return nrm((np.sin(2 * np.pi * f * t) + 0.22 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 9)) * np.minimum(t / 0.004, 1) * np.exp(-t * 4))


def sfx_bell(f, dur=1.4):
    t = t_(dur)
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2.01 * f * t) * np.exp(-t * 3) + 0.15 * np.sin(2 * np.pi * 3.02 * f * t) * np.exp(-t * 5)
    return nrm(s * np.minimum(t / 0.006, 1) * np.exp(-t * 2.6))


def sfx_slide(dur=0.7, f0=900, f1=240):
    n = dur; t = t_(n); f = f0 * (f1 / f0) ** (t / n)
    return nrm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(t / 0.03, 1) * np.minimum((n - t) / 0.08, 1))


def sfx_dip(dur=0.9, f0=330, f1=132):
    n = dur; t = t_(n); f = f0 * (f1 / f0) ** (t / n)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(2 * np.pi * np.cumsum(2 * f) / SR)
    return nrm(s * np.minimum(t / 0.04, 1) * np.exp(-t * 2.2) * np.minimum((n - t) / 0.12, 1))


def sfx_swell(dur=1.6, f=196):
    n = dur; t = t_(n)
    s = np.sin(2 * np.pi * f * t) + np.sin(2 * np.pi * (f * 1.5) * t) + 0.5 * np.sin(2 * np.pi * 2 * f * t)
    return nrm(s * (t / n) ** 2 * np.minimum((n - t) / 0.25, 1))


def sfx_scribble(dur=0.55):
    n = dur; t = t_(n)
    s = ff_filter(noise(n), 'bandpass=f=2600:width_type=o:w=1.6,highpass=f=1400')
    flap = 0.35 + 0.65 * np.abs(np.sin(2 * np.pi * 9.5 * t + 0.6 * np.sin(2 * np.pi * 3 * t)))
    return nrm(s * flap * np.sin(np.pi * t / n) ** 0.6)


def sfx_dim(dur=1.3):
    n = dur; t = t_(n)
    s = np.sin(2 * np.pi * 98 * t) + 0.5 * np.sin(2 * np.pi * 147 * t) + 0.25 * np.sin(2 * np.pi * 196 * t)
    return nrm(s * np.minimum(t / 0.05, 1) * np.exp(-t * 1.6) * np.minimum((n - t) / 0.3, 1))


def sfx_rise(dur=0.45):
    n = dur; t = t_(n); f = 180 * (1 + 0.9 * (t / n) ** 2)
    return nrm(np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / n) ** 1.4 * np.minimum((n - t) / 0.05, 1))


def sfx_shimmer(dur=0.8):
    n = dur; t = t_(n); s = np.zeros(len(t))
    for m, g in ((88, 0.5), (93, 0.4), (96, 0.35), (100, 0.25)):
        s += g * np.sin(2 * np.pi * NOTE(m) * t + m) * (0.5 + 0.5 * np.sin(2 * np.pi * (7 + m % 5) * t + m))
    return nrm(s * np.sin(np.pi * t / n) ** 1.5)


SND = {'pop': sfx_pop(), 'tick': sfx_tick(), 'click': sfx_click(), 'whoosh': sfx_whoosh(), 'thud': sfx_thud(),
       'tear': sfx_tear(), 'ding': sfx_ding(), 'swell': sfx_swell(), 'scribble': sfx_scribble(), 'dim': sfx_dim(),
       'rise': sfx_rise(), 'shimmer': sfx_shimmer(), 'dip': sfx_dip(), 'bell': sfx_bell(NOTE(81)), 's2bell': sfx_bell(NOTE(88))}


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
    tl = json.load(open(sys.argv[1])); voice_path = sys.argv[2]; out = sys.argv[3]
    DUR = float(tl['duration'])
    n = int(DUR * SR)
    voice = read_wav(voice_path)[:n]
    voice = np.pad(voice, (0, n - len(voice)))
    # ---- music bus ----
    pad, bass, arp, pulse = build_music(DUR)
    mus = pad * 0.55 + bass * 0.42 + arp * 1.0 + pulse * 1.0
    mus = mus / (np.sqrt(np.mean(mus ** 2)) + 1e-9) * 0.040           # bed level before ducking
    a = np.abs(voice); w = int(0.15 * SR)
    venv = np.convolve(a, np.ones(w) / w, 'same')
    venv = np.pad(venv, (0, max(0, n - len(venv))))[:n]
    duck = 1 - 0.42 * np.clip(venv / 0.09, 0, 1)
    tt = np.arange(n) / SR
    fade = np.clip(tt / 1.2, 0, 1) ** 1.2 * np.clip((DUR - 0.15 - tt) / 3.2, 0, 1) ** 1.4   # gentle in and out
    mix = mus * duck * fade
    # ---- effects ----
    ev = []
    def E(t, kind, level, at=0.0, sig=None):
        if t is None: return
        add(mix, SND[kind] if sig is None else sig, t + at, db(level))
        ev.append((round(t + at, 2), kind, level))
    W = lambda line, word, n=0: word_time(tl, line, word, n)

    # s1: calendar flip on "January 1", paper pop on "resolution", tear + thud on "break"
    E(W('s1', 'january1'), 'whoosh', -27, 0.02)
    E(W('s1', 'resolution'), 'pop', -19, 0.02)
    E(W('s1', 'break'), 'tear', -22, 0.02)
    E(W('s1', 'break'), 'thud', -15, 0.16)
    # s2: card pop on "1985", tap on "Norcross", pop on "200", two ticks on the goal rows
    E(W('s2', 'in1985'), 'pop', -21, 0.02)
    E(W('s2', 'norcross'), 'click', -24, 0.02)
    E(W('s2', '200'), 'pop', -18, 0.02)
    E(W('s2', 'resolvers'), 'tick', -28, 0.10); E(W('s2', 'resolvers'), 'tick', -28, 0.23)
    # s3: soft thud as each bar lands; low ding + tag pop on "19 percent"
    for wd in ('77percent', '55percent', '40percent'):
        E(W('s3', wd), 'thud', -21, 0.04)
    E(W('s3', '19percent'), 'thud', -19, 0.04)
    E(W('s3', '19percent'), 'ding', -24, 0.08, sig=sfx_chime(NOTE(69), 0.9))
    E(W('s3', '19percent'), 'pop', -21, 0.30)
    # s4: icon pops on "25", bubble + shimmer on "picture", falling tone on "fewer"
    t25 = W('s4', '25')
    for k in range(6): E(t25, 'pop', -29, 0.02 + k * 0.07)
    E(W('s4', 'picture'), 'pop', -22, 0.02)
    E(W('s4', 'picture'), 'shimmer', -27, 0.06)
    E(W('s4', 'positively'), 'shimmer', -29, 0.05, sig=sfx_shimmer(0.9))
    E(W('s4', 'fewer'), 'dip', -25, 0.02)
    # s5: scribble on "name ... obstacle", card pop on "plan", tick on "then", typing ticks, chime + tick on "indoors"
    tName = W('s5', 'name'); tObs = W('s5', 'obstacle')
    E(tName, 'pop', -22, 0.02)
    E(tObs, 'scribble', -27, 0.02)
    E(W('s5', 'plan'), 'pop', -20, 0.02)
    E(W('s5', 'then', 0), 'pop', -24, 0.04)
    tIf = W('s5', 'if'); tIn = W('s5', 'indoors')
    for k in range(10): E(tIf, 'tick', -30, 0.10 + k * (tIn - tIf - 0.16) / 9)
    E(W('s5', 'then', 1), 'pop', -23, 0.02)
    E(tIn, 'tick', -27, 0.14)
    E(tIn, 'chime', -22, 0.16, sig=sfx_chime(NOTE(77), 0.9))
    # s6: card pop on "2009", bar rises on "four" and "exercised", ding on "twice"
    E(W('s6', 'in2009'), 'pop', -21, 0.02)
    E(W('s6', 'four'), 'rise', -27, 0.03)
    E(W('s6', 'exercised'), 'rise', -26, 0.03)
    E(W('s6', 'twice'), 'ding', -22, 0.04, sig=sfx_chime(NOTE(84), 0.9))
    # s7: counter pop on "then", count ticks, tile clicks on "54", lit ticks on "45 percent",
    #     ding on "27 percent", swell on "best", dim tone on "catch", quiet double tick on "8 percent"
    tC0, tGym = W('s7', '61293'), W('s7', 'gym')
    E(W('s7', 'then'), 'pop', -21, 0.02)
    for k in range(14): E(tC0, 'tick', -33, 0.10 + k * (tGym - tC0 - 0.12) / 13)
    t54 = W('s7', '54')
    for k in range(18): E(t54, 'click', -31, 0.02 + k * 0.035)
    t45 = W('s7', '45percent')
    for k in range(12): E(t45, 'click', -32, 0.03 + k * 0.055)
    E(W('s7', '27percent'), 'ding', -23, 0.04, sig=sfx_chime(NOTE(81), 0.9))
    E(W('s7', 'best'), 'swell', -29, 0.02)
    E(W('s7', 'best'), 'pop', -22, 0.02)
    E(W('s7', 'catch'), 'dim', -24, 0.04)
    E(W('s7', '8percent'), 'tick', -26, 0.03); E(W('s7', '8percent'), 'tick', -26, 0.16)
    E(W('s7', 'only'), 'pop', -22, 0.06)
    # s8: light bell on "plan", gentle swell under the lesson
    E(W('s8', 'plan'), 'bell', -27, 0.02)
    E(W('s8', 'not'), 'swell', -32, 0.0, sig=sfx_swell(1.8, NOTE(53)))
    # s9: final two-note chime on "if"
    tIf9 = W('s9', 'if')
    E(tIf9, 'bell', -24, 0.02)
    E(tIf9, 'bell', -26, 0.20, sig=sfx_bell(NOTE(88), 1.6))
    E(tIf9, 'pop', -24, 0.02)
    # ---- voice ----
    voice = voice / (np.abs(voice).max() + 1e-9) * db(-4.0)
    mix[:len(voice)] += voice
    mix = ff_filter(mix, 'highpass=f=32')
    peak = np.abs(mix).max()
    if peak > db(-1.0):
        print('note: peak', round(20 * np.log10(peak), 1), 'dBFS, scaled down')
        mix = mix / peak * db(-1.0)
    pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
    with wave.open(out, 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes(pcm.tobytes())
    print('mix', round(len(mix) / SR, 2), 's;', len(ev), 'events')
    json.dump([{'t': t, 'kind': k, 'db': lv} for t, k, lv in ev], open(os.path.join(os.path.dirname(out), 'events.json'), 'w'), indent=0)


if __name__ == '__main__':
    main()
