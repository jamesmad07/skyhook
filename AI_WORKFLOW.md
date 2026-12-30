# AI-Powered Workflow Story — SKYHOOK

> Draft for the Best AI-Powered Workflow Story bonus ($1,000). Every claim
> below is from the actual build log and is reproducible from this repo.
> The JetBrains section below was completed only after the tool had
> really been used on this project — nothing was claimed in advance.

## The team shape
SKYHOOK was built by a small AI agent team ("Kantor Muse") coordinated by
a human owner: one agent builds, sibling agents evaluate, critique, and
hunt for gaps against the judging criteria and the public competitor
gallery. The owner sets hard rules (free entries only, honest win-chance
percentages, secure a scored submission first, then keep rebuilding
against competitor/gap research) and approves anything involving
accounts, fees, or publishing.

## What the AI workflow actually did

1. **Competitor gap analysis before code.** The public Devpost gallery
   for this category is saturated with aim/reaction trainers (Reflex
   Arena, Cloud9 Aim Rush, C9 Aim Trainer, Sky Drill, Skybreak — flick,
   reaction, tracking, local leaderboard, rank title). The concept was
   chosen to be mechanically different — a one-button grapple-swing game
   with a floating-island sky that reads in a thumbnail — before any code
   was written. Title, mechanic, and visual were all picked against the
   field, not in a vacuum.

2. **Playtest by simulation, not vibes.** `tools/qa.js` drives the real
   `game.js` in Node with a stub DOM: 13 bot strategies (no-input,
   hold-forever, tap-spam at three rates as an exploit probe, three
   fixed rhythms, novice/mid/expert/expert-late heuristics with
   reaction delay and error rates, a seeded random-input chaos probe)
   × 8 world seeds, plus a soak suite (2-hour attract
   screen, 60 back-to-back runs, idle resets, corrupted storage,
   frame cost). It caught defects a human playtester would plausibly
   have missed, in two QA rounds:
   - Round 1: the world ended at x=26,000 while a rhythmic player
     travels 32,000–40,000 in 75 s (empty final third of every good
     run); unbounded swing speed (vx to 1,330); a hold-forever
     soft-lock; a booth idle reset that could never trigger; score
     inflation that put a simple rhythm bot above the top rank.
   - Round 2: a **tap-spam exploit** (rapid grapple/release farmed the
     release boost: median 8,741, beating honest rhythm play);
     **combo snowballing** (one expert seed scored 27,637 because ring
     points and distance both multiplied by an undecaying ×8 combo);
     a **corrupted-leaderboard boot crash** (foreign `localStorage`
     data killed the script before the first frame — a dead booth);
     frozen particles/trail on the attract screen after ESC; particle
     count peaking at 526; and step cost dominated by scanning every
     entity every frame (60-run soak: 33.8 s → 1.3 s after windowed
     scans over x-sorted entity lists).
   Each fix was re-verified with the same harness. Final balance:
   no-input 1,346 · hold-forever 1,310 · tap-spam ≤1,727 · novice
   median 1,932 · mid 3,601 · best rhythm median 4,672 (max 7,052) ·
   expert heuristic max 11,328 on a 12-ring run. Top rank (Sky Legend,
   8,000) is reachable but rare — exactly the booth incentive shape we
   wanted, now with numbers instead of hope.

