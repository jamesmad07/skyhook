# SKYHOOK — Grapple the Storm

**A 75-second, one-button grapple game built for the Cloud9 event booth.**
Hold to swing, release to fly. Thread gold rings, grab stars, dodge storm
clouds, and put your initials on the offline booth leaderboard.

![SKYHOOK menu, gameplay, end screen and second-monitor leaderboard](docs/contact-sheet.jpg)

## Why it fits a booth queue
- **One button, zero tutorial:** SPACE / ↑ / W / click / touch / gamepad —
  hold & release. The anchor a press would grab pulses on screen, the
  first seconds of a run carry a fading hint, and the attract screen
  plays itself with the real grapple physics, so anyone understands it
  by watching the player (or the demo) ahead of them.
- **75-second runs** keep the line moving; ESC resets instantly, an
  untouched end screen returns to the attract screen after 60 s, and every
  reset is verified clean by the soak test below.
- **Offline leaderboard:** top-10 with arcade initials in `localStorage`.
  Open `index.html?display=1` on a second monitor for a live **daily**
  board (today's runs only, so every event day starts a fresh race; the
  menu/end screens keep the all-time board) that updates the moment a
  score is saved — no Wi-Fi, no accounts, no server. Alternate-seed
  practice runs (`?seed=N`) and screenshot hooks can never write to the
  board or the personal best, and booth staff can wipe board + PB
  between event days with Ctrl+Shift+Backspace. Corrupted or foreign
  stored data is sanitized on load and can never crash the booth or
  inject markup.
- **Booth kiosk mode:** open `?kiosk=1` on the booth machine — first
  press goes fullscreen, a screen wake lock keeps the display awake
  (re-acquired after tab switches), and the cursor disappears.
  `?event=<name>` gives each event its own board + personal best
  (run the second monitor as `?event=<name>&display=1` so both read
  the same board); without it, the all-time board is used.
- **Skill that transfers:** swing timing, release angle and trajectory
  reading — the same anticipation competitive players train, in a format
  that is *not* another aim trainer.
- **Score with a story:** distance pays for speed, rings pay
  300 + 75×(combo−1), stars pay 10 + 5×combo, combo (max ×8) decays if
  you stop threading rings and resets on a storm clip (−300) or a cloud
  bounce. End screen gives a rank title (First Flight → Cloud Hopper →
  Sky Runner → Storm Rider → Sky Legend) plus a rings/stars/best-combo
  breakdown, the points gap to the next rank, your position on the
  booth board, one coaching tip from that run's own stats, a personal
  best for this machine, and a deterministic run code (checksum of the
  run stats + course seed) with a one-click copyable result line — the
  requeue hook. The combo pill carries a decay bar so the 6-second
  ring-feeding window is readable at a glance, and ring tones climb a
  pitch ladder with the combo. Anti-exploit by design: release boost scales with real
  swing time and re-grappling has a cooldown, so tap-spam earns nothing
  (bot-verified: ~1.5k, same as doing nothing).
- **Accessible by shape, not just colour:** gold ring (thread it), star
  (grab it), dark storm cloud with lightning (dodge it) read without
  colour vision; `prefers-reduced-motion` disables screen shake and
  speed lines.

## Run it
**Live demo:** https://jamesmad07.github.io/skyhook/ (second-monitor board: add `?display=1`)

Open `index.html` in any browser (works from `file://`), or serve the
folder statically. No build step, no dependencies, no external assets —
all art is drawn in code, all sound is synthesized with WebAudio.
Landscape is the booth format; portrait phones get a compact layout and
a rotate hint. Touch is fully supported (`touch-action: none`, no
scroll/zoom interference mid-swing).

## Controls
| Input | Action |
|---|---|
| Hold SPACE / ↑ / W / mouse / touch / gamepad button | Grapple the glowing sky anchor and swing |
| Release | Let go and fly (longer swing = bigger boost) |
| ESC | Reset to attract screen for the next player |
| M | Mute (persisted for booth staff) |
| Ctrl+Shift+E | Booth staff: export leaderboard as CSV (prize announcement / backup) |
| Ctrl+Shift+Backspace | Booth staff: clear leaderboard + personal best |

Pressing and holding from the attract screen starts the run *and* the
first grapple in one motion — no release-and-repress in the first seconds.

## Tech
Vanilla HTML/CSS/JS (single `game.js`, no build step), canvas rendering
with parallax sky islands, pendulum grapple physics, deterministic
seeded world (`?seed=N` for a different sky; same seed = same course for
every player in the queue, which keeps the leaderboard fair),
synthesized audio, windowed entity scans so step+draw stays far under a
frame budget on booth hardware. Screenshot hooks for judges/media:
`?shot=play`, `?shot=end`, `?display=1` (screenshots in `docs/` use
those hooks with a seeded demo board, disclosed here rather than passed
off as real players).

## QA (reproducible)
`node tools/qa.js all` drives the **real** `game.js` headlessly in Node
(stub DOM, no dependencies):
- **Playtest:** 13 bot strategies × 8 seeds — no-input, hold-forever,
  tap-spam at three rates (exploit probe), three fixed rhythms,
  novice/mid/expert/expert-with-late-reactions heuristics, and a
  seeded random-input chaos probe. Current medians: no-input 1,346 ·
  hold 1,310 · tap-spam ≤1,727 · random 2,543 · novice 1,932 · mid
  3,601 · expert-late 3,721 · best rhythm 4,672 (max 7,052) · expert
  heuristic max 11,328 on a 12-ring run. Sky Legend (8,000) is
  reachable but rare; every run finishes clean, inside the world,
  combo ≤ ×8, speed capped.
- **Soak:** 2-hour attract screen (asserted to really grapple and thread
  rings), 60 back-to-back full runs with clean reset assertions, 60 s
  end-screen idle reset, corrupted-leaderboard/PB boot, save-flow
  sanitization, end-screen next-rank/tip/PB/share/run-code, combo-bar
  tracking, a 40-seed course sweep, press-through start, practice-seed
  board/PB integrity, daily-board filtering + staff clear, staff CSV
  export (sanitized, ranked), kiosk
  fullscreen/wake-lock arming + per-event board isolation,
  particle/float/trail caps, frame cost.

This harness caught real defects before any human playtest: a world that
ended before good runs did, unbounded swing speed, a hold-forever
soft-lock, an idle reset that could never trigger, a tap-spam score
exploit, combo snowballing (27k on one seed), and a corrupted-leaderboard
boot crash. Each fix was re-verified with the same harness. See
`AI_WORKFLOW.md` for the full story.

## JetBrains tooling
Built and verified with **WebStorm 2026.3.2** (30-day trial, anonymous;
trial terms allow commercial use). The project was opened in the IDE,
the generated `.idea/` settings are committed, code inspections and the
formatter were run over the sources, the one real finding
(`fillText` number→string) was fixed, and the full QA harness stayed
green after formatting. Full evidence, including honest triage of the
remaining inspection notes: `docs/JETBRAINS.md`. Screenshot:
`docs/webstorm-skyhook.png`.

## License
MIT — see `LICENSE`.
