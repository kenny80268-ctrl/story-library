import sys, json, base64, re, hashlib
from pathlib import Path
root=Path(sys.argv[1])
source=Path(sys.argv[2]).read_text()
name=Path(sys.argv[3])
read=lambda path:(root/path).read_text()
doc=read('guozi_s1_full_color.html')
D='books/guozi-s1/'
def js(s,key):return json.loads(s.split('id="'+key+'">')[1].split('</script>')[0])
def pages(s):return [p for c in js(s,'bookdata')['chapters'] for p in c['pages']]
before,after=pages(source),pages(doc)
a0,a1=js(source,'artdata'),js(doc,'artdata')
changes={}
for n,(x,y) in enumerate(zip(before,after),1):
    item={}
    if a0[str(n)]!=a1[str(n)]:item['art']=a0[str(n)]
    if x!=y:
        def text(page):
            parts=[]
            if x['title']!=y['title']:parts.append('〈'+page['title']+'〉')
            for i,(a,b) in enumerate(zip(x['paragraphs'],y['paragraphs'])):
                if a!=b:parts.append(page['paragraphs'][i])
            if x['vocab']!=y['vocab']:
                v=page['vocab'][0]
                parts.append(v['word']+'　'+v['zhuyin']+'\n'+v['meaning'])
            return '\n\n'.join(parts)
        item['text']=[text(x),text(y)]
    if item:changes[n]=item
assert len(changes)==37
audio={}
for f in sorted((root/D/'audio').glob('*.mp3')):
    key=f.stem if f.stem.startswith('open-') else str(int(f.stem))
    audio[key]='data:audio/mpeg;base64,'+base64.b64encode(f.read_bytes()).decode()
assert len(audio)==89
doc=re.sub(r'<link rel="stylesheet"[^>]*>|<script defer src="[^"]+"></script>','',doc)
doc=doc.replace('href="index.html#home"','href="#reader"').replace('<title>國字咒術師','<title>圖文校樣 02｜國字咒術師')
styles='\n'.join(read(f+'.css') for f in ['style','guozi-reader','reader-v2','contents']).replace("url('books/mist/001.webp')","none")
doc=doc.replace('</head>','<style>'+styles+'</style></head>')
doc=doc.split('</body>')[0]
doc+='<script type="application/json" id="proofOriginals">'+json.dumps(changes,ensure_ascii=False,separators=(',',':'))+'</script>\n'
doc+='<script>window.proofTracks='+json.dumps(audio,separators=(',',':'))+';</script>\n'
for f in [D+'audio/manifest.js','guozi-reader.js','contents.js','reader-v2.js',D+'cues.js',D+'scenes.js',D+'motion.js']:
    ss=read(f)
    if f=='guozi-reader.js':
        ss=ss.split('// Also support the original self-contained art archive')[0]
        ss=re.sub(r"  audio.src = 'books/guozi-s1/audio/'.*", '  audio.src = window.proofTracks[trackKey()];',ss)
        ss=ss.replace('location.href = home;', 'window.openProof();').replace('完成・回書架','回修訂對照')
        assert 'window.proofTracks[trackKey()]' in ss
    for key in ['guozi-s1-preview-v1','story-guozi-mode','story-reading-v2']:
        ss=ss.replace(key,'check02-'+key)
    assert '</script' not in ss
    doc+='<script>\n'+ss+'\n</script>\n'
doc+=Path(__file__).with_name('proof.html').read_text()+'\n</body></html>\n'
assert doc.count('data:audio/mpeg;base64,')==89 and '<script src=' not in doc
name.write_text(doc)
print('Independent reader with original and revised artwork',name.stat().st_size,hashlib.sha256(name.read_bytes()).hexdigest())
