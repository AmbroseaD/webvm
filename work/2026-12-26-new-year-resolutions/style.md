# The Human Notebook — style log

Episode: **Why New Year's resolutions fail** (2026-12-26). First video in the new channel style.
Style source: `human-notebook/README.md` (branch `human-notebook-handoff`). Where it conflicts with the old
Unprompted plan (`ref/style-approved.md`), the handoff wins.

## Look (locked)

- Canvas 2D, 30 fps. Short 1080×1920; wide 1920×1080 (same scene code, `V = H > W` branches for layout).
- Five brand colours only: Notebook Navy `#1D2A3A` (background), Paper Cream `#F2E7CF` (figures, text),
  Insight Amber `#E9A23B` (idea, stress words, callout numbers), Scribble Terracotta `#C96F4A` (problem,
  falling 19% bar, "Only 8% lasted", rain cloud, tear), Calm Sage `#8FA998` (the fix: arrow, tick, 96 min bar, plan card).
- Faint cream dot grid and a left rule on navy. Cream chalk-line stick figure (empty round head, navy fill),
  big. Hand-drawn cards (rough poly borders), navy pill tags.
- Story colour rule: terracotta (problem) → amber (insight) → sage (resolution). Scene 8 has no terracotta.
- Scenes clear fully before the next starts. Kicker top-left in amber caps (none in s1 hook).
- Thought bubble (s4): small puffy cloud + two trailing circles, cream → amber as the fantasy turns positive.
- Small source/caveat notes: Poppins Medium 27 px (Short) / 28 px (wide), cream 62%. Wide s3 note sits top-right.

## Captions

- Poppins SemiBold (OFL). Chunks of 3–5 words from `CAPS_DEF` in `src/core.js`, times from real word boundaries
  (`audio/timeline.json`), so no caption word appears before the voice says it.
- Navy pill (`rgba(29,42,58,0.96)`, cream hairline), centred. Caption centre: Short y = 1498 (78% of 1920);
  wide y = 938. Size 50 px Short / 52 px wide; wraps at 860 px Short / 1520 px wide. Stress word in amber.
- Shorts safe margins: top 0–230, bottom 1574–1920, right rail x > 918 for y > 960. In Short, content sits in
  x 80–910, y 312–1498; right rail is plain navy in every scene.
- Caption files: `delivery/captions.srt` (47 cues, built from the same chunks/times by `src/make_captions.py`)
  and `delivery/transcript.txt` (151 words, exact).

## Voice and sound

- Voice: **Casper is not available** in edge-tts. Fallback: `en-US-AndrewMultilingualNeural`, rate `+0%`
  (normal calm pace). 71.1 s, 151 words. `src/tts_master.py` → `audio/voice.wav`, `audio/timeline.json`.
- Music: original synth only (`src/sound.py`): warm F-major pad (Fmaj7–Dm7–Bbmaj7–Cadd9), 84 bpm, soft bass,
  quiet plucks from 6 s, soft pulse from 10.4 s. Bed is ducked under the voice and fades in/out. No drop to silence.
- Effects: all synthesized in `src/sound.py`, tied to the word that names the object (103 events in
  `audio/events.json`): calendar whoosh on "January 1", pop on "resolution", tear + thud on "break";
  card pop on "1985", click on "Norcross", pop on "200", ticks on "resolvers"; bar thuds on 77/55/40/19,
  ding + tag pop on "19 percent"; icon pops on "25", bubble pop + shimmer on "picture", dip on "fewer";
  scribble on "obstacle", pop on "plan", pop on "then", typing ticks "If … indoors", chime on "indoors";
  card pop on "2009", rises on "four"/"exercised", ding on "twice"; pop on "Then", count ticks on "61,293",
  clicks on "54 plans" and "45 percent", ding on "27 percent", swell on "best", dim tone on "catch",
  double tick on "8 percent"; bell on "plan" (s8); two-note bell on "if" (s9).
- Loudness (`src/loudness.py`): linear gain to **−14 LUFS** integrated, limiter at −1.0 dBFS ceiling,
  48 kHz stereo. Checked on the finished MP4 with `ebur128=peak=true`.

## Layout constants

- Short (`G`): kicker (86, 312) 42 px; caption centre y 1498; ground y 1320 (s9 1290); notes y 1404.
- Wide (`G`): kicker (96, 124); caption centre y 938; ground y 790 (s9 740); notes y 850.
- Caption → transcript is the only public text. Description = title + hashtags only.

## Fixes made after control-frame review

Short sheet: s1 torn halves separation; s2 "200 adults" overlap; s6 "256 women" overlap; s7 big card
covering the counter. Wide sheet: s3 note overlapped the bar labels (moved to top-right); s6 "256 women" overlap.
