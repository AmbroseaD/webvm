# Style spec — Unprompted (youtube.com/@unpromptedhq)

Date looked: 2026-12-21. Mode A (new style), REV skill.

## 0. What I could and could not look at

- YouTube blocks video downloads from this cloud machine (`yt-dlp`: "This content isn't available" on every
  video ID and every player client; public Invidious/Piped mirrors also refused). So `pulse.py` pacing
  numbers (cuts/min, WPM, music BPM) could NOT be measured from the real videos.
- I studied the channel from what YouTube does serve to this machine:
  - real in-video frames: `i.ytimg.com/vi/<id>/hq1.jpg, hq2.jpg, hq3.jpg` (YouTube preview frames at ~25/50/75 %)
    and the Shorts frames `oar1/oar2/oar3.jpg` (1080x1920);
  - thumbnails `maxresdefault.jpg` (1280x720);
  - channel page, video titles and descriptions (search snippets / channel page).
  All reference frames are in `scratch/thumbs/` (outside the work folder, as REV requires).
- If the user later wants measured pacing, the reference video must be uploaded from a machine that YouTube
  lets download, or the numbers stay qualitative.

## 1. Channel (as seen on 2026-12-21)

- Name: Unprompted, @unpromptedhq. ~35.5K subscribers, 160 videos.
- Tagline: "True stories of AI doing what nobody asked it to do, plus the tech stories nobody told you."
- Long-form (10–13 min): recent titles e.g. "This AI Had to Get a Job" (12:06, 240K views),
  "10 AIs Went Looking for a Real Human" (12:45, 70K), "You Can Get Banned for Being Cruel to Claude" (12:02, 167K),
  "An AI Became a Boss. Then It Fired a Human." (11:44, 141K), "The AI Knows When It's Being Tested" (12:21, 184K).
- Shorts (<= 60 s): same stories cut down, vertical 1080x1920, e.g. "Gemini told an older AI to stop talking.
  Then it read its private notes." (Nov 2026), "An AI was about to run out of money. So it wrote to a philosopher."
- Story formula: a real, sourced event; a calm AI narrator; the hook is in the first line (a strange,
  concrete act); the story escalates in small beats; the end is a payoff or a question, never a moral lecture.
  Descriptions list sources and "nuances" (what is known vs. not known), and say when an illustration is not literal.
- Credit line convention in the channel's own descriptions: "Narration by an AI voice...". We do the same and
  credit Unprompted for the style.

## 2. Recognizable in one second

