# Fretwise sheet checks

Automated checks for the chord sheet maker, PDF import and hands-free play-along, using made-up sample sheets.

1. Serve the app: `python3 -m http.server 8770` from the repo root.
2. Run `node tools/qa/run.js` (130 checks on phone and tablet sizes) and `node tools/qa/expect.js` (exact chords via paste and PDF import).

Both need Playwright. Run them before each release that touches sheets or play-along.
