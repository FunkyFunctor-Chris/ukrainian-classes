# Ukrainian classes

Notes from my Ukrainian lessons: vocabulary in Cyrillic with transliteration, meanings, grammar tips, and click-to-hear audio.

**Read online:** https://funkyfunctor-chris.github.io/ukrainian-classes/

- Click any Cyrillic text to hear it pronounced.
- Dyslexia-friendly reading: the [Andika](https://software.sil.org/andika/) font (made for beginning readers, full Ukrainian Cyrillic, served from `fonts/`, OFL licence in `fonts/OFL.txt`), bigger text, extra letter/line spacing, no italics.
- Transliteration (Latin spelling) is hidden by default to practise reading Cyrillic; tick "Show transliteration" to see it (remembered per device).
- **🎧 Вправи (Practice) tab:** a phone-friendly listening game. Hear a phrase, tap the matching answer (or the question it answers). From lesson 2 on, the game mixes the lesson's phrases with all earlier lessons'. Rounds are random; score, streak and best streak are tracked. Three round types, all on by default (remembered per device): **💬 Знайди відповідь** (hear a question, find the answer), **❓ Знайди питання** (hear an answer, find the question) and **🇬🇧 Знайди переклад** (pick the English meaning among look-alike traps, e.g. "I am 44" vs "I am 14"). Translation follows each listening round; with only translation ticked, every round is a translation round. Tick **🚫🔁 Без повторів** (off by default) to never hear the same prompt twice; when every phrase has been asked, the game says so and offers to start again. Direct link: `lesson-001.html#practice`.

## Lessons

- [The alphabet](alphabet.html) — the 33 letters with their names, recorded sounds and handwritten (cursive) form
  ([Marck Script](https://fonts.google.com/specimen/Marck+Script), OFL licence in `fonts/OFL-MarckScript.txt`; hidden by default, ✍️ toggle);
  game: hear a letter's sound (🔊 Слухай) or, if ticked, see it handwritten (✍️ Рукописні, off by default), pick the printed letter;
  or see a letter and pick its sound among 3 (🔤 Який звук?: tap to hear, tap again to choose; one wrong option sounds close, e.g. и/і, ш/щ); tick **✅ Прибирати вгадані** to drop the letters you got right until all are found.
  **⌨️ Латинкою** tab: type the transliteration of a word from the lessons (green box = right, red = wrong, then its meaning and audio);
  pick the level (lesson 1, lessons 1–2, …). Direct link: `alphabet.html#translit`
- [Lesson 1](lesson-001.html) — greetings, introductions, where you're from, age
- [Lesson 2](lesson-002.html) — where you live, work & study, languages, what you love, food, at a café
- [Lesson 3](lesson-003.html) — winter, New Year & Christmas, family, wishes, the festive table, "I have…"
- [Lesson 4](lesson-004.html) — being tired, sweets, gender of nouns, adjectives, talking about winter
- [Lesson 5](lesson-005.html) — my morning and my day, words for telling a story, yesterday, more nouns and their gender

## Adding a lesson

The transliteration game on the alphabet page reads its words from the lesson tables (one- and two-word entries), so a lesson linked from `index.html` becomes a new level automatically.

1. Create `lesson-NNN.html` (copy an existing lesson; styles and behaviour are shared in `lesson.css` / `lesson.js`). Put Ukrainian text in `<td class="uk">` cells and transliterations in `class="tr"` cells. Ukrainian words inside the notes column go in `<b class="uk">` (or `<span class="uk">`) so they get audio too.
   Practice game data goes in `quiz-NNN.js` (copy an existing one): `pairs` lists question/answer groups, where every question in a group is answered by every answer in that group; `meanings` gives each phrase the correct English first, then at least three traps. The page loads `quiz-001.js` … `quiz-NNN.js` (its own last) before `lesson.js`, so the game is cumulative. A group with exactly the same questions as an earlier lesson's is merged into it (e.g. new answers to "Звідки ви?"); otherwise groups must not share valid answers. Groups that unavoidably can answer each other (e.g. "Що ви любите?" and "Курка чи риба?") share an `overlap` key, so neither supplies the other's wrong options.
   This lesson's phrases must match its `td.uk` cells exactly (that is how their audio is found); earlier lessons' clips are found by their file name, the hash of the text.
2. Add a card for it in `index.html` (copy an existing one) and a link in the list above.
3. Generate the audio with [ElevenLabs](https://elevenlabs.io):

   ```bash
   ./audio.sh            # all lessons; or ./audio.sh lesson-NNN.html
   ```

   This writes `audio/<hash>.mp3` for each Cyrillic cell or inline `.uk` phrase and links it in the page. Existing clips are reused; delete a file in `audio/` to regenerate it.

## Secrets

The ElevenLabs API key and voice ID live in `secrets.enc.env`, encrypted with [sops](https://github.com/getsops/sops) + [age](https://github.com/FiloSottile/age) (recipient in `.sops.yaml`). `audio.sh` decrypts them on the fly with `sops exec-env`; only the holder of the age private key (`~/.config/sops/age/keys.txt`) can run it.

```bash
sops secrets.enc.env   # create / edit (opens $EDITOR, re-encrypts on save)
```

A pre-commit hook (`.githooks/pre-commit`) refuses to commit `secrets.enc.env` unless it is encrypted. Enable it once per clone:

```bash
git config core.hooksPath .githooks
```

Contents (dotenv format):

```
ELEVENLABS_API_KEY=sk_...
ELEVENLABS_VOICE_ID=...
```