1. Near-black field (#0A0A0A) with a heavy off-white grotesque headline (#F6F5F3) and ONE signal-orange
   accent (#FF5414) — used as a highlight block behind the key phrase, a tag outline, or a prop.
2. Simple round-face characters: white circle head, black oval eyes with a white dot, small eyebrows,
   blush discs (#E39A8B), thick black outline, simple limbs. No realistic faces.
3. Fake computer UI drawn flat: dark rounded chat cards with a thin grey border (#2A2A2A), header with an
   icon + name + orange outlined tag (e.g. "AN AI", "AI BOSS"), message bubbles, terminal rows, orange
   highlight bars on key lines.
4. Captions that follow the voice: bold sentence-case white text, the stressed word in orange, in a dark
   rounded pill/box (Shorts) or bare on the dark background (long-form).
5. Text is left-aligned, tight tracking, very bold (Black/ExtraBold). Background gets a soft vignette and
   a fine grain; cards cast a soft shadow.
6. Each story may swap the illustration medium (engraved snail, 3D puppet, clay robot, flat vector).
   We pick the FLAT VECTOR branch the user asked for (round-face characters + fake UI + orange blocks).
   We do NOT reuse his mascots (Sami the snail, Luna, the orange robot, the puppet). Our characters are new.

## 3. Palette (sampled from frames with PIL, most common colours)

| Role | HEX |
|---|---|
| Background | #0A0A0A |
| Card / bubble dark | #171717 – #1D1D1F |
| Off-white (text, faces) | #F6F5F3 |
| Accent orange | #FF5414 |
| Orange (soft, on dark UI) | #EF4418 |
| Mid grey (outlines in UI, secondary text) | #A4A4A4 |
| Brick / room dark greys (Shorts) | #333333 – #3D3D3D |
| Blush | #E39A8B |
| Black outline / ink | #050505 |

## 4. Frame layout (targets for our build)

Long-form 1920x1080:
- Headline block: left margin ~7 %, vertically centred; 2–3 lines, ~110–130 px, line-height 0.95, tracking -0.03em.
  Key phrase sits in an orange rounded block (radius ~14 px), black text on it.
- Card (chat/terminal): max width ~900 px, radius 28 px, 2 px border #2A2A2A, fill #141416, soft shadow.
- Character: right half, head diameter ~45 % of frame height.
- Caption: centred low, ~54 px, white; stressed word orange.
Vertical 1080x1920 (Shorts):
- Safe area: top 180 px and bottom 320 px kept free of text (YouTube UI).
- Headline: x = 90 px, ~96–120 px, up to 3 lines; key phrase on orange block.
- Card: x = 70..1010 px, radius 32 px.
- Character: centred, head diameter ~520–640 px.
- Caption pill: centred, bottom y ~1520 px, dark box #0A0A0A at 85 %, radius 20 px, padding 22 px 36 px,
  ~54 px bold, last stressed word orange.

## 5. Fonts (shipped in `src/fonts/`, OFL)

- Display + captions: **Inter Tight** (variable, wght 700–900) — closest free match to his tight heavy grotesque.
- Terminal / mono lines: **JetBrains Mono** (variable, wght 500–700).
- Both under SIL OFL 1.1; licence files next to the TTF.

## 6. Scene and graphics

- Flat canvas 2D fills, 1–2 px hairline borders on UI, 6–8 px black outlines on characters.
- Props: chat cards, terminal windows, sticky-note tags (orange rounded rect with a small dark clip), badges
  (rank/score style), simple rooms (desk, monitor, door, chair) in flat greys.
- Motion (to match his quick-cut Shorts feel, inferred, not measured): hard cuts every 2–4 s, 10–20 frame
  ease-out entrances, chat lines that type on, counters that tick, characters that blink, nod, tilt; light
  camera push (scale 1.00 → 1.04) on long beats; a 3-frame white flash or orange wipe on the biggest beat.
- Ending: hard cut to near-black, one line in white with the key word in orange (or a question).

## 7. Sound (to build in stage 5)

- Voice: AI narrator, English, calm documentary delivery (edge-tts, e.g. en-US-GuyNeural or en-GB-RyanNeural
  — user picks by ear at the end). Target ~150–160 words per minute so 60 s holds ~150 words.
- Music: original, synthesised in code (`sound.py`): low dark synth pad, soft pulse, sub hits on scene cuts,
  short whooshes, UI "tick" and "pop" sounds for chat lines and counters.
- Loudness: -26 LUFS integrated, max moment -20 LUFS, true peak <= -6 dBFS (REV `loudness.py`).
- No broadband noise bed; no clicks; no drops to silence.

## 8. Pacing targets (60 s, both formats)

- 0–1 s: an event on screen, not an intro.
- 9–12 scenes, 3–7 s each. Captions change every 2–3 s (follow word timings from TTS).
- A visible change at least every 2 s (character move, chat line, counter, prop).
- Scene count is the same for 16:9 and 9:16; layout adapts.

## 9. Differences from the original (declared)

- Medium is flat vector only; his channel mixes in engraving, clay 3D, puppet render.
- Pacing/music numbers are not measured (download blocked).
- All characters, UI mock-ups, scripts, voice and sound are new. No frames or audio from the channel.

## 10. Decision log

- 2026-12-21: mode A; style narrowed to the flat-vector branch; fonts Inter Tight + JetBrains Mono chosen.
- 2026-12-21: machine fix — headless Chrome needed system libraries; extracted Ubuntu debs into
  `chromedeps/` (no root on this box) and launch with `LD_LIBRARY_PATH`. `render.cjs` protocolTimeout raised to
  900 s because CPU-only Chrome on 2 vCPUs is slow to start heavy WebGL pages.
- 2026-12-21: user changed the subject to everyday human psychology (their own content type). Topic
  picked: the liking gap (Boothby et al. 2018; Sprecher 2025). Script written with skills found through
  `find-skills` on skills.sh: short-form-video-script, hook-writer, storytelling-and-narrative, iart-ai
  short-form-video, viral-hook-creator. Script, scene table, facts and sources are in `script.md`.
  Visual style, format and credit rules stay the same.
- 2026-12-21: stage 3 build. `src/video.html` + `src/core.js`, `s1_3.js`, `s4_6.js`, `s7_9.js` (canvas 2D, 9 scenes,
  both formats via aspect-ratio CSS + layout switch). Captions are drawn from the script with per-word
  estimated times (replaced by real TTS word times in stage 5). Control frames in `frames/ctrl/`.
  Self-review against the channel's real frames (`analysis/critic-1/`): the judge subagent type was not
  available on this machine, so the review was done by eye. Fixed from the review: text overlap on the
  5.8/5.2 card, punctuation split from caption words, `×` glyph (tofu in the first font), heavier grain
  (0.4 → 0.2) and lighter vignette (0.5 → 0.42) to match the channel's cleaner near-black field.
- 2026-12-21: final render. Render speed fix: Chrome's SwiftShader flags made each screenshot take ~0.8 s;
  rendering with `--gpu` (Chrome falls back to fast software 2D raster here) gives ~0.15 s/frame. Flat drop
  shadows replaced the blurred ones so frames are cheap on CPU. Voice: edge-tts `en-US-AndrewMultilingualNeural`,
  one line per scene (`src/tts_master.py`), rate tuned per line to fill its scene (+8/-8/0/0/-8/0/+10/+38/+19 %);
  captions and scene beats read word times from `src/audio/timeline.json`. Music and effects: `src/sound.py`
  (own synth). Added motion to scenes 2, 3, 7, 8 after `pulse.py` showed 3.8–4.3 s near-still runs
  (slow push-in, breathing dots, breathing heads, pulsing gap bar).
- 2026-12-21: final checks. Both files: 60.00 s, 30 fps, H.264 yuv420p + AAC 44.1 kHz stereo, ~206 MB;
  loudness −26.0 LUFS, true peak −10.9 dBFS, loudest moment −20.2 LUFS (ok). Pulse: 156 wpm, first change
  0.2 s, first word 0.25 s; the two remaining long near-still runs in the low-res metric are scene 2
  (5.6–9.9 s, wide) and scene 7 (41.0–45.0 s); changes there are small (dots, counter, month chips, push).
  Sound was checked by measurement only, not by ear.
