from pathlib import Path
import json,base64,re,hashlib
root=Path('..')
old=Path('src')
d='books/guozi-s2/'
out=Path('Guozi_S2_Review_03.html')
def j(data):return json.dumps(data,separators=(',',':'),ensure_ascii=False)
def page_data(p):return json.loads((p/d/'book.js').read_text().split('=',1)[1].strip().rstrip(';'))['pages']
def embedded(p,fmt):return 'data:'+fmt+';base64,'+base64.b64encode(p.read_bytes()).decode()
before=page_data(old)
after=page_data(root)
notes=json.load(open('notes.json'))
pics={0:embedded(root/'books/previews/guozi-s2.webp','image/webp')}
diff={}
for n,(a,b) in enumerate(zip(before,after),1):
 f=d+f'art-v2/{n:03}.webp';pics[n]=embedded(root/f,'image/webp')
 data={}
 if (root/f).read_bytes()!=(old/f).read_bytes():data['art']=embedded(old/f,'image/webp')
 if a!=b:
  def excerpts(page):
   parts=[]
   if a['title']!=b['title']:parts.append('〈'+page['title']+'〉')
   parts.extend(page['p'][i]for i,(x,y)in enumerate(zip(a['p'],b['p'])) if x!=y)
   return '\n\n'.join(parts)
  data['text']=[excerpts(a),excerpts(b)]
 if data:diff[str(n)]=data
assert len(diff)==24 and notes.keys()==diff.keys()
tracks={f.stem:embedded(f,'audio/mpeg') for f in sorted((root/d/'audio').glob('*.mp3'))}
assert len(tracks)==169
s=(root/'guozi-s2.html').read_text()
s=re.sub(r'<link [^>]*>|<script defer[^>]*></script>','',s)
s=s.replace('href="index.html#home"','href="#reader"').replace('aria-label="回到書架"','aria-label="回到修訂對照"').replace('<title>國字咒術師','<title>圖文校樣 03｜國字咒術師')
styles='\n'.join((root/(f+'.css')).read_text() for f in ['style','guozi-reader','reader-v2','contents',d+'sky']).replace("url('books/mist/001.webp')",'none')
s=s.replace('</head>','<style>'+styles+'</style></head>').split('</body>')[0]
s+='<script type="application/json" id="proofOriginals">'+j(diff)+'</script>\n'
s+='<script>window.proofTracks='+j(tracks)+';window.proofArt='+j(pics)+';</script>\n'
for f in [d+'book.js',d+'audio/manifest.js','contents.js',d+'scenes.js',d+'sky.js','reader-v2.js']:
 script=(root/f).read_text()
 if f==d+'sky.js':
  script=script.replace("if(img.getAttribute('src')!==src)","src=window.proofArt[no]; if(img.getAttribute('src')!==src)")
  script=re.sub("const path=k=>[^\n]+;",'const path=k=>window.proofTracks[k];',script)
  script=script.replace("location.href='index.html#home'","window.openProof()").replace("完成・回書架","回修訂對照")
  script=script.replace('window.storyIndex={','window.proofSpeak=i=>speak(i);window.storyIndex={')
  assert 'window.proofTracks[k]' in script
 for k in ['guozi-s2-v1','story-reading-v2']:script=script.replace(k,'check03-'+k)
 assert '</script' not in script
 s+='<script'+(' id="bookdata"' if f==d+'book.js' else '')+'>\n'+script+'\n</script>\n'
proof=Path('proof.html').read_text()
proof=proof.replace('校樣 02','校樣 03').replace('國字咒術師　第一季','國字咒術師Ⅱ｜雲海城的成語風暴').replace('37 頁修訂　·　30 張插圖　·　6 段新配音','24 頁修訂　·　19 張插圖　·　8 段新配音')
proof=proof[:proof.index('const pictures=')]+'''const pictures=window.proofArt;
const edits='''+j(notes)+''';
const cue={3:1,12:6,13:0,23:11,26:9,30:8,34:9,70:7};
'''+proof[proof.index('const numbers='):]
proof=proof.replace('let current=59;','let current=20;').replace('index.go(59,false);','index.go(20,false);')
proof=proof[:proof.index('   const times=')]+'''   window.proofSpeak(cue[n]||0);
'''+proof[proof.index('\n }\n}',proof.index('   const times=')):]
proof=proof.replace("by('back').onclick=window.openProof;",'''document.querySelector('a.brand').onclick=e=>{e.preventDefault();window.openProof()};
by('back').onclick=window.openProof;''')
proof=proof.replace('by(\'proofNote\').textContent=edits[n];',"""by('proofNote').textContent=edits[n];
 by('proofTitle').textContent='國字咒術師Ⅱ｜雲海城的成語風暴';""")
s+=proof+'\n</body></html>\n'
assert s.count('data:audio/mpeg;base64,')==169 and s.count('data:image/webp;base64,')==100
assert 'defer src=' not in s and 'window.GUOZI_CUES' not in s
out.write_text(s)
print(out,out.stat().st_size,hashlib.sha256(out.read_bytes()).hexdigest())
