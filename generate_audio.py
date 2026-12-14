#!/usr/bin/env python3
"""Generate ElevenLabs audio for every Cyrillic element (.uk) in the lesson pages.

Usage (normally via ./audio.sh, which provides the variables from secrets.enc.env):
    ELEVENLABS_API_KEY=... ELEVENLABS_VOICE_ID=... python3 generate_audio.py [lesson-001.html ...]

With no arguments, processes every lesson-*.html.

Writes audio/<hash>.mp3 and adds data-audio="..." to each element. Existing files are skipped,
so re-running after editing a page only generates the new/changed phrases.
"""
import glob
import hashlib
import html
import json
import os
import re
import sys
import urllib.request

KEY = os.environ["ELEVENLABS_API_KEY"]
VOICE = os.environ.get("ELEVENLABS_VOICE_ID", "21m00Tcm4TlvDq8EWyhJ")  # ponytail: premade default; native Ukrainian voice sounds better
MODEL = "eleven_multilingual_v2"
# td.uk table cells, plus inline <b class="uk"> / <span class="uk"> (e.g. phrases in a notes column; no nested same tag)
CELL = re.compile(r'<(td|b|span) class="uk"(?: data-audio="[^"]*")?>(.*?)</\1>', re.S)


def speakable(inner):
    inner = re.sub(r'<span class="tr">.*?</span>', "", inner, flags=re.S)
    text = html.unescape(re.sub(r"<[^>]+>", "", inner)).strip()
    return text.replace(" / ", ", ")


def tts(text, path):
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}",
        data=json.dumps({"text": text, "model_id": MODEL}).encode(),
        headers={"xi-api-key": KEY, "Content-Type": "application/json", "Accept": "audio/mpeg"},
    )
    with urllib.request.urlopen(req) as r, open(path, "wb") as f:
        f.write(r.read())


def process(page):
    os.makedirs("audio", exist_ok=True)

    def repl(m):
        tag, inner = m.group(1), m.group(2)
        text = speakable(inner)
        if not re.search(r"[а-яіїєґ]", text, re.I):  # e.g. the apostrophe cell: nothing to say
            return m.group(0)
        path = f"audio/{hashlib.sha1(text.encode()).hexdigest()[:12]}.mp3"
        if not os.path.exists(path):
            print(f"  {text} -> {path}")
            tts(text, path)
        return f'<{tag} class="uk" data-audio="{path}">{inner}</{tag}>'

    with open(page, encoding="utf-8") as f:
        s = f.read()
    s = CELL.sub(repl, s)
    with open(page, "w", encoding="utf-8") as f:
        f.write(s)


if __name__ == "__main__":
    for page in sys.argv[1:] or sorted(glob.glob("lesson-*.html")):
        print(page)
        process(page)
