"""Generate a small Azure Speech audition from the existing story catalog."""
import json, os, re, sys, time
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from xml.sax.saxutils import escape
ROOT = Path(__file__).resolve().parents[1]
key = os.environ.get("AZURE_SPEECH_KEY", "").strip()
if not key:
    sys.exit("AZURE_SPEECH_KEY is missing. Set the repository Actions secret.")
raw = (ROOT / "catalog.js").read_text(encoding="utf-8").strip()
books = {b["id"]: b for b in json.loads(re.sub(r"^window\.BOOKS\s*=\s*", "", raw).rstrip(";"))}
# Human-assigned dialogue roles, in their original order on each audition page.
samples = {("mist", 6): ["cat", "boy", "narrator", "boy"],
           ("magic", 3): ["cat", "boy"]}
voices = {
    "narrator": ("zh-TW-HsiaoChenNeural", "-12%", "+0%"),
    "boy": ("zh-TW-HsiaoYuNeural", "-15%", "-8%"),
    "cat": ("zh-TW-HsiaoYuNeural", "-7%", "+22%"),
}
def make_ssml(paragraphs, roles):
    out = ['<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="zh-TW">']
    role_iter = iter(roles)
    for para in paragraphs:
        for part in re.split(r"(「[^」]*」)", para):
            if not part.strip():
                continue
            is_quote = part.startswith("「") and part.endswith("」")
            role = next(role_iter) if is_quote else "narrator"
            text = part[1:-1] if is_quote else part
            voice, rate, pitch = voices[role]
            spoken = f'<prosody rate="{rate}" pitch="{pitch}">{escape(text)}</prosody>'
            out.append(f'<voice name="{voice}">{spoken}<break time="300ms"/></voice>')
    if next(role_iter, None) is not None:
        raise ValueError("Dialogue role map does not match the source.")
    return "".join(out) + "</speak>"
for (book_id, page), roles in samples.items():
    p = ROOT / "books" / book_id / "audio" / f"{page:03}.mp3"
    # Manual auditions intentionally regenerate the two tracks after voice tuning.
    # Xiao-Yu reads a little faster than A-Luo; other voices stay unchanged.
    voices["boy"] = ("zh-TW-HsiaoYuNeural", "-10%" if book_id == "magic" else "-15%", "-8%")
    ssml = make_ssml(books[book_id]["pages"][page-1]["paragraphs"], roles)
    req = Request("https://eastasia.tts.speech.microsoft.com/cognitiveservices/v1",
        data=ssml.encode("utf-8"), method="POST", headers={
            "Ocp-Apim-Subscription-Key": key,
            "Content-Type": "application/ssml+xml",
            "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
            "User-Agent": "StoryLibraryAudio"})
    for attempt in range(3):
        try:
            with urlopen(req, timeout=90) as response:
                audio = response.read()
            break
        except HTTPError as err:
            if err.code in (429, 500, 502, 503, 504) and attempt < 2:
                time.sleep(15 * (attempt+1))
                continue
            sys.exit(f"Azure Speech request failed: HTTP {err.code}. Check resource region, secret, quota and voice availability.")
    if len(audio) < 1024:
        sys.exit("Azure returned an unexpectedly small audio response.")
    p.parent.mkdir(parents=True, exist_ok=True)
    temp = p.with_suffix(".tmp")
    temp.write_bytes(audio)
    temp.replace(p)
    print(f"Generated {book_id}/{page}: {len(audio)} bytes")
    time.sleep(4)
