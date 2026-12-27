# VIDEO PLAN — SKYHOOK demo (≤3:00, public YouTube)

Judges may score from the video alone, so the full loop (start → play →
score → leaderboard → next player) must be visible in the first 30 s.
Target runtime **2:20–2:40**; hard cap 3:00. 1080p, landscape, game
audio + voiceover (or burned-in captions if VO is impractical — captions
must carry every claim, assume muted autoplay).

## Recording setup
- Serve the folder locally (`python3 -m http.server`) or open
  `index.html` from `file://`; record the browser window at 1280×720
  minimum, fullscreen, notifications off, cursor hidden during play.
- Pre-seed the leaderboard with 4–5 believable scores (play real runs or
  save real scores first — do not fake a board on camera; if seeded by
  playing, that's honest booth footage).
- Second window/monitor ready with `index.html?display=1` for the
  leaderboard shot; if single-screen, record it as a separate take and
  cut it in.
- Script the run loosely: aim for 2–3 ring threads and one storm clip
  (shows the −300/combo-reset stakes). Retake until one clean run
  ≥4,000 lands; a real run beats a perfect fake.
- Keep the raw capture; export H.264, loudness-normalized.

## Shot list (timecodes are targets, total ≤2:40)
| # | Time | Shot | On-screen / VO line |
|---|---|---|---|
| 1 | 0:00–0:05 | Attract menu, title + leaderboard visible. Cold open, no logo sting. | "SKYHOOK — a 75-second, one-button grapple game for the Cloud9 booth." |
| 2 | 0:05–0:12 | Press START; first hint + pulsing anchor; first hold → swing → release. | "Hold to swing. Release to fly. The glowing anchor is the one you'll grab — no tutorial needed." |
| 3 | 0:12–0:30 | Best gameplay stretch: thread a gold ring (combo pops), grab stars, near-miss "SO CLOSE!". | "Thread rings to build combo, grab stars, and don't clip the storm clouds." (storm clip lands here if the take allows) |
| 4 | 0:30–0:45 | Continue run at speed; HUD score/time/combo readable; low-time countdown turns red. | "75 seconds keeps the queue moving. Distance pays for speed; combo pays through rings — and decays if you stop threading them." |
| 5 | 0:45–0:58 | Run ends (jump-cut the middle of the run if needed — keep the cut honest, clock visible). End screen: rank title, score, stats breakdown. | "Rank title, full breakdown — rings, stars, best combo." |
| 6 | 0:58–1:08 | Type initials, SAVE TO BOARD; cut to `?display=1` second monitor updating live. | "Initials go on the offline leaderboard. Second monitor shows it live — no Wi-Fi, no accounts." |
| 7 | 1:08–1:18 | NEXT PLAYER → attract screen; ESC mid-run reset; idle end screen returning to menu (sped-up insert, label it). | "ESC or idle resets cleanly for the next player. Built for a full day of booth traffic." |
| 8 | 1:18–1:35 | Touch take: phone landscape, thumb hold/release; brief portrait rotate-hint flash. | "Same one button on touch. Works from a file, offline, zero assets — all art drawn in code, all sound synthesized." |
| 9 | 1:35–2:05 | Tech/QA montage: `node tools/qa.js all` output scrolling (playtest table + SOAK OK), then WebStorm shot (project open, inspections/formatter result, `.idea/` in repo) once that slice is done. | "Balance and stability are bot-verified: eleven strategies, eight seeds, tap-spam exploit found and killed, two-hour attract soak. Built and inspected in WebStorm." (only say the WebStorm line after it's true) |
| 10 | 2:05–2:25 | Return to gameplay hero shot (best swing of the session, slow-mo last release into a ring if the take has it). | "Not another aim trainer — swing timing and trajectory reading, in 75 seconds. SKYHOOK. Grapple the Storm." |
| 11 | 2:25–2:35 | End card: title, contact-sheet still, repo/demo URL text. | (music out; URL held ≥5 s for screenshot) |

## Rules for honesty in the edit
- No fake scores, no sped-up gameplay presented as real time (label the
  idle-reset insert), no JetBrains claim before the WebStorm slice is
  actually done, no Riot/Cloud9 IP beyond naming the event category.
- If the best real run is under 4,000, use it anyway and let the rank
  title say what it says.

## Upload checklist (owner-gated)
- [ ] Final export ≤3:00, captions checked muted, thumbnail = menu shot
      (title + ring readable at small size).
- [ ] Upload to Kamala Clips (public, per rules), title:
      "SKYHOOK — Grapple the Storm | Cloud9 Category 3 Event Mini Game".
- [ ] Description: one-line pitch, controls, repo + demo links,
      JetBrains tooling note, AI workflow summary link.
- [ ] Paste URL into Devpost submission; verify it plays logged-out.
