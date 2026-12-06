# Ukrainian classes — notes for Claude

Chris takes Ukrainian lessons (studying alongside their daughter) and dumps raw notes after each one.
This repo is published on GitHub Pages and shared with the teacher and family:
https://funkyfunctor-chris.github.io/ukrainian-classes/

## After each lesson

When Chris pastes new notes:

1. Create `lesson-NNN.html` by copying the structure of `lesson-001.html` (tabs, `notes`/`practice` sections,
   `lesson.css`, `lesson.js`). Keep the UI in Cyrillic as much as possible.
   - Each phrase: `<td class="uk">` Cyrillic, `<td class="tr">` transliteration, meaning, notes.
   - Header cells of transliteration columns also get `class="tr"` (hidden by the toggle).
   - Add grammar/concept explanations as `<div class="note">` tips.
   - Fill `PAIRS` (practice game): groups of questions `q` and their answers `a`; groups must not share
     valid answers. Every text must exactly match a `td.uk` cell so it has audio (the page logs a console
     warning otherwise).
   - Fill `MEANINGS` for every `PAIRS` phrase: `[correct English, trap, trap, trap, ...]`. Traps should be
     near-misses that test real understanding (swapped/nearby numbers, formal vs informal, from vs in, my vs
     your). Meanings of sibling phrases in the same group are added as traps automatically, so English
     meanings within a group must be distinct.
2. **Corrections go in the chat reply only, not in the page.** Keep the notes clean: show the
   correct form, list what was wrong (original → fixed, with a short reason) in the reply.
3. Transliteration: Ukrainian national system (и = y, і = i, ї = i/yi, я = ia/ya, ю = iu/yu, х = kh, ц = ts).
4. Add the lesson to `index.html` and to the Lessons list in `README.md`.
5. Audio: run `./audio.sh lesson-NNN.html` (decrypts `secrets.enc.env` with sops/age). If decryption
   fails (no age key available), ask Chris to run it. Never print or decrypt the secrets to stdout. Then verify every `data-audio` points to an
   existing, non-empty mp3.
6. `git add` is fine; never commit — Chris commits and pushes the changes.

## Practice game: cumulative (decided, not built yet)

From lesson 2 on, a lesson's practice game must mix phrases from that lesson **and all earlier
lessons**, never later ones. Build this when lesson 2 is added. Things to handle:
- The audio lookup in `lesson.js` only sees the current page's `td.uk` cells, so earlier lessons'
  phrases need another source (e.g. each lesson's `PAIRS` in its own file, plus a text→audio index
  written by `generate_audio.py`).
- Groups from different lessons must not share valid answers.
- `MEANINGS` from earlier lessons must come along too (translation step).
