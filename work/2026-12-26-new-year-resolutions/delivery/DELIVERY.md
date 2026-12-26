# Delivery pack — Why New Year's resolutions fail (The Human Notebook)

Channel: @TheHumanNotebookExplains. Style: `human-notebook/README.md`. Nothing posted.
MP4 files stay out of git (`*.mp4` is ignored); they are in this folder on disk.

## Files

| File | What | Size |
|---|---|---|
| `why-new-years-resolutions-fail_short-master.mp4` | Short master, 1080×1920, 30 fps, H.264 High, AAC 192k 48 kHz stereo | 4.77 MB |
| `why-new-years-resolutions-fail_short-small.mp4` | WhatsApp-size copy, 720×1280, crf 28 | 1.97 MB |
| `why-new-years-resolutions-fail_wide-master.mp4` | Wide master, 1920×1080, 30 fps, same sound | 4.83 MB |
| `why-new-years-resolutions-fail_wide-small.mp4` | Wide small copy, 1280×720 | 2.06 MB |
| `captions.srt` | Exact-transcript captions, 47 cues, real word times, stress stars removed | 2.4 KB |
| `transcript.txt` | Exact transcript, 151 words | 0.9 KB |
| `description.txt` | Title + hashtags only (handoff rule) | 84 B |
| `stills/short_*.jpg`, `wide_*.jpg` | 10 stills per format (hook, tear, ladder, bubble, plan, bars, grid+card, catch, lesson, question) | |
| `stills/shorts-ui-overlay-check.png` | Shorts UI zones marked in red over the s7 frame | |

## Runtime and loudness (measured on the finished MP4 with ffmpeg ebur128=peak=true)

- Runtime: **71.10 s** (2133 frames at 30 fps). Voice ends at 69.53 s; music fades out to 71.1 s.
- Short master: integrated **−14.0 LUFS**, true peak **−3.1 dBFS**, LRA 2.6 LU.
- Wide master: integrated **−14.0 LUFS**, true peak **−3.1 dBFS**, LRA 2.6 LU.
- Small copies: integrated −14.0 LUFS, true peak −2.9 dBFS.
- No drop to silence inside the video (loudness script check, ±0.5 LU target). Loudest moment −8.4 LUFS (M) at 64 s
  (pad swell + bell on "plan" in s8).

## Captions

- Chunks of 3–5 words from `CAPS_DEF`; cue times come from the real word boundaries in `audio/timeline.json`,
  so no caption word appears before the voice says it. Caption centre y = 1498 (78% of 1920) in the Short.
- `captions.srt` is built from the same chunks and times (`src/make_captions.py`), one cue per on-screen chunk.
- Caption chunks stay clear of the right rail (x < 918 in the lower half).

## Checks done

- 20 Short control frames + 14 wide control frames viewed; 4 Short layout overlaps fixed (s1 tear, s2 "200 adults",
  s6 "256 women", s7 card over counter) and 2 wide issues fixed (s3 note over bar labels, s6 "256 women").
- Per-second pulse sheet of the Short master and the wide small copy viewed: all 9 scenes appear, no blank or
  broken frames, captions follow the voice.
- `short_*` / `wide_*` stills taken from the finished masters and viewed (key frames).
- UI overlay check: in the Short, the top 12%, bottom 18% and right rail (x > 918, y 960–1574) stay plain navy
  in s7 (the densest scene); the other scenes keep all content inside x 80–910, y 312–1498.
- Loudness checked on all four MP4 files.

## Honest flags

- **Voice:** Casper is not available in the voice tool. Used the fallback `en-US-AndrewMultilingualNeural` at
  normal speed (+0%). The read is 71.1 s, not 58 s. Told and approved before the build.
- **True peak** is −3.1 dBFS, under the −1 dBTP ceiling but not pushed up to it. Raising it would need
  compression or a hard limiter on the voice.
- **Sound was not listened to.** The music and effects are original synths; I could only measure levels and
  event times. Event times come from the word times (103 events, `audio/events.json`). Please listen once on
  speakers and phones.
- **Static scenes are on purpose** (chalk explainer style): a frame changes only on the action of that beat.
- **Small notes** (source/caveat lines) are 27 px in the Short, 26–28 px in the wide version. They are small on a
  phone; say if you want them bigger or removed.
- **s1 has no kicker** (hook scene, as in the plan). **s8** has no slip note (left out for space).
- **No pinned comment** written yet: the handoff wants a link to the other video on the same topic.
- **Subtitles and description** are in the files above; nothing is uploaded, posted, or scheduled.

## Title and description

- Title: **Why New Year's resolutions fail** (30 characters; title keyword "resolution" is said at 0:03.4).
- Description (`description.txt`):
  `Why New Year's resolutions fail` + `#resolutions #psychology #animatedexplainer #shorts`
- Upload settings (for Ambrose): not made for kids, Education, English, comments on, AI disclosure No for the
  animation (the voice is AI), upload `captions.srt` as exact-transcript captions.

## Script, numbers, sources

Approved script, wording changes and facts table: `../ref/script-approved.md` (every number checked in its
paper; sample, self-report and authors' caveats listed there): Norcross 1985/1989 (200 resolvers; 77/55/40/19%),
Oettingen & Wadden 1991 (25 women, positive fantasy), Stadler et al. 2009 (256 women, 96 vs 49 min/week),
Milkman et al. 2021 Nature (61,293 members, 54 plans, 45% worked, +9–27% visits, best +27% return after a missed
workout, 8% of conditions held after the programme).

## Rebuild

```
rev-tool/.venv/bin/python src/tts_master.py audio en-US-AndrewMultilingualNeural   # voice + timeline
rev-tool/.venv/bin/python src/sound.py audio/timeline.json audio/voice.wav audio/draft.wav
rev-tool/.venv/bin/python src/loudness.py audio/draft.wav audio/sound.wav
LD_LIBRARY_PATH=$PWD/chromedeps/usr/lib/x86_64-linux-gnu node rev-tool/scripts/render.cjs \
  work/2026-12-26-new-year-resolutions/src audio/short-video.mp4 --size 1080x1920 --end 71.1 --workers 2 --gpu
bash rev-tool/scripts/mux.sh audio/short-video.mp4 audio/sound.wav delivery/why-new-years-resolutions-fail_short-master.mp4
```
Wide: the same with `--size 1920x1080`. Captions: `src/make_captions.py audio/timeline.json delivery`.
