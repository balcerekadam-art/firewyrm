# FIREWYRM — The Educational Forge

**Operation 002 · Awakening · v0.2.1**  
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
