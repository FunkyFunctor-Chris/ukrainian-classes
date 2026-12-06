# Ukrainian classes

Notes from my Ukrainian lessons: vocabulary in Cyrillic with transliteration, meanings, grammar tips, and click-to-hear audio.

**Read online:** https://funkyfunctor-chris.github.io/ukrainian-classes/

- Click any Cyrillic text to hear it pronounced.
- Transliteration (Latin spelling) is hidden by default to practise reading Cyrillic; tick "Show transliteration" to see it (remembered per device).
- **🎧 Вправи (Practice) tab:** a phone-friendly listening game. Hear a phrase, tap the matching answer (or the question it answers). Rounds are random; score, streak and best streak are tracked. Tick **🇬🇧 Переклад** to add a second step: pick the English meaning of the right phrase, among look-alike traps (e.g. "I am 44" vs "I am 14"). Direct link: `lesson-001.html#practice`.

## Lessons

- [Lesson 1](lesson-001.html) — greetings, introductions, where you're from, age

## Adding a lesson

1. Create `lesson-NNN.html` (copy an existing lesson; styles and behaviour are shared in `lesson.css` / `lesson.js`). Put Ukrainian text in `<td class="uk">` cells and transliterations in `class="tr"` cells.
   For the practice game, list question/answer groups in the page's `PAIRS` constant: every question in a group is answered by every answer in that group. The texts must match the `td.uk` cells exactly (that is how their audio is found).
   For the translation step, give each phrase an entry in `MEANINGS`: the correct English first, then at least three traps.
2. Add a link to it in `index.html` and in the list above.
3. Generate the audio with [ElevenLabs](https://elevenlabs.io):

   ```bash
   ./audio.sh            # all lessons; or ./audio.sh lesson-NNN.html
   ```

   This writes `audio/<hash>.mp3` for each Cyrillic cell and links it in the page. Existing clips are reused; delete a file in `audio/` to regenerate it.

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
