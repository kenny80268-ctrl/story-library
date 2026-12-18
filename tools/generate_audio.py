"""Build complete Taiwanese Mandarin story narration and a playback manifest."""
import hashlib, json, os, re, sys, time
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError
from xml.sax.saxutils import escape
from pronunciation_rules import annotate
ROOT = Path(__file__).resolve().parents[1]
key = os.environ.get("AZURE_SPEECH_KEY", "").strip()
if not key:
    sys.exit("AZURE_SPEECH_KEY is missing.")
raw = (ROOT / "catalog.js").read_text(encoding="utf-8").strip()
books = {b["id"]: b for b in json.loads(re.sub(r"^window\.BOOKS\s*=\s*", "", raw).rstrip(";"))}
roles_by_book = json.loads((ROOT / "tools/audio_roles.json").read_text(encoding="utf-8"))
manifest_path = ROOT / "audio-catalog.js"
prefix = "window.STORY_AUDIO = "
previous = {}
if manifest_path.exists():
    previous = json.loads(manifest_path.read_text(encoding="utf-8").strip().removeprefix(prefix).rstrip(";"))
voices = {
    "narrator": ("zh-TW-HsiaoChenNeural", "-12%", "+0%"),
    "boy": ("zh-TW-HsiaoYuNeural", "-15%", "-8%"),
    "cat": ("zh-TW-HsiaoYuNeural", "-7%", "+22%"),
    "girl": ("zh-TW-HsiaoYuNeural", "-12%", "+7%"),
    "shadow": ("zh-TW-HsiaoYuNeural", "-15%", "-17%"),
    "adult": ("zh-TW-YunJheNeural", "-12%", "+0%"),
    "elder": ("zh-TW-YunJheNeural", "-20%", "-15%"),
    "villain": ("zh-TW-YunJheNeural", "-15%", "-8%"),
    "teacher": ("zh-TW-HsiaoChenNeural", "-10%", "-7%"),
    "grandma": ("zh-TW-HsiaoChenNeural", "-19%", "-10%"),
    "announcement": ("zh-TW-YunJheNeural", "-12%", "-4%"),
}
chapter_pages = {4,12,20,28,36,44}
def make_ssml(book_id, page, paragraphs, roles):
    out = ['<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="zh-TW">']
    role_iter = iter(roles)
    for para in paragraphs:
        for part in re.split(r"(「[^」]*」)", para):
            if not part.strip():
                continue
            is_quote = part.startswith("「") and part.endswith("」")
            role = next(role_iter) if is_quote else "narrator"
            text = part[1:-1] if is_quote else part
            voice, rate, pitch = voices[role]
            if book_id == "magic" and role == "boy":
                rate = "-10%"
            spoken = f'<prosody rate="{rate}" pitch="{pitch}">{annotate(text)}</prosody>'
            out.append(f'<voice name="{voice}">{spoken}<break time="300ms"/></voice>')
    if next(role_iter, None) is not None:
        raise ValueError(f"Unmatched roles: {book_id}/{page}")
    return "".join(out) + "</speak>"
# Validate the entire mapping before sending any billable requests.
plan = []
for book_id, start, end in [("mist", 4, 51), ("magic", 2, 9)]:
    for page in range(start, end+1):
        data = books[book_id]["pages"][page-1]
        paragraphs = data["paragraphs"]
        roles = roles_by_book[book_id].get(str(page), [])
        count = sum(len(re.findall(r"「[^」]*」", p)) for p in paragraphs)
        if count != len(roles):
            sys.exit(f"Dialogue count mismatch: {book_id}/{page}: {count} != {len(roles)}")
        if book_id == "mist" and page in chapter_pages:
            lines = paragraphs[0].splitlines()
            paragraphs = [data["title"].replace("｜", "。")+"。", lines[2]]
        ssml = make_ssml(book_id, page, paragraphs, roles)
        digest = hashlib.sha256(ssml.encode("utf-8")).hexdigest()
        plan.append((book_id, page, ssml, digest))
tracks = {}
for book_id, page, ssml, digest in plan:
    track = f"{book_id}/{page}"
    path = ROOT / "books" / book_id / "audio" / f"{page:03}.mp3"
    # Retain the already approved V2.4 auditions on the first complete build.
    prior = previous.get(track, "")
    reuse = path.exists() and path.stat().st_size > 1024 and (prior == digest or (prior == "2.4" and track in {"mist/6","magic/3"}))
    if not reuse:
        req = Request("https://eastasia.tts.speech.microsoft.com/cognitiveservices/v1",
            data=ssml.encode("utf-8"), method="POST", headers={
                "Ocp-Apim-Subscription-Key": key,
                "Content-Type": "application/ssml+xml",
                "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
                "User-Agent": "StoryLibraryAudio"})
        for attempt in range(4):
            try:
                with urlopen(req, timeout=90) as response:
                    audio = response.read()
                break
            except (HTTPError, URLError, TimeoutError) as err:
                code = getattr(err, "code", 0)
                if code not in (0,429,500,502,503,504) or attempt == 3:
                    sys.exit(f"Azure Speech failed on {track}: {type(err).__name__} {code}")
                time.sleep(15 * (attempt+1))
        if len(audio) < 1024:
            sys.exit(f"Unexpectedly small response: {track}")
        path.parent.mkdir(parents=True, exist_ok=True)
        temp = path.with_suffix(".tmp")
        temp.write_bytes(audio)
        temp.replace(path)
        print(f"Generated {track}: {len(audio)} bytes", flush=True)
        time.sleep(4)
    else:
        print(f"Reused {track}", flush=True)
    tracks[track] = digest
manifest_path.write_text(prefix + json.dumps(tracks, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
print(f"Ready: {len(tracks)} story audio tracks.")