3. **Screenshot-driven visual QA.** Headless captures of menu / play /
   end / second-monitor display at 1280×720 and a 390×844 phone
   viewport were inspected directly, because judges may score from
   images and a ≤3-minute video alone. This round it caught a portrait
   layout overflow (menu panel spilling out of the letterboxed stage)
   and produced the contact sheet in the README. Polish that came out
   of QA, not decoration: the grappleable anchor pulses (what glows is
   what you grab), a fading first-seconds hint, "SO CLOSE!" ring
   near-miss feedback, combo pop + decay float, low-time HUD state,
   speed lines, initials autofocus on keyboard booths only.
   - Round 3 (competitor re-check, 28 Dec): the public gallery had
     gained more aim trainers (SKYSHOT ×2, Cloud9 Flick Shot) whose
     results screens carry a coaching tip and colour-blind shape
     coding — two booth features we lacked. Closed without touching
     verified balance: end screen now shows next-rank gap, board
     position and a coaching tip from the run's own stats; entities
     are shape-coded and reduced-motion is honoured; the attract
     screen now plays itself with the real grapple physics (asserted
     in the soak: it grapples and threads rings); ArrowUp/W/gamepad
     joined Space/click/touch. Bot medians after the round are
     bit-identical to before it — the harness proves the polish did
     not move the balance.
   - Round 4 (competitor re-check after the safe submission was in):
     the field had gained non-aim entries with shareable result cards
     (DRAFT DUEL), skill-card breakdowns (Skybreak), anti-cheat score
     codes (CloudStrike Arcade) and decision-layer concepts (CALL IT,
     CALL / CLUTCH on real GRID data). Closed the closable ones
     without touching physics or scoring: combo decay bar on the HUD
     pill, ring pitch ladder, personal best per machine, a
     deterministic run code (checksum of run stats + course seed —
     offline honesty, no server anti-cheat claimed) with a copyable
     result line, Enter for next player, and two new QA bots
     (expert-late, random chaos) plus a 40-seed sweep and
     combo/speed/world invariants on every playtest run. The 11
     original strategy medians stayed bit-identical; fresh desktop
     (1280×720, incl. full-board end screen) and phone (390×844)
     headless captures verified no overflow.

   - Round 5 (post-submission audit, 30 Dec): re-reading the booth
     loop as a judge found integrity/first-seconds gaps competitors
     had closed (daily boards, practice modes that cannot save):
     pressing from the attract screen started the run but ate the
     first grapple; `?shot=end` and alternate `?seed=` practice runs
     could save to the real leaderboard/PB; the second-monitor board
     claimed "TODAY AT THE BOOTH" but never reset daily; staff had no
     way to clear the board between event days. All four closed
     (press-through start, practice-run save guard, daily display
     board with all-time menu/end boards, Ctrl+Shift+Backspace staff
     clear) with three new soak assertions; the 13 strategy medians
     stayed bit-identical, and the submission draft's stale bot count
     and video placeholder were corrected against the live entry.

4. **Honest probability reporting.** The owner is given a numeric win
   chance with its basis (field size, paid places, competitor polish),
   updated when evidence changes — including downward. The workflow
   optimizes for the submission, not for comforting reports. Current
   honest estimate for a category cash prize: low single digits; the
   AI-workflow bonus is a separate, more winnable target, which is why
   this document exists and why every number in it is reproducible.

5. **Reproducibility as a feature.** Zero dependencies, zero external
   assets, deterministic seeded world, `node tools/qa.js all` re-runs
   the whole QA story in under a minute. A judge (or a booth operator on
   flaky venue Wi-Fi) needs nothing but a browser.

## JetBrains tooling
**WebStorm 2026.3.2** (build WS-263.9005.87), official download,
SHA-256 verified, run on the anonymous 30-day trial (activated
2026-12-28, valid through 2027-01-26; trial terms allow commercial
use, which matters for a cash-prize hackathon — the free
non-commercial licence was deliberately not used). The registration
code for a free All Products Pack arrives by email within 5 business
days and could miss our submit target, so the trial is the schedule
insurance; the code will still be redeemed if it lands.

What the IDE actually did on this codebase:
- Opened the project in the GUI; committed the IDE-generated shared
  `.idea/` settings (personal `workspace.xml` gitignored).
  Screenshot: `docs/webstorm-skyhook.png`.
- Ran code inspections (`inspect.sh`, Project Default profile) before
  and after formatting. First pass: 34 problems, one real fix —
  `ctx.fillText(Math.ceil(...))` now passes a string. The rest were
  triaged in writing (QA-harness stubs, vendor-prefix fallback,
  a jQuery false positive against our own `$` helper, a CSS class
  toggled from JS) instead of being churned or hidden.
- Ran the formatter (`format.sh`) over `game.js`, `index.html`,
  `style.css`: compact single-line sources became standard readable
  code (823-line game.js). `node tools/qa.js all` re-ran green with
  identical bot medians, proving the reformat changed layout only.

Full evidence and triage table: `docs/JETBRAINS.md`. The workflow point
for the bonus story: the AI team treated the IDE the same way it
treated its own QA harness — run it, read every finding, fix what is
real, document what is consciously accepted, and never claim tooling
use that had not happened yet.
