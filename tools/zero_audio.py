"""Synthesize Platform Zero and its three epilogues using the existing Taiwan voice profiles."""
import hashlib
import json
import os
from pathlib import Path
import sys
import time
from urllib.request import Request, urlopen
from xml.sax.saxutils import escape
from pronunciation_rules import annotate
from xml.etree import ElementTree

book = Path(__file__).resolve().parents[1] / "books/zero"
data = json.loads((book / "story.js").read_text(encoding="utf8").strip().removeprefix("window.ZERO = ").rstrip(";"))
roles = {
    "n": ("zh-TW-HsiaoChenNeural", ""),
    "b": ("zh-TW-YunJheNeural", 'rate="-5%" pitch="+12%"'),
    "g": ("zh-TW-HsiaoYuNeural", 'rate="-6%" pitch="+7%"'),
    "v": ("zh-TW-HsiaoChenNeural", 'rate="-14%" pitch="-9%"'),
    "h": ("zh-TW-YunJheNeural", 'rate="-15%" pitch="-9%"'),
    "s": ("zh-TW-HsiaoYuNeural", 'rate="-9%" pitch="-6%"')
}
out = book / "audio"
manifest = out / "manifest.js"
prefix = "window.ZERO_AUDIO = "
saved = json.loads(manifest.read_text().strip().removeprefix(prefix).rstrip(";")) if manifest.is_file() else {}
assert len(data["pages"]) == 100

def plan():
    for i, page in enumerate(data["pages"] + data["alternates"],1):
        lines = [("n", page["title"] + "。")] + page["lines"]
        chunks = []
        for role, line in lines:
            if chunks and role == chunks[-1][0]:
                chunks[-1][1] += line
            else:
                chunks.append([role, line])
        parts = []
        for role, text in chunks:
            voice, params = roles[role]
            if i == 68:  # normalized nested quotation, same reading as the original
                text = text.replace("『去接你啦』","去接你啦")
            text = annotate(text.replace("「","").replace("」",""))
            if params:
                text = f'<prosody {params}>{text}</prosody>'
            parts.append(f'<voice name="{voice}">{text}</voice>')
        xml = '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="zh-TW">' + ''.join(parts) + '</speak>'
        ElementTree.fromstring(xml)
        body = xml.encode("utf8")
        yield str(i), body, hashlib.sha256(body).hexdigest()

def valid(audio):
    return len(audio) > 1024 and (audio.startswith(b"ID3") or audio[0] == 255 and audio[1] & 224 == 224)

def render(body):
    req = Request("https://eastasia.tts.speech.microsoft.com/cognitiveservices/v1",
                  data=body, headers={"Ocp-Apim-Subscription-Key":os.environ["AZURE_SPEECH_KEY"].strip(),
                    "Content-Type":"application/ssml+xml","User-Agent":"StoryLibrary-Zero",
                    "X-Microsoft-OutputFormat":"audio-24khz-48kbitrate-mono-mp3"})
    # No automatic retries on a billable request.
    with urlopen(req, timeout=85) as response:
        audio = response.read()
    if not valid(audio):
        raise ValueError("Invalid audio")
    return audio

if __name__ == "__main__":
    tracks = list(plan())
    print("Planned",len(tracks),"tracks for",len(roles),"roles",flush=True)
    import re, unicodedata
    assert len(tracks) == 102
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
