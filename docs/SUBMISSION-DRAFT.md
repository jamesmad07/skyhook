# Devpost submission draft — SKYHOOK (Category 3)

Internal draft; paste into Devpost at submit time. Fill bracketed links
after repo/Pages/video exist. Every claim below must stay literally true.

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
- Hold SPACE / click / touch to grapple the glowing sky anchor and swing;
  release to fly. Longer swing, bigger boost.
- Thread gold rings to build a combo (max ×8, decays if unfed), grab
  stars, dodge storm clouds (−300 and combo reset).
- 75-second runs end on a rank screen (First Flight → Sky Legend) with a
  rings/stars/best-combo breakdown and arcade-initials entry.
- Offline top-10 leaderboard in localStorage; `?display=1` turns a second
  monitor into a live booth board that updates on every save.
- Attract screen, ESC instant reset, 60 s idle return to menu, M to mute:
  built for a full day of booth traffic with zero staff babysitting.

## How we built it
Vanilla HTML/CSS/JS, zero dependencies, zero external assets: all art is
drawn in code on canvas, all sound is synthesized with WebAudio, so the
game runs from a file with no Wi-Fi. The world is deterministic (same seed
= same course for every player, keeping the leaderboard fair), entities
are x-sorted and window-scanned so step+draw stays far under a frame
budget on booth hardware. [JetBrains tooling paragraph — fill from
JETBRAINS.md after the WebStorm pass.] Balance and stability are
bot-verified: `node tools/qa.js all` drives the real game headlessly with
11 bot strategies × 8 seeds plus a soak suite (2-hour attract, 60
back-to-back runs, corrupted-leaderboard boot). That harness found and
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
Human playtest tuning at a real booth, optional daily-seed mode, and a
hardcore no-hint variant for finals queues.

## Built with
JavaScript, HTML5 Canvas, WebAudio, WebStorm [version — fill after pass]

## Links
- Working project: [GitHub Pages URL]
- Repository: [GitHub repo URL]
- Demo video (≤3 min): [YouTube URL]

## Tooling explanation (JetBrains)
[Fill from JETBRAINS.md: IDE + version, trial terms, .idea/ committed,
inspections run + findings fixed/accepted, formatter pass, QA re-run.]
