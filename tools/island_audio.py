"""Synthesize Island 100 including its three alternate final tracks using the existing Taiwan voice profiles."""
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

book = Path(__file__).resolve().parents[1] / "books/island"
data = json.loads((book / "story.js").read_text(encoding="utf8").strip().removeprefix("window.ISLAND = ").rstrip(";"))
roles = {
    "n": ("zh-TW-HsiaoChenNeural", "-9%", "+0%"),
    "mi": ("zh-TW-HsiaoYuNeural", "-7%", "+9%"),
    "bird": ("zh-TW-HsiaoChenNeural", "+5%", "+24%"),
    "kid": ("zh-TW-YunJheNeural", "-8%", "+11%"),
    "gran": ("zh-TW-HsiaoChenNeural", "-18%", "-9%")
}
out = book / "audio"
manifest = out / "manifest.js"
prefix = "window.ISLAND_AUDIO = "
saved = json.loads(manifest.read_text().strip().removeprefix(prefix).rstrip(";")) if manifest.is_file() else {}
assert len(data["pages"]) == 80

def plan():
    for i, page in enumerate(data["pages"] + data["alternates"],1):
        lines = [("n", page["title"] + "。")] + page["lines"]
        if "task" in page:
            lines.append(("n", page["task"]["title"] + "。" + page["task"]["prompt"]))
        parts = []
        for role, text in lines:
            voice, rate, pitch = roles[role]
            text = text.replace("「", "").replace("」", "")
            spoken = annotate(text)
            if i == 42 and role == "gran" and text == "句、一、後。最、這、完、聽、請。":
                # Let readers hear each reversed character, especially 一 and 後.
                spoken = '<break time="350ms"/>'.join(
                    '<phoneme alphabet="sapi" ph="ㄧ">一</phoneme>' if ch == '一' else ch
                    for ch in '句一後最這完聽請') + '。'
            parts.append(f'<voice name="{voice}"><prosody rate="{rate}" pitch="{pitch}">{spoken}</prosody><break time="280ms"/></voice>')
        xml = '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="zh-TW">' + ''.join(parts) + '</speak>'
        ElementTree.fromstring(xml)
        body = xml.encode("utf8")
        yield str(i), body, hashlib.sha256(body).hexdigest()

def valid(audio):
    return len(audio) > 1024 and (audio.startswith(b"ID3") or audio[0] == 255 and audio[1] & 224 == 224)

def render(body):
    req = Request("https://eastasia.tts.speech.microsoft.com/cognitiveservices/v1",
                  data=body, headers={"Ocp-Apim-Subscription-Key":os.environ["AZURE_SPEECH_KEY"].strip(),
                    "Content-Type":"application/ssml+xml","User-Agent":"StoryLibrary-Island",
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
    import re, unicodedata
    assert len(tracks) == 82
    plain = ''.join(re.sub(r'</?(?:voice|speak)\b[^>]*>', '', b.decode()) for _,b,_ in tracks)
    print('Estimated billable characters',len(plain)+sum('CJK UNIFIED IDEOGRAPH' in unicodedata.name(c,'') for c in plain))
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
        target.write_bytes(render(body))
        saved[number]=digest
        manifest.write_text(prefix + json.dumps(saved,indent=2)+";\n")
        print("Narrated page",number,target.stat().st_size,flush=True)
        time.sleep(1.5)
    if "--check" not in sys.argv:
        manifest.write_text(prefix + json.dumps(mapping,indent=2)+";\n")
    print(len(tracks),"MP3s verified")
