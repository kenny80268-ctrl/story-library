"""Synthesize Dinosaur Island including every branch and ending using the existing Taiwan voice profiles."""
import hashlib
import json
import os
from pathlib import Path
import sys
import time
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError
from xml.sax.saxutils import escape
from pronunciation_rules import annotate as _annotate

def annotate(text):
    line = _annotate(text)
    for word, idx, phone in (
        ("去還一隻恐龍", 1, "ㄏㄨㄢˊ"), ("去還恐龍", 1, "ㄏㄨㄢˊ"),
        ("放映機轉了起來", 3, "ㄓㄨㄢˋ"), ("喀啦", 0, "ㄎㄚ"),
        ("還亮著", 0, "ㄏㄞˊ"), ("一頭鑽進", 2, "ㄗㄨㄢ"),
        ("一隻隻舉", 1, "ㄓ"), ("逾時", 0, "ㄩˊ")):
        wrapped = f'<phoneme alphabet="sapi" ph="{phone}">{word[idx]}</phoneme>'
        line = line.replace(word, word[:idx] + wrapped + word[idx+1:])
    return line

from xml.etree import ElementTree

book = Path(__file__).resolve().parents[1] / "books/dino"
data = json.loads((book / "story.js").read_text(encoding="utf8").strip().removeprefix("window.DINO = ").rstrip(";"))
roles = {
    "n": ("zh-TW-HsiaoChenNeural", "-9%", "+0%"),
    "dad": ("zh-TW-YunJheNeural", "-10%", "-7%"),
    "young": ("zh-TW-HsiaoYuNeural", "-5%", "+9%"),
    "bird": ("zh-TW-HsiaoChenNeural", "+5%", "+24%"),
    "kid": ("zh-TW-YunJheNeural", "-8%", "+11%"),
    "gran": ("zh-TW-HsiaoChenNeural", "-18%", "-9%")
}
out = book / "audio"
manifest = out / "manifest.js"
prefix = "window.DINO_AUDIO = "
saved = json.loads(manifest.read_text().strip().removeprefix(prefix).rstrip(";")) if manifest.is_file() else {}
assert len(data["pages"]) == 64

def plan():
    for i, page in enumerate(data["pages"] + data["alternates"],1):
        lines = [("n", page["title"] + "。")] + page["lines"]
        if "task" in page:
            lines.append(("n", page["task"]["title"] + "。" + page["task"]["prompt"]))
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
                    "Content-Type":"application/ssml+xml","User-Agent":"StoryLibrary-Dino",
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
    assert len(tracks) == 64
    plain = ''.join(re.sub(r'</?(?:voice|speak)\b[^>]*>', '', b.decode()) for _,b,_ in tracks)
    estimated = (len(plain)+sum('CJK UNIFIED IDEOGRAPH' in unicodedata.name(c,'') for c in plain))
    print("Estimated billable characters",estimated,flush=True)
    if estimated>40000: sys.exit("Budget exceeded")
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
