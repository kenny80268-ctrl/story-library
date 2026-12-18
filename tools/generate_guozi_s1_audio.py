"""Generate the 80-page illustrated season using the existing Azure Speech secret."""
import hashlib,json,os,re,sys,time
from pathlib import Path
from urllib.request import Request,urlopen
from urllib.error import HTTPError,URLError
from xml.sax.saxutils import escape
from pronunciation_rules import annotate
from xml.etree import ElementTree as ET
root=Path(__file__).resolve().parents[1]
html=(root/"guozi_s1_full_color.html").read_text(encoding="utf-8")
def embedded(name):
    return json.loads(re.search(r'id="'+name+r'">(.*?)</script>',html,re.S).group(1))
book=embedded("bookdata")
roles=embedded("voiceroles")
pages=[p for c in book["chapters"] for p in c["pages"]]
assert [p["id"] for p in pages]==list(range(1,81))
assert len(book["chapters"])==8 and sum("interaction" in p for p in pages)==17
art=embedded("artdata")
assert all(k in art for k in [str(i) for i in range(1,81)]+["chapter"+str(i) for i in range(1,9)])
voices={
 "n":("zh-TW-HsiaoChenNeural","-12%","+0%"),
 "x":("zh-TW-HsiaoYuNeural","-10%","-8%"),
 "m":("zh-TW-HsiaoYuNeural","-7%","+22%"),
 "y":("zh-TW-HsiaoYuNeural","-12%","+7%"),
 "a":("zh-TW-HsiaoYuNeural","-8%","-3%"),
 "c":("zh-TW-YunJheNeural","-10%","+12%"),
 "t":("zh-TW-HsiaoChenNeural","-10%","-7%"),
 "d":("zh-TW-YunJheNeural","-15%","-8%"),
 "p":("zh-TW-HsiaoYuNeural","-12%","+16%"),
 "r":("zh-TW-YunJheNeural","-12%","-4%"),
}
prefix="window.GUOZI_AUDIO = "
out=root/"books/guozi-s1/audio"
manifest=out/"manifest.js"
prior=json.loads(manifest.read_text(encoding="utf-8").strip().removeprefix(prefix).rstrip(";")) if manifest.exists() else {}
def voice(text,role):
    v,rate,pitch=voices[role]
    return f'<voice name="{v}"><prosody rate="{rate}" pitch="{pitch}">{annotate(text)}</prosody><break time="300ms"/></voice>'
plan=[]
for p in pages:
    n=p["id"]
    rs=roles.get(str(n),[])
    quotes=sum(len(re.findall(r"「[^」]*」",t)) for t in p["paragraphs"])
    assert quotes==len(rs),(n,quotes,rs)
    ri=iter(rs)
    chunks=[voice(p["title"]+"。","n")]
    for para in p["paragraphs"]:
        for part in re.split(r"(「[^」]*」)",para):
            if not part.strip(): continue
            quoted=part.startswith("「") and part.endswith("」")
            role=next(ri) if quoted else "n"
            chunks.append(voice(part[1:-1] if quoted else part,role))
    if "interaction" in p:
        q=p["interaction"]
        chunks.append(voice("互動挑戰。"+q["prompt"]+"。","n"))
        for i,opt in enumerate(q["options"]):
            chunks.append(voice(f"選項{['一','二','三','四'][i]}，{opt}。","n"))
    assert len(chunks)<=50,(n,len(chunks))
    ssml='<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="zh-TW">'+''.join(chunks)+'</speak>'
    ET.fromstring(ssml)
    plan.append((n,ssml,hashlib.sha256(ssml.encode()).hexdigest()))
print(f"Validated {len(plan)} pages, {sum(len(s) for _,s,_ in plan)} SSML characters including markup",flush=True)
if "--validate" in sys.argv: sys.exit(0)
key=os.environ.get("AZURE_SPEECH_KEY","").strip()
if not key: sys.exit("AZURE_SPEECH_KEY is missing")
out.mkdir(parents=True,exist_ok=True)
tracks={}
def valid(path):
    if not path.exists() or path.stat().st_size<1024: return False
    with path.open("rb") as f: head=f.read(3)
    return head==b"ID3" or (head[0]==255 and head[1]&224==224)
for n,ssml,digest in plan:
    path=out/f"{n:03}.mp3"
    if prior.get(str(n))==digest and valid(path):
        print(f"Reused {n:03}",flush=True)
    else:
        req=Request("https://eastasia.tts.speech.microsoft.com/cognitiveservices/v1",data=ssml.encode(),method="POST",headers={"Ocp-Apim-Subscription-Key":key,"Content-Type":"application/ssml+xml","X-Microsoft-OutputFormat":"audio-24khz-48kbitrate-mono-mp3","User-Agent":"StoryLibrarySeason1"})
        for attempt in range(4):
            try:
                with urlopen(req,timeout=90) as response: audio=response.read()
                break
            except (HTTPError,URLError,TimeoutError) as err:
                code=getattr(err,"code",0)
                if code not in (0,429,500,502,503,504) or attempt==3: sys.exit(f"Azure failed on page {n}: {type(err).__name__} {code}")
                time.sleep(15*(attempt+1))
        temp=path.with_suffix(".tmp")
        temp.write_bytes(audio)
        assert valid(temp),f"Invalid MP3 {n}"
        temp.replace(path)
        print(f"Generated {n:03}: {len(audio)} bytes",flush=True)
        time.sleep(4)
    tracks[str(n)]=digest
assert len(tracks)==80 and all(valid(out/f"{n:03}.mp3") for n in range(1,81))
manifest.write_text(prefix+json.dumps(tracks,indent=2)+";\n",encoding="utf-8")
print("Validated 80 MP3 files.",flush=True)
