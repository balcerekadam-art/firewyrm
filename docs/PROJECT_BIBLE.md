# FIREWYRM | Project Bible v0.1
22 December 2026 · Designed by Adam Balcerek

## Mission
An independent educational forge for university English teaching, combining reusable language activities, original games and interactive worksheets. Content belongs to the teacher; author once, practise in many ways. Polish portal interface; British English educational content and English in-game interface. Adult-friendly, witty scholarly dragon with tea, book, glasses and dice. Original transparent artwork is retained as WebP for the interface. Obsidian #101014, Wyrmfire #FF438D, Dragonflame #FF80B4, Silversteel #D9DDE2, Parchment #F5F5F7.

## Educational principles
Meaningful English practice drives gameplay; no question interruptions merely for decoration. Immediate corrective feedback, untimed practice by default, accessible keyboard and touch interactions, no compulsory student accounts. Support alternative correct responses and teacher-controlled difficulty in later builds. Virtual points only, never real money, purchases or cash prizes. No proprietary game art, audio, layouts or characters copied.

## Architecture
- Forge: create reusable datasets from vocabulary pairs, eventually questions, grammar, sentences and media.
- Archive: local collection library with edit, duplicate, delete, export/import.
- Academy: matching, flashcards, multiple choice (implemented); future cloze, sentence ordering, sorting, typing, listening, memory and true/false.
- Arcade: original games using a shared question engine.
- Scribe: future PDF.js-based visual overlay editor. Preserve source PDF, store coordinates and answer rules separately; web worksheet rather than modified PDF.
- Guild: optional progress and classroom results later; requires access control and backend.
- Integration: INGnition is the entrance, LEXICON the reference library, FIREWYRM the practice workshop, HAZARD CITY the applied training ground. Independent repositories, interoperable formats.

## Data contract v1
JSON pack: { "format": "firewyrm.pack", "version": 1, "collections": [...] }. Each collection has id, title, sourceLanguage, targetLanguage, updatedAt and items [{id, prompt, answer}]. One-to-one unique prompts and answers are required for unambiguous initial templates. Two or more pairs per collection, up to 200. No HTML execution. Future versions may add item types and alternative answers via explicit migrations. Game modules consume validated data and maintain session state separately from educational content. Browser storage uses versioned localStorage initially; migrate to IndexedDB if media/size demands it. No network calls, tokens or server secrets in build 001.

## Game catalogue (planned unless marked implemented)
| Game | Original mechanic |
|---|---|
| Matching (implemented) | Select corresponding language pairs, corrective feedback |
| Flashcards (implemented) | Reveal, self-assess and revisit missed items |
| Multiple choice (implemented) | Randomised plausible pool from collection, correction and score |
| Grand Inquisition | Category/value classroom board, teacher scoring and bonus challenge |
| Dragon's Fortune | Escalating question ladder, checkpoints and limited hints |
| Wyrm's Gambit | Risk virtual points on confidence before question reveal |
| Wyrm's Treasure | Gem matching with language-earned abilities |
| Glyph Fall | Original falling-piece puzzle with language-earned assists |
| Spellbreaker | Paddle and brick challenge with earned power-ups |
| Spellbound | Original deck-building battles activated through knowledge |
| Cursed Deck | Solitaire-like dungeon with language challenges |
| Boss Battle | Correct answers power attacks; mistakes trigger feedback |
| Dungeon of Knowledge | Explore, answer to unlock routes and treasure |
| Alchemist | Combine grammar and vocabulary components |
| Tower of Trials | Ascending difficulty challenges |
| Emergency Response | Choose appropriate safety terms and procedures |
| Siege of the Wyrm | Earn defensive resources through questions |
| Wyrmtail | Collect correct language items in a movement puzzle |
| Wheel of Chaos | Random category and challenge selector |
| Archivist | Mystery-based reading and language clues |

## Roadmap
1. First Flame: core format, Forge, Archive, three Academy games, original brand, local testing.
2. The Forge: grammar templates, alternative answers, content bank, accessible activity configuration.
3. Game Night: Grand Inquisition, Dragon's Fortune, Gambit; teacher projector controls.
4. Scribe: PDF overlay positioning, types, auto-marking, authorised file sharing.
5. Retro Arcade: original match-three, falling pieces and brick games.
6. Spellbound: reusable card and RPG mechanics.
7. Guild: authenticated publishing and results only after privacy/security review.
8. Nexus: optional INGnition and LEXICON integration and interoperable content.

