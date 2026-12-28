# VIDEO PLAN — SKYHOOK demo (≤3:00, public YouTube)

## Status: video file READY (28 Dec), upload is the only remaining step
- File: `video/skyhook-demo.mp4` in the workspace (gitignored, 27 MB binary not in repo) — **1:45 (105.2 s)**, 1280×720, 30 fps,
  H.264 + AAC, 27 MB, faststart. Captions burned in (muted-autoplay
  safe) + `video/skyhook-captions.srt` sidecar. Thumbnail:
  `video/skyhook-thumbnail.png` (menu + attract rope + board).
- It is **real gameplay capture**, not slides: headless Chromium driven
  frame-by-frame (virtual clock, 30 fps) with real Space/mouse input
  events through the game's own handlers. One full 75 s run on the
  default seed: **4,740 pts, SKY RUNNER, 9 rings, 50 stars, best combo
  ×3, 6 storms** — saved as ACE, #3 on the board, then NEXT PLAYER,
  `?display=1` board, phone-landscape take, QA output still, WebStorm
  still, end card with URLs.
- Honesty disclosures (keep in the YouTube description):
  - Input during capture was a fixed rhythm (hold 0.6 s / gap 0.4 s),
    the same family as the QA bots — a human run will look similar but
    this one is scripted input, real physics, unedited timing.
  - The leaderboard was seeded with four demo scores (KAI/MIA/JOE/ZED)
    so placement reads on camera; the ACE save is live.
  - One jump cut (captioned on screen) from ~30 s to the final stretch;
    the HUD clock is real throughout. No sped-up gameplay.
  - No voiceover (no TTS/human VO available in the build environment);
    burned captions carry every claim, music bed is synthesized.
    A human VO re-record over the same edit is an optional upgrade,
    not a blocker.

## Timeline (as edited)
| Time | Shot |
|---|---|
| 0:00–0:04 | Attract screen playing itself, title + board |
| 0:04–0:34 | Run start: hint, first swings, rings/combo/storm stakes |
| 0:34–0:53 | Jump cut → final stretch, FINAL 10 SECONDS, finish |
| 0:53–1:01 | Rank screen (gap/tip/placement), type ACE, save #3 |
| 1:01–1:08 | NEXT PLAYER reset, second-monitor live board |
| 1:08–1:21 | Phone landscape take, same one button |
| 1:21–1:31 | QA harness output still (bot balance + soak) |
| 1:31–1:39 | WebStorm project still (inspections/formatter/.idea) |
| 1:39–1:45 | End card: play + repo URLs held ≥5 s |

## Upload checklist (owner/parent-gated, do not skip)
- [ ] Upload `video/skyhook-demo.mp4` to Kamala Clips, **public**
      (rules require public YouTube ≤3 min), title:
      "SKYHOOK — Grapple the Storm | Cloud9 Category 3 Event Mini Game"
- [ ] Thumbnail: `video/skyhook-thumbnail.png`
- [ ] Description: one-line pitch, controls, demo + repo links,
      JetBrains note, AI-workflow link, and the honesty disclosures
      above (scripted rhythm input, seeded demo board, jump cut).
- [ ] Paste URL into Devpost (`docs/SUBMISSION-DRAFT.md` Links),
      verify it plays logged-out, then submit ≤3 Jan target.
