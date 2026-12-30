# Devpost submission draft — SKYHOOK (Category 3)

Copy-paste ready. Demo video is live (link below); no brackets left.
Every claim below is literally true and reproducible from the repo.
Category to select at submit: **Category 3 (Event Mini Game)**.
Gallery order: `docs/shot-menu.png` (thumbnail — title + attract rope),
`docs/shot-play.png`, `docs/shot-end.png`, `docs/shot-display.png`,
`docs/webstorm-skyhook.png`, `docs/contact-sheet.jpg`.

## Title
SKYHOOK — Grapple the Storm

## Tagline
A 75-second, one-button grapple game for the Cloud9 booth: hold to swing,
release to fly, thread the gold rings, top the offline leaderboard.

## Inspiration
Booth queues reward games a fan understands by watching the player ahead
of them. Aim/reaction trainers already crowd this category, so we built
the opposite skill: swing timing, release angle, and trajectory reading —
the anticipation competitive players train, in one button.

## What it does
- Hold SPACE / ↑ / W / click / touch / gamepad button to grapple the
  glowing sky anchor and swing; release to fly. Longer swing, bigger
  boost. The attract screen plays itself with the real grapple physics,
  so the queue learns the game by watching.
- Thread gold rings to build a combo (max ×8, decays if unfed), grab
  stars, dodge storm clouds (−300 and combo reset). Entities are
  shape-coded (ring / star / lightning cloud), not colour-only, and
  `prefers-reduced-motion` disables shake and speed lines.
- 75-second runs end on a rank screen (First Flight → Sky Legend) with a
  rings/stars/best-combo breakdown, the points gap to the next rank,
  your position on the booth board, one coaching tip from that run's
  stats, a personal best for the machine, a deterministic run code with
  a one-click copyable result line, and arcade-initials entry. The combo
  pill carries a decay bar and ring tones climb a pitch ladder with the
  combo, so the score system is readable at a glance.
- Offline top-10 leaderboard in localStorage; `?display=1` turns a second
  monitor into a live daily booth board (today's runs only — a fresh
  race every event day) that updates on every save. Alternate-seed
  practice runs cannot write to the board or personal best.
- Press-and-hold from the attract screen starts the run and the first
  grapple in one motion. ESC instant reset, 60 s idle return to menu,
  M to mute (persisted), Ctrl+Shift+E staff CSV board export for the
  prize announcement, Ctrl+Shift+Backspace staff board clear: built
  for a full day of booth traffic with zero staff babysitting.
  `?kiosk=1` adds booth-machine mode (fullscreen on first press, screen
  wake lock, hidden cursor) and `?event=<name>` namespaces the board +
  personal best per event, so day-2 finals never inherit day-1 scores.

## How we built it
Vanilla HTML/CSS/JS, zero dependencies, zero external assets: all art is
drawn in code on canvas, all sound is synthesized with WebAudio, so the
game runs from a file with no Wi-Fi. The world is deterministic (same seed
= same course for every player, keeping the leaderboard fair), entities
are x-sorted and window-scanned so step+draw stays far under a frame
budget on booth hardware. The project was opened and verified in
WebStorm 2026.3.2: committed `.idea/` settings, code inspections run
(one real type fix applied, the rest triaged in `docs/JETBRAINS.md`),
and the formatter applied over all sources with QA re-verified after.
Balance and stability are bot-verified: `node tools/qa.js all` drives
the real game headlessly with
13 bot strategies × 8 seeds plus a soak suite (2-hour attract, 60
back-to-back runs, corrupted-leaderboard boot, practice-seed board
integrity, daily-board filtering). That harness found and
killed a tap-spam score exploit, combo snowballing, and a boot crash
before any human playtest. Full story in AI_WORKFLOW.md.

## Challenges
Making one button deep without a tutorial (the anchor a press would grab
pulses on screen; first seconds carry a fading hint), and making score
skill-based rather than exploit-based (release boost scales with real
swing time, re-grapple cooldown, combo decay) — all verified by bots
trying to cheat.

## Accomplishments
A complete booth loop — attract → play → rank → leaderboard → next
player — in a single static folder, with reproducible QA evidence in the
repo and a second-monitor leaderboard mode for event staff.

## What's next
Human playtest tuning at a real booth and a hardcore no-hint variant
for finals queues.

## Methodology write-up (separate Devpost field)
Problem: a booth game must teach itself to a stranger in seconds, end
in under 3 minutes, reset cleanly for the next fan, and keep a
leaderboard with no Wi-Fi — while not being the tenth aim trainer in
the gallery. Approach: (1) competitor gap analysis of the public
gallery first; the grapple-swing mechanic, floating-island sky and
SKYHOOK title were chosen against the field. (2) Constraint-first
build: one button (Space/↑/W/click/touch/gamepad), 75-second runs,
zero dependencies/assets, deterministic seeded course so every player
in the queue faces the same sky and the board stays fair. (3)
Playtest by simulation: `node tools/qa.js all` runs the real game
headlessly — 13 bot strategies × 8 seeds (including tap-spam exploit
probes and a random-input chaos probe) plus soak (2-hour attract demo,
60 back-to-back runs, corrupted-leaderboard boot, practice-seed board
integrity). It caught and killed a tap-spam exploit
(median 8,741 → ≤1,727), combo snowballing (27,637 → max 11,328) and
a boot crash; final medians: no-input 1,346, mid 3,601, best rhythm
4,672, Sky Legend (8,000) rare but reachable. (4) Screenshot-driven
visual QA at desktop and phone viewports. Result: a complete
attract → play → rank → leaderboard → next-player loop that runs from
a file, offline, with reproducible evidence in the repo.

## Bonus: Best AI-Powered Workflow Story
Case study: https://github.com/jamesmad07/skyhook/blob/main/AI_WORKFLOW.md
(competitor-gap-first concept choice, bot playtesting that caught
exploits a human playtester would miss, screenshot QA, WebStorm as
independent verification layer, honest win-chance reporting).

## Built with
JavaScript, HTML5 Canvas, WebAudio, WebStorm 2026.3.2

## Links
- Working project: https://jamesmad07.github.io/skyhook/
- Repository: https://github.com/jamesmad07/skyhook
- Demo video (≤3 min): https://youtu.be/NB3EK1XVZpI

## Tooling explanation (JetBrains)
WebStorm 2026.3.2 (build WS-263.9005.87) on the anonymous 30-day
trial (activated 2026-12-28; trial terms allow commercial use). The
project was opened in the IDE and the generated `.idea/` settings are
committed in the repo. Code inspections (Project Default profile) were
run before and after a formatter pass over `game.js`, `index.html`,
and `style.css`; the one real finding (a `fillText` number/string type
issue) was fixed, remaining notes were triaged in writing, and the
full bot QA harness re-ran green with identical score medians after
formatting. Evidence: `docs/JETBRAINS.md` and
`docs/webstorm-skyhook.png` in the repository.
