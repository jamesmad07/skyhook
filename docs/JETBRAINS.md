# JetBrains tooling evidence — SKYHOOK

Run on 2026-12-28, before submission, exactly as planned in `STATUS.md`.

## IDE and licence route
- **WebStorm 2026.3.2** (build WS-263.9005.87), official tarball from
  download.jetbrains.com, SHA-256 verified against the published checksum.
- **30-day trial, anonymous** (no JetBrains account, no login): activated
  in the IDE on 2026-12-28, valid through 2027-01-26. JetBrains' User
  Agreement allows commercial and non-commercial use during the trial
  period, so using it for a prize hackathon is within the terms. The
  free non-commercial licence was deliberately *not* used, because its
  "commercial advantage / monetary compensation" wording is ambiguous
  for a cash-prize competition.
- The free All Products Pack code from hackathon registration arrives by
  email within 5 business days and may land after our internal submit
  target; the trial removes that schedule risk. The code will still be
  redeemed if it arrives.

## What was actually done in the IDE
1. Project opened in the WebStorm GUI; the IDE generated the shared
   `.idea/` settings now committed in this repo (`.idea/.gitignore`,
   `.idea/vcs.xml`). Personal state (`workspace.xml`) stays gitignored,
   per JetBrains' own guidance.
2. Screenshot of the project open in WebStorm (trial badge visible):
   `docs/webstorm-skyhook.png`.
3. **Code inspections** via the CLI (`inspect.sh`, Project Default
   profile, JSON output), run twice: before and after formatting.
4. **Formatter** via the CLI (`format.sh -allowDefaults`) over
   `game.js`, `index.html`, `style.css` — the sources went from compact
   single-line style to standard readable formatting
   (game.js 823 lines, style.css 401 lines).
5. Full QA re-run after formatting: `node tools/qa.js all` green,
   bot-playtest medians unchanged (no-input 1,346 · mid 3,601 ·
   best rhythm 4,672 · expert max 11,328), soak clean. Formatting
   changed layout only, not behaviour.

## Inspection findings and triage (honest)
First pass (pre-format): 34 problems. One real fix came out of it:
`ctx.fillText(Math.ceil(...))` passed a number where the Canvas API
expects a string — now `String(Math.ceil(...))`.

The rest were triaged, not silently ignored:
- `tools/qa.js` findings (unresolved `require`/`process`, unused stub
  properties, HTML-in-string checks): the QA harness stubs browser and
  Node globals on purpose; these are expected in a test double.
- `webkitAudioContext` unresolved: intentional vendor-prefix fallback.
- "Duplicated jQuery selector": false positive — `$` here is our own
  `getElementById` helper, there is no jQuery in the project.
- CSS `.pill.low` "never used": the `low` class is toggled from
  JavaScript at ≤10 s remaining; static analysis cannot see it.
- Grazie grammar notes in docs (3): minor, left as-is.
- Post-format pass reports more line-level notes (131 total), dominated
  by "unused global symbol" entries for top-level script constants and
  per-selector CSS notes — analysis artefacts of a single-file script,
  reviewed and consciously accepted rather than churned.

No inspection finding indicated a runtime bug beyond the `fillText`
type fix above; the bot playtest + soak harness remains the behavioural
gate, and it stayed green throughout.