## Publication policy
Private repo by default; no Pages or external publication without approval. LocalStorage isn't encrypted or an account boundary. Browser-visible answers are not secure exam materials. Do not collect identifiable student data in this build. Users must have permission to publish any third-party worksheets. Local export and backups are essential. Build 001 is a private prototype, not a production assessment system.

## v0.1.1 — language and visual identity
The portal follows the INGNITION v0.6.1 convention: Polish instructions, authoring, navigation accessibility labels, archive and organisational messages; English branded section names and activity names; English game interface and learning content with Polish translations where needed. Polish is the HTML document language; game panels and English brand text are marked accordingly. Use the shared INGNITION obsidian/silver/pink palette (#101014 / #d9dde2 / #ff438d), with a richer pink glow and the scholarly dragon as FIREWYRM's own identity. The original alpha-channel artwork is served as responsive WebP rather than opaque JPEG. Data schema and storage key are unchanged.

## Operation 002 — Awakening (v0.2.0)
**Canon:** Sir Alistair Edmund Wyrmington — Keeper of the Forge, Guardian of the Archive, Grand Master of the Academy. Impeccable British English; eccentric scholarly gentleman, affectionate sarcasm, fond of tea, books and dice. Corrections and encouragement never disparage the learner. His commentary is independent of grading and never changes the game state.

- **Mind:** 100 hand-authored remarks in contextual categories; shuffled decks without immediate repetition; streak / recovery / difficulty awareness, correct & incorrect answers, self-rated flashcard review, completion, replay, collection authoring, import and library interactions, returning visitors, manual conversation, and idle remarks.
- **Presence:** Full name and reactive speech on the home screen and an inline companion across Forge, Archive and Academy. Four Polish commentary frequency settings (Rzadko, Standardowo, Rozmownie, Wyłączone) saved locally, independent of collections. No networking, external AI or personal tracking. Idle remarks stop in hidden tabs and during editing, once per inactivity period.
- **Body (first pass):** Existing transparent canonical artwork, gentle breathing effect, tilt/nod reactions, glow and celebratory sparks, CSS-only with reduced-motion support. No new poses or individual limb animation in this release; bespoke blink/tea/page-turn sprite frames are a later graphics operation.

## v0.2.1 — The Voice of Wyrmington (preview)
Optional browser speech synthesis speaks fixed English remarks, preferring en-GB voices with a measured rate and pitch. The voice selector remembers the chosen device voice; audio itself is always opt-in per page load, and text commentary can still be muted. Idle remarks remain silent. Old utterances are cancelled on new dialogue, navigation, muting or tab hiding. Actual voice quality and availability vary by browser/device; this is not yet a bespoke recorded character voice. A subsequent premium voice pack may use pre-generated audio clips, with no external API key in student-facing code.

## Operation 003A — The Forge (v0.3.0)
- Three collection types: vocabulary (matching, flashcards, generated quiz, typed answer), gap fill (one blank per sentence, typed answer and flashcards), and authored multiple choice (one correct choice plus 1–3 authored distractors, randomised order; may include true/false).
- Teachers can enter up to five alternative accepted spellings/phrases per vocabulary or grammar item. Comparison ignores case, surrounding/repeated whitespace and typographic versus straight apostrophes, but not missing words or punctuation; all accepted variants are visible after errors. Vocabulary answer/alias overlap across terms is rejected to preserve unambiguous matching.
- Editor supports group/semester label, paste from spreadsheets, type-specific examples, row count and validation preview. Archive filters by type and searches title and group. Student games use English interactions and the Polish portal shell is retained. Written practice offers immediate marking and missed-answer review; all modes invoke Wyrm dialogue.
- Pack v2 adds collection type and group, item alternatives and distractors. v1 imports migrate to vocabulary without changing IDs unless explicitly imported as copies. A separate localStorage key firewyrm.collections.v2 is written on save; the original v1 key is never rewritten or removed. New code cannot be mixed with old module versions; all module imports are release-versioned. Export with the latest version before editing or transferring. v2 packs require v0.3.0+.
- Content remains local and browser-visible; online teacher publishing, shared student access and reporting are later operations. No API credentials, server, or voice generation changes.
