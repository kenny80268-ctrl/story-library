"""Self-contained, read-only Foggy Town proof. Only this book and its actual reader are included."""
from pathlib import Path as P
import sys,re,json,base64,hashlib,subprocess
HEAD='1842b9e7f6a81d1cf3e77f4148728a77dc50abb3'
mode=P(__file__).resolve().parent.name=='.proof'
aux=P('.proof' if mode else 'qa')
def get(name,old=False):
 if mode:return subprocess.check_output(['git','show',HEAD+':'+name]) if old else P(name).read_bytes()
 return P('work' if not old and P('work',name).is_file() else 'src',name).read_bytes()
def text(name):return get(name).decode()
def js(s):return json.dumps(s,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
def embed(name,old=False):return base64.b64encode(get('books/mist/'+name,old)).decode()
def load(name):return json.loads(text(name).split('=',1)[1].strip().rstrip(';'))
def remove(x,a,b):return x[:x.index(a)]+x[x.index(b,x.index(a)):]
def replace(x,a,b):
 assert x.count(a)==1,a
 return x.replace(a,b)
notes=json.loads((aux/'guide.json').read_text())
pack={f'{n:03}.webp':embed(f'{n:03}.webp') for n in range(1,55)}
for f in ['cover.webp','book.pdf']+[f'bonus/scene-{n}.webp' for n in range(1,5)]+[f'audio/{k}.mp3' for k in [f'{n:03}'for n in range(1,55)]+['053-original']+[f'bonus-{i}'for i in range(1,5)]+[f'reply-{i}'for i in range(1,4)]]:
 pack[f]=embed(f)
for k,entry in notes:
 if entry.get('before'):
  f='bonus/scene-4.webp' if k=='B4' else f'{int(k):03}.webp'
  pack['old/'+f]=embed(f,True)
 if entry.get('clips'):
  f='audio/bonus-1.mp3' if k=='B1' else f'audio/{int(k):03}.mp3'
  pack['old/'+f]=embed(f,True)
assert len(pack)==147,len(pack)
preamble="""<!doctype html>
<html lang="zh-Hant-TW"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#102237"><meta name="referrer" content="no-referrer"><title>霧鎮怪奇事件簿｜校樣 08・圖文與朗讀對照</title>
<style>"""
for style in ['style.css','books/mist/cases.css','reader-v2.css','contents.css','books/zero/motion.css','books/mist/motion.css']:
 preamble+=text(style).replace("url('books/mist/001.webp')","none")+'\n'
preamble+="""#foot{display:none} #library[hidden]{display:none!important} </style></head>
<body><div id="library" hidden><button id="theme" hidden></button></div>"""
h=text('index.html')
preamble+=h[h.index('<main id="reader"'):h.index('<footer id="foot">')]
preamble+='<noscript>請下載檔案後用瀏覽器開啟，並允許執行 JavaScript。</noscript>\n'
bootstrap="""const proofShelf=new Map(),proofStorage={setItem:(k,v)=>proofShelf.set(k,String(v)),getItem:k=>proofShelf.get(k)??null,removeItem:k=>proofShelf.delete(k)};
proofStorage.setItem('story-library-v1',JSON.stringify({mist:{page:49,investigation:{clues:[5,6,7,13,15,17,21,22,24,30,32,33,37,38,41,45,48,49],through:54,letter:null}}}));
const proofFiles={},proofFile=k=>{
 if(!proofFiles[k]){
   const v=proofEncoded[k];if(!v)throw Error('Missing proof file '+k);
   const a=atob(v),buf=new Uint8Array(a.length);
   for(let i=0;i<a.length;i++)buf[i]=a.charCodeAt(i);
   proofFiles[k]=URL.createObjectURL(new Blob([buf],{type:k.endsWith('.mp3')?'audio/mpeg':k.endsWith('.pdf')?'application/pdf':'image/webp'}))
 }
 return proofFiles[k]
};
"""
books=[v for v in load('catalog.js') if v['id']=='mist'];assert len(books)==1
bootstrap+='window.BOOKS='+js(books)+';\nwindow.STORY_AUDIO='+js({k:v for k,v in load('audio-catalog.js').items() if k.startswith('mist/')})+';\n'
bootstrap+='window.proofNotes='+js(notes)+';\n'
app=text('app.js')
app=remove(app,'// publishedAt','function readProgress')
app=remove(app,'function quizKeys','function openBook')
app=remove(app,'function path(b,p){','function pos(b)').replace('function pos(b)',"function path(b,p){return proofFile(p===1?'cover.webp':String(p).padStart(3,'0')+'.webp')}\nfunction pos(b)")
app=remove(app,"$('pdf').href=", "setPage(p)}").replace('setPage(p)}',"""$('pdf').href=proofFile('book.pdf');setPage(p)}""",1)
app=re.sub(r"history\.replaceState\(null,'',.*?\);","",app)
app=replace(app,"function home(){shelf()}","function home(){window.reviewHome()}")
app=replace(app,"完成・回書架","完成・對照")
app=replace(app,"return 'books/'+book.id+'/audio/'+file+'.mp3?v='+encodeURIComponent(trackFor())","return proofFile('audio/'+file+'.mp3')")
app=app[:app.index('function route()')]+"openBook(books[0],49);\n"
q=app.split('const QUIZZES=')[1].splitlines()[0]
app=replace(app,q,js({'mist/53':json.loads(q.rstrip(';'))['mist/53']})+';')
cases=text('books/mist/cases.js')
cases=replace(cases,"player.src='books/mist/audio/'+track.key+'.mp3?v='+track.data.sha.slice(0,16);","player.src=proofFile('audio/'+track.key+'.mp3');")
cases=replace(cases,"image.src='books/mist/bonus/scene-'+(n+1)+'.webp';","image.src=proofFile('bonus/scene-'+(n+1)+'.webp');")
cases=replace(cases,"function bonus(){","function bonus(index=0){")
cases=replace(cases,' showPage(0)\n}'," showPage(index===3?3:0)\n}\nwindow.proofBonus=bonus;")
reader=replace(text('reader-v2.js'),"if(n===2)img.src='books/mist/001.webp';","if(n===2)img.src=proofFile('001.webp');")
scripts=[bootstrap,app,text('books/mist/bonus-audio.js'),cases,text('contents.js'),reader,text('books/mist/cues.js'),text('books/mist/scenes.js'),text('books/mist/motion.js')]
pieces=[preamble,'<script>const proofEncoded='+js(pack)+';</script>']
for script in scripts:
 assert '</script' not in script
 pieces.append('<script>\n'+script.replace('localStorage','proofStorage')+'\n</script>')
pieces.extend([(aux/'preview.html').read_text(),'</body></html>'])
html='\n'.join(pieces)
assert not re.search(r'(?:<script[^>]*src=|<img[^>]*src=|<link\b|<iframe|localStorage|sessionStorage|fetch\()',html)
out=P('Mist_Review_08.html') if mode else P('../Mist_Review_08.html')
out.write_text(html)
print('Proof',len(pack),out.stat().st_size,hashlib.sha256(out.read_bytes()).hexdigest())

