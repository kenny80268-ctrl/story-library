from pathlib import Path
import json,base64,re,hashlib
root=Path('ready') if Path('ready/zero.html').is_file() else Path('..')
old=Path('src')
d='books/zero/'
out=Path('Zero_Review_04.html')
def j(data):return json.dumps(data,separators=(',',':'),ensure_ascii=False)
def book(p):return json.loads((p/d/'story.js').read_text().split('=',1)[1].strip().rstrip(';'))
def embedded(p,fmt):return 'data:'+fmt+';base64,'+base64.b64encode(p.read_bytes()).decode()
before=book(old)
after=book(root)
notes=json.load(open('notes.json'))
images=[d+n+'.webp' for n in ['cover','a1','a2','a3','a4','a5']]+[d+'plates/'+c+'.webp' for c in 'ABCDEFGHIJKLMN']
pics={name:embedded(root/name,'image/webp') for name in images}
diff={}
for n,(a,b) in enumerate(zip(before['pages'],after['pages']),1):
 if a!=b:
  def excerpts(page):
   parts=[]
   if a['title']!=b['title']:parts.append('〈'+page['title']+'〉')
   if len(a['lines'])==len(b['lines']):parts.extend(page['lines'][i][1] for i,(x,y)in enumerate(zip(a['lines'],b['lines'])) if x!=y)
   else:parts.extend(line for label,line in page['lines'])
   return '\n\n'.join(parts)
  diff[str(n)]={'text':[excerpts(a),excerpts(b)]}
assert len(diff)==12 and diff.keys()<=notes.keys()
tracks={str(n):embedded(root/d/f'audio/{n:03}.mp3','audio/mpeg') for n in range(103)}
s=(root/'zero.html').read_text()
styleFiles=re.findall(r'<link rel="stylesheet" href="([^?"]+)',s)
scriptFiles=re.findall(r'<script defer src="([^?"]+)',s)
s=re.sub(r'<link [^>]*>|<script defer[^>]*></script>','',s)
s=s.replace('href="index.html#home"','href="#reader"').replace('aria-label="回到書架"','aria-label="回到修訂對照"').replace('<title>第零號','<title>圖文校樣 04｜第零號')
styles='\n'.join((root/f).read_text() for f in styleFiles).replace("url('books/mist/001.webp')",'none')
s=s.replace('</head>','<style>'+styles+'</style></head>').split('</body>')[0]
s+='<script type="application/json" id="proofOriginals">'+j(diff)+'</script>\n'
s+='<script>window.proofTracks='+j(tracks)+';window.proofArt='+j(pics)+';window.proofNotes='+j(notes)+';</script>\n'
for f in scriptFiles:
 script=(root/f).read_text()
 if f==d+'plates.js':
  script=script.replace("if(img.getAttribute('src')!==url)img.src=url;","const file=url.split('?')[0];if(img.dataset.file!==file){img.dataset.file=file;img.src=window.proofArt[file]}")
  assert 'window.proofArt[file]' in script
 if f==d+'reader.js':
  script=re.sub(r"audio\.src = 'books/zero/audio/[^\n]+;",'audio.src=window.proofTracks[trackId()];',script)
  script=script.replace("location.href = home;","window.openProof();").replace("完成・回書架","回修訂對照")
  script=script.replace('window.storyIndex={','window.proofSpeak=fromPhrase;\nwindow.storyIndex={')
  assert 'window.proofTracks[trackId()]' in script
 for k in ['story-zero-v1','story-zero-mode','story-reading-v2']:script=script.replace(k,'check04-'+k)
 assert '</script' not in script
 s+='<script>\n'+script+'\n</script>\n'
s+=Path('proof.html').read_text()+'\n</body></html>\n'
assert s.count('data:audio/mpeg;base64,')==103 and s.count('data:image/webp;base64,')==20
assert 'defer src=' not in s
out.write_text(s)
print(out,out.stat().st_size,hashlib.sha256(out.read_bytes()).hexdigest())
