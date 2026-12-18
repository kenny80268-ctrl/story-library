"""Synthesize Star Crew season one using the existing Taiwan voice profiles."""
import hashlib
import json
import os
from pathlib import Path
import sys
import time
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError
from xml.sax.saxutils import escape
from pronunciation_rules import annotate
from xml.etree import ElementTree

book = Path(__file__).resolve().parents[1] / "books/starcrew"
data = json.loads((book / "story.js").read_text(encoding="utf8").strip().removeprefix("window.STARCREW = ").rstrip(";"))
roles = {
    "n": ("zh-TW-HsiaoChenNeural", "-10%", "+0%"),
    "bot": ("zh-TW-YunJheNeural", "-6%", "+20%"),
    "kid": ("zh-TW-HsiaoYuNeural", "-10%", "-8%"),
    "gran": ("zh-TW-HsiaoChenNeural", "-18%", "-9%")
}
out = book / "audio"
manifest = out / "manifest.js"
prefix = "window.STARCREW_AUDIO = "
saved = json.loads(manifest.read_text().strip().removeprefix(prefix).rstrip(";")) if manifest.is_file() else {}
assert len(data["pages"]) == 80

def plan():
    for i, page in enumerate(data["pages"],1):
        lines = [("n", page["title"] + "。")] + page["lines"]
        if "task" in page:
            lines.append(("n", "維修任務。" + page["task"]["prompt"]))
        parts = []
        for role, text in lines:
            voice, rate, pitch = roles[role]
            text = text.replace("「", "").replace("」", "")
            parts.append(f'<voice name="{voice}"><prosody rate="{rate}" pitch="{pitch}">{annotate(text)}</prosody><break time="280ms"/></voice>')
        xml = '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="zh-TW">' + ''.join(parts) + '</speak>'
        ElementTree.fromstring(xml)
        body = xml.encode("utf8")
        yield str(i), body, hashlib.sha256(body).hexdigest()

def valid(audio):
    return len(audio) > 1024 and (audio.startswith(b"ID3") or audio[0] == 255 and audio[1] & 224 == 224)

def render(body):
    req = Request("https://eastasia.tts.speech.microsoft.com/cognitiveservices/v1",
                  data=body, headers={"Ocp-Apim-Subscription-Key":os.environ["AZURE_SPEECH_KEY"].strip(),
                    "Content-Type":"application/ssml+xml","User-Agent":"StoryLibrary-StarCrew",
                    "X-Microsoft-OutputFormat":"audio-24khz-48kbitrate-mono-mp3"})
    for retry in range(4):
        try:
            with urlopen(req, timeout=70) as response:
                audio = response.read()
            if not valid(audio):
                raise ValueError("Invalid audio")
            return audio
        except (HTTPError, URLError, TimeoutError) as ex:
            if getattr(ex,"code",0) not in (0,429,500,502,503,504) or retry==3:
                raise
            time.sleep(15*(retry+1))

if __name__ == "__main__":
    tracks = list(plan())
    print("Planned",len(tracks),"tracks for",len(roles),"roles",flush=True)
    if "--validate" in sys.argv:
        sys.exit(0)
    out.mkdir(exist_ok=True)
    mapping = {}
    for number, body, digest in tracks:
        target=out / f"{int(number):03}.mp3"
        mapping[number]=digest
        if saved.get(number)==digest and target.exists() and valid(target.read_bytes()):
            continue
        if "--check" in sys.argv:
            sys.exit("Missing or outdated track "+number)
        if int(number) <= 10:
            sys.exit("Pilot source or audio changed unexpectedly. Stop at "+number)
        target.write_bytes(render(body))
        saved[number]=digest
        manifest.write_text(prefix + json.dumps(saved,indent=2)+";\n")
        print("Narrated page",number,target.stat().st_size,flush=True)
        time.sleep(2)
    if "--check" not in sys.argv:
        manifest.write_text(prefix + json.dumps(mapping,indent=2)+";\n")
    print(len(tracks),"MP3s verified")
