# SKYHOOK — Grapple the Storm

**A 75-second, one-button grapple game built for the Cloud9 event booth.**
Hold to swing, release to fly. Thread gold rings, grab stars, dodge storm
clouds, and put your initials on the offline booth leaderboard.

![SKYHOOK menu, gameplay, end screen and second-monitor leaderboard](docs/contact-sheet.jpg)

## Why it fits a booth queue
- **One button, zero tutorial:** SPACE / click / touch — hold & release.
  The anchor a press would grab pulses on screen, and the first seconds of
  a run carry a fading hint, so anyone understands it by watching the
  player ahead of them.
- **75-second runs** keep the line moving; ESC resets instantly, an
  untouched end screen returns to the attract screen after 60 s, and every
  reset is verified clean by the soak test below.
- **Offline leaderboard:** top-10 with arcade initials in `localStorage`.
  Open `index.html?display=1` on a second monitor for a live board that
  updates the moment a score is saved — no Wi-Fi, no accounts, no server.
  Corrupted or foreign stored data is sanitized on load and can never
  crash the booth or inject markup.
- **Skill that transfers:** swing timing, release angle and trajectory
  reading — the same anticipation competitive players train, in a format
  that is *not* another aim trainer.
- **Score with a story:** distance pays for speed, rings pay
  300 + 75×(combo−1), stars pay 10 + 5×combo, combo (max ×8) decays if
  you stop threading rings and resets on a storm clip (−300) or a cloud
  bounce. End screen gives a rank title (First Flight → Cloud Hopper →
  Sky Runner → Storm Rider → Sky Legend) plus a rings/stars/best-combo
  breakdown. Anti-exploit by design: release boost scales with real
  swing time and re-grappling has a cooldown, so tap-spam earns nothing
  (bot-verified: ~1.5k, same as doing nothing).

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
| Hold SPACE / mouse / touch | Grapple the glowing sky anchor and swing |
| Release | Let go and fly (longer swing = bigger boost) |
| ESC | Reset to attract screen for the next player |

## Tech
Vanilla HTML/CSS/JS (~270 lines of JS), canvas rendering with parallax
sky islands, pendulum grapple physics, deterministic seeded world
(`?seed=N` for a different sky; same seed = same course for every player
in the queue, which keeps the leaderboard fair), synthesized audio,
windowed entity scans so step+draw stays far under a frame budget on
booth hardware. Screenshot hooks for judges/media: `?shot=play`,
`?shot=end`, `?display=1`.

## QA (reproducible)
`node tools/qa.js all` drives the **real** `game.js` headlessly in Node
(stub DOM, no dependencies):
- **Playtest:** 11 bot strategies × 8 seeds — no-input, hold-forever,
  tap-spam at three rates (exploit probe), three fixed rhythms, and
  novice/mid/expert heuristics. Current medians: no-input 1,346 ·
  hold 1,310 · tap-spam ≤1,727 · novice 1,932 · mid 3,601 · best rhythm
  4,672 (max 7,052) · expert heuristic max 11,328 on a 12-ring run.
  Sky Legend (8,000) is reachable but rare; every run finishes clean.
- **Soak:** 2-hour attract screen, 60 back-to-back full runs with clean
  reset assertions, 60 s end-screen idle reset, corrupted-leaderboard
  boot, save-flow sanitization, particle/float/trail caps, frame cost.

This harness caught real defects before any human playtest: a world that
ended before good runs did, unbounded swing speed, a hold-forever
soft-lock, an idle reset that could never trigger, a tap-spam score
exploit, combo snowballing (27k on one seed), and a corrupted-leaderboard
boot crash. Each fix was re-verified with the same harness. See
`AI_WORKFLOW.md` for the full story.

## JetBrains tooling
<!-- Honest status, updated only after real use: the WebStorm trial slice
     (open project, commit .idea/, run inspections + formatter, fix real
     findings) is scheduled before submission and is NOT done yet. This
     section will name the IDE version, the inspections run, and what
     they found — nothing here is claimed in advance. -->
Planned and tracked in `STATUS.md`: open this project in WebStorm,
commit the generated `.idea/` settings, run code inspections and the
formatter over the sources, fix any real findings, and document the
results here and in `AI_WORKFLOW.md` (Best AI-Powered Workflow Story
bonus entry).

## License
MIT — see `LICENSE`.
