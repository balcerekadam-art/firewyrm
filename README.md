# FIREWYRM — The Educational Forge

**Operation 003A · The Forge · v0.3.0**  
Designed by Adam Balcerek.

A private, independent educational activity authoring platform for language teaching. Original transparent artwork is served as optimised WebP in `assets/`.

## Run locally

From the repository root, run `python3 -m http.server 8080` and open http://localhost:8080. No install or external services required. Use a local HTTP server rather than opening the HTML directly (ES modules require HTTP).

Create a vocabulary collection in The Forge, save it to The Archive and launch matching, flashcards or a quiz. Paste tab-separated, semicolon-separated or pipe-separated pairs from a spreadsheet, one pair per line. Export JSON backups to move collections between browsers. Import adds a new copy rather than overwriting existing collections.

Run `npm test` with Node.js 20+ for core checks. See [Project Bible](docs/PROJECT_BIBLE.md) and [field test](docs/FIELD_TEST.md).

## Privacy and limitations

Local browser storage is not a secure teacher account, central database or cross-device sync. Export backups. Clearing site data removes local collections. Published static assets and answer keys are inspectable; do not use for secure examinations. No Pages deployment or student result collection is configured. Future publishing requires separate approval. Only authorised educational materials should be shared.

No public licence is granted.

## Sir Alistair Edmund Wyrmington
The resident dragon offers original context-aware British-English commentary, with four locally saved frequency choices and a manual chat button. The first animation pass uses the existing artwork with CSS breathing, tilt, nod and celebration effects. No AI service, credentials, data collection or recurring API cost.

Optional synthesised commentary is available via Włącz głos; choose an installed/available English voice in Ustawienia głosu. Voice output starts only through user activation, and starts muted on every page reload. Actual voice availability and quality depend on the device.

## The Forge v0.3.0
Author vocabulary, one-blank grammar tasks, or multiple-choice questions with your own distractors. Paste one row per item: vocabulary/grammar `prompt | correct | optional accepted variants`, or quiz `question | correct | wrong 1 | optional wrong 2 | optional wrong 3`. Tabs and semicolons are also supported. Use ___ for a grammar blank. Add a group code, validate the preview, save and play. Import of v1 packs remains supported, and the original local v1 archive is preserved when a new v2 archive is saved. v2 exports need the new app.
