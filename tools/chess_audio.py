"""Synthesize 深海棋盤 (80 pages) with the existing Taiwan voice profiles.

Reads AZURE_SPEECH_KEY from the environment (GitHub Actions secret).
Run: python3 tools/chess_audio.py [--validate | --check]
After audio exists, run tools/chess_cues.py to measure sentence timings.
"""
import hashlib
import json
import os
from pathlib import Path
import sys
import time
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError
from xml.etree import ElementTree

sys.path.insert(0, str(Path(__file__).resolve().parent))
try:
    from pronunciation_rules import annotate
except Exception:  # keep the tool usable even if the helper changes
    from xml.sax.saxutils import escape

    def annotate(text):
        return escape(text)

book = Path(__file__).resolve().parents[1] / "books/chess"
data = json.loads((book / "story.js").read_text(encoding="utf8").strip().removeprefix("window.CHESS = ").rstrip(";"))
roles = {
    "n": ("zh-TW-HsiaoChenNeural", "-9%", "+0%"),    # narrator
    "kui": ("zh-TW-HsiaoYuNeural", "-7%", "+9%"),    # 小葵, girl
    "gui": ("zh-TW-HsiaoChenNeural", "-18%", "-9%"),  # 阿龜, slow elder (island gran profile)
}
out = book / "audio"
manifest = out / "manifest.js"
prefix = "window.CHESS_AUDIO = "
saved = json.loads(manifest.read_text().strip().removeprefix(prefix).rstrip(";")) if manifest.is_file() else {}
assert len(data["pages"]) == 80
COVER_LINES = [("n", data["title"] + "。" + data["subtitle"] + "。"), ("n", "颱風過後，基隆港漂來一塊石棋盤，上面刻著「贏我一局，燈塔就亮」。小葵要在三個夜晚裡，跟守塔的海龜阿龜下棋。"), ("n", "8 章 80 頁，多角色配音。")]


def plan():
    cover = {"title": "", "lines": COVER_LINES}
    for i, page in enumerate([cover] + data["pages"]):
        lines = ([("n", page["title"] + "。")] if page["title"] else []) + page["lines"]
        parts = []
        for role, text in lines:
            voice, rate, pitch = roles[role]
            text = text.replace("「", "").replace("」", "")
            spoken = annotate(text).replace("118", '<sub alias="一一八">118</sub>')
            parts.append(
                f'<voice name="{voice}"><prosody rate="{rate}" pitch="{pitch}">{spoken}</prosody>'
                '<break time="280ms"/></voice>'
            )
        xml = (
            '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="zh-TW">'
            + "".join(parts)
            + "</speak>"
        )
        ElementTree.fromstring(xml)
        body = xml.encode("utf8")
        yield str(i), body, hashlib.sha256(body).hexdigest()


def valid(audio):
    return len(audio) > 1024 and (audio.startswith(b"ID3") or audio[0] == 255 and audio[1] & 224 == 224)


def render(body):
    req = Request(
        "https://eastasia.tts.speech.microsoft.com/cognitiveservices/v1",
        data=body,
        headers={
            "Ocp-Apim-Subscription-Key": os.environ["AZURE_SPEECH_KEY"].strip(),
            "Content-Type": "application/ssml+xml",
            "User-Agent": "StoryLibrary-Chess",
            "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
        },
    )
    for retry in range(4):
        try:
            with urlopen(req, timeout=70) as response:
                audio = response.read()
            if not valid(audio):
                raise ValueError("Invalid audio")
            return audio
        except (HTTPError, URLError, TimeoutError) as ex:
            if getattr(ex, "code", 0) not in (0, 429, 500, 502, 503, 504) or retry == 3:
                raise
            time.sleep(15 * (retry + 1))


if __name__ == "__main__":
    tracks = list(plan())
    print("Planned", len(tracks), "tracks for", len(roles), "roles", flush=True)
    assert len(tracks) == 81
    if "--validate" in sys.argv:
        sys.exit(0)
    out.mkdir(exist_ok=True)
    mapping = {}
    for number, body, digest in tracks:
        target = out / f"{int(number):03}.mp3"
        mapping[number] = digest
        if saved.get(number) == digest and target.exists() and valid(target.read_bytes()):
            continue
        if "--check" in sys.argv:
            sys.exit("Missing or outdated track " + number)
        target.write_bytes(render(body))
        saved[number] = digest
        manifest.write_text(prefix + json.dumps(saved, indent=2) + ";\n")
        print("Narrated page", number, target.stat().st_size, flush=True)
        time.sleep(1.5)
    if "--check" not in sys.argv:
        manifest.write_text(prefix + json.dumps(mapping, indent=2) + ";\n")
    print(len(tracks), "MP3s verified")
