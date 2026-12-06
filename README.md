# Ukrainian classes

Notes from my Ukrainian lessons: vocabulary in Cyrillic with transliteration, meanings, grammar tips, and click-to-hear audio.

**Read online:** https://funkyfunctor-chris.github.io/ukrainian-classes/

- Click any Cyrillic text to hear it pronounced.
- Use the "Show transliteration" checkbox to hide the Latin spelling and test your reading.

## Lessons

- [Lesson 1](lesson-001.html) — greetings, introductions, where you're from, age

## Adding a lesson

1. Create `lesson-NNN.html` (copy an existing lesson). Put Ukrainian text in `<td class="uk">` cells and transliterations in `class="tr"` cells.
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
