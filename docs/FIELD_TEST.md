# Operation 001 — local verification
22 December 2026

- Node.js core and DOM-controller tests: 9 passed, 0 failed. Verifies TSV/pipe/semicolon parsing with Polish characters, invalid/duplicate rejection, pack round-trip and ID regeneration, quiz choices, storage round-trip, matching correction and completion, flashcard review and quiz scoring.
- All production JavaScript modules passed Node syntax checks.
- Original JPEG assets were checked against their supplied SHA-256 values; Git blob hashes also match uploaded blobs.
- A real-browser smoke test is supplied in tests/browser_test.py. Chromium launch was attempted but the executable target was absent in the execution environment. Therefore rendering, archive UI, file downloads, mobile Safari and physical iPad behaviour are NOT certified by automated tests.
- To run the browser smoke test locally: start `python3 -m http.server 8765` from the repo root, install Python Playwright and Chromium, and then run `python tests/browser_test.py` (adjust Chromium executable path for your OS).
- Manual field test: create and edit a collection, reload, duplicate/delete, export and re-import, play all three templates, review keyboard focus and layout on desktop and iPad. No public deployment configured. Local server or an explicitly approved private preview is needed.

## Release status
Private development build; awaiting device field test. No result tracking, authentication, PDF editor, arcade or public publishing implemented yet. Local browser storage only.

## v0.1.1 — language and visual identity
- Nine unit/controller tests passed; JavaScript syntax checked.
- The two served WebP files have full alpha range (fully transparent and opaque pixels); original PNG artwork was used without regeneration.
- Updated smoke-test selectors for Polish shell controls. Browser test remains unverified because the installed Chromium launcher has no executable target.
- Field test: check the transparent logo and dragon on dark surfaces, mobile and tablet layout, and Polish shell versus English game controls.

## v0.2.0 — Awakening
- Added automated dialogue tests (100 unique lines, shuffle bags, no immediate repetition, cooldowns and milestones, preferences, retry, abandonment) and event tests for all three game modes.
- Updated browser test to cover name, conversation button, local preference persistence, game companion and reaction mood; this remains a field-test requirement when Chromium is unavailable.
- Check on iPad: motion is subtle, panel does not obstruct the game, reduced-motion settings suppress decorative animation, mute survives browser reload, all existing collection and game controls still work.

## v0.2.1 — Voice preview
- Added five automated speech-controller tests: language choice, opt-in and rate, selected voice and cancellation, no-voice fallback, unsupported browser and error handling.
- Field test: on iPad Safari tap Włącz głos, choose an available English (UK) voice under Ustawienia głosu, and try Zaczep smoka and a quiz. Check mute and hidden-tab cancellation; reload should start silently. Actual audio and available voices require a device test.

## v0.3.0 — The Forge
- Validate new and existing vocabulary, explicit MCQ, repeated-answer grammar, alternative answers, wrong answer review, import/export v2, v1 migration with old archive retained, type filters and group search, editor preview and edit roundtrip.
- Browser smoke test covers creating a grammar set, alternate apostrophe acceptance, scoring and archive filters. It requires a working Chromium executable or manual iPad check.
