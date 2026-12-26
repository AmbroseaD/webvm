"""Final loudness for The Human Notebook: -14 LUFS integrated, true peak about -1 dBTP.
python loudness.py <in.wav> <out.wav>       — linear gain + limiter, then check
python loudness.py --check <file.wav|mp4>   — check only (prints integrated, true peak, per-second moments)

Targets: integrated -14.0 ±0.5 LUFS; true peak ≤ -1.0 dBFS; no drop to silence (< -45 LUFS momentary) inside the video.
Linear gain on purpose: one-pass loudnorm pumps the dynamics. A limiter at -1.0 dBFS only catches the rare peaks.
Output: 48 kHz stereo WAV (AAC-ready).
"""
import os, re, shutil, subprocess, sys

TARGET, MAX_TP, MAX_M, SILENT = -14.0, -1.0, -9.0, -45.0


def _find_ffmpeg():
    from pathlib import Path
    root = Path(__file__).resolve().parents[3]
    for c in (os.environ.get("FFMPEG"), str(root / "rev-tool" / "node_modules" / "ffmpeg-static" / "ffmpeg"), shutil.which("ffmpeg")):
        if c and os.path.exists(c):
            return c
    raise SystemExit("ffmpeg not found")


FF = _find_ffmpeg()


def ebur(path):
    r = subprocess.run([FF, '-hide_banner', '-nostats', '-i', path, '-map', '0:a:0', '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    summ = r.split('Summary:')[-1]
    I = float(re.search(r'I:\s+(-?[\d.]+) LUFS', summ).group(1))
    lra = float(re.search(r'LRA:\s+(-?[\d.]+) LU', summ).group(1))
    tp = float(re.search(r'Peak:\s+(-?[\d.inf]+) dBFS', summ).group(1))
    per = {}
    for t, m in re.findall(r't:\s*([\d.]+)\s+TARGET.*?M:\s*(-?[\d.]+)', r):
        s = int(float(t)); per[s] = max(per.get(s, -999), float(m))
    return I, tp, lra, per


def check(path):
    I, tp, lra, per = ebur(path)
    dur = max(per) if per else 0
    holes = [s for s, m in per.items() if 1 < s < dur - 2 and m < SILENT]
    loud = [(s, m) for s, m in per.items() if m > MAX_M]
    ok = abs(I - TARGET) <= 0.5 and tp <= MAX_TP and not holes
    print(f'integrated {I:.1f} LUFS (target {TARGET}) | true peak {tp:.1f} dBFS (<= {MAX_TP}) | LRA {lra:.1f} LU | '
          f'loudest moment {max(per.values()):.1f} LUFS at {max(per, key=per.get)} s')
    if holes: print('DROP TO SILENCE:', ', '.join(f'{s} s' for s in sorted(holes)))
    if loud: print('note: momentary above', MAX_M, ':', ', '.join(f'{s} s {m:.1f}' for s, m in sorted(loud)))
    print('ok' if ok else 'NOT OK')
    return ok


def main():
    if sys.argv[1] == '--check':
        sys.exit(0 if check(sys.argv[2]) else 1)
    src, out = sys.argv[1:3]
    limit = 10 ** (-1.0 / 20)                       # -1.0 dBFS ceiling
    gain = 0.0
    for it in range(4):
        I, _, _, _ = ebur(src)
        gain = TARGET - I
        if it: break                                # limiter shaved a little; measure the result and re-check
        af = f'volume={gain:.2f}dB,alimiter=limit={limit:.4f}:attack=5:release=80:level=disabled'
        subprocess.run([FF, '-y', '-loglevel', 'error', '-i', src, '-af', af, '-ar', '48000', '-ac', '2', out], check=True)
        I2, tp2, _, _ = ebur(out)
        print(f'gain {gain:+.2f} dB -> {I2:.1f} LUFS, true peak {tp2:.1f} dBFS')
        if abs(I2 - TARGET) <= 0.25:
            break
        d = TARGET - I2
        subprocess.run([FF, '-y', '-loglevel', 'error', '-i', out, '-af', f'volume={d:.2f}dB,alimiter=limit={limit:.4f}:attack=5:release=80:level=disabled',
                        '-ar', '48000', '-ac', '2', out + '.tmp.wav'], check=True)
        os.replace(out + '.tmp.wav', out)
    sys.exit(0 if check(out) else 1)


if __name__ == '__main__':
    main()
