# Ukrainian classes — notes for Claude

Chris takes Ukrainian lessons (studying alongside their daughter) and dumps raw notes after each one.
This repo is published on GitHub Pages and shared with the teacher and family:
https://funkyfunctor-chris.github.io/ukrainian-classes/

`alphabet.html` is a standalone page (letter table + its own letter game, inline script); it is not part of
the cumulative lesson game. Its audio is recorded (course audio cut per letter into `audio/letters/NN.mp3`,
alphabet order), not generated: its cells are `td.letter`, not `.uk`, so `generate_audio.py` leaves them alone.
Its `td.cur` column shows each letter in cursive (Marck Script, self-hosted Cyrillic subset; it was picked over
Bad Script because its т/д/г look like real Ukrainian handwriting). Cursive is optional: hidden by default (✍️ toggle), and its game mode is off by default.
Its "⌨️ Латинкою" tab (type the transliteration) has no word list of its own: it fetches the lessons linked from `index.html` and reads
their tables, taking one- and two-word entries. So `td.tr` must be exact (answers are graded against it) and the meaning must be the
cell right after it; tables without `td.tr` are only read when their first header is "Meaning" (lesson 4 adjectives).

## After each lesson

When Chris pastes new notes:

1. Create `lesson-NNN.html` by copying the structure of `lesson-001.html` (tabs, `notes`/`practice` sections,
   `lesson.css`, `lesson.js`). Keep the UI in Cyrillic as much as possible.
   - Breadcrumbs above the `<h1>`: `<nav class="crumbs"><a href="index.html">🏠 Українська</a> › Урок N</nav>`.
   - Each phrase: `<td class="uk">` Cyrillic, `<td class="tr">` transliteration, meaning, notes.
   - Ukrainian words/phrases inside the notes column get audio, not transliteration: wrap them in
     `<b class="uk">` (or `<span class="uk">` when they contain a `<b>`, e.g. вивчаю англійськ<b>у</b>).
   - Header cells of transliteration columns also get `class="tr"` (hidden by the toggle).
   - Add grammar/concept explanations as `<div class="note">` tips.
   - Practice game data goes in `quiz-NNN.js`; the page loads `quiz-001.js` … `quiz-NNN.js` (its own last),
     then `lesson.js`. The game is cumulative: this lesson and all earlier ones, never later ones.
   - Fill `pairs`: groups of questions `q` and their answers `a`; groups must not share valid answers,
     including across lessons. A group with exactly the same `q` as an earlier lesson's is merged into it
     (use this to add answers, e.g. to "Звідки ви?"). If groups unavoidably can answer each other ("Що ви
     любите?" vs "Риба."), give them the same `overlap` key: they then never supply each other's wrong options. Every text of this lesson's file must exactly match a
     `td.uk` cell on its page so it has audio; earlier lessons' clips are found by hashed file name
     (`audio/<sha1[:12]>.mp3`, same as `generate_audio.py`). The page logs console warnings for missing
     audio/translations and for phrases in two groups.
   - Fill `meanings` for every `pairs` phrase: `[correct English, trap, trap, trap, ...]`. Traps should be
     near-misses that test real understanding (swapped/nearby numbers, formal vs informal, from vs in, my vs
     your). Meanings of sibling phrases in the same group are added as traps automatically, so English
     meanings within a group must be distinct.
2. **Use the teacher's forms** as the main phrase, even when another form is more standard; put the
   alternative in the notes column ("Also: …"), e.g. Я люблю мою дочку (also: свою дочку).
3. **Corrections go in the chat reply only, not in the page.** Keep the notes clean: show the
   correct form, list what was wrong (original → fixed, with a short reason) in the reply.
4. Transliteration: Ukrainian national system (и = y, і = i, ї = i/yi, я = ia/ya, ю = iu/yu, х = kh, ц = ts).
5. Add the lesson to `index.html` (copy an existing `.card`: icon, “Урок N”, one-line summary, 🎧 Вправи link to
   `#practice`) and to the Lessons list in `README.md`.
6. Audio: run `./audio.sh lesson-NNN.html` (decrypts `secrets.enc.env` with sops/age). If decryption
   fails (no age key available), ask Chris to run it. Never print or decrypt the secrets to stdout. Then verify every `data-audio` points to an
   existing, non-empty mp3.
7. `git add` is fine; never commit — Chris commits and pushes the changes.
