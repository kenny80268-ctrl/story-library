"""Record only the four existing public covers; story recordings are untouched."""
import ast,json,subprocess,re
from pathlib import Path
import repair_pronunciation as r
import build_offline
ROOT=r.ROOT
COVERS={
'starcrew':('星際維修小隊。第一季，消失的星際郵路。','郵船打了個嗝，二十四封信全飛了回來。好不容易送出生日禮物，通往外婆家的星星卻一顆顆熄滅了。跟阿澈和豆豆一起出發，找回消失的郵路！','八章，八十頁，十七個維修任務，多角色配音。'),
'island':('無人島生存一百天。海螺裡的約定。','海螺輕輕敲了三下，把阿禾和小米捲到一座島上。回家的船一百天後才開，船上的小抽屜，卻只裝得下一個心願。','沿路收集物資，在背包與營地建造木屋、花園和觀星塔。你的選擇會決定最後帶回家的禮物。','八章，八十頁，二十四個任務，三種結局。'),
'zero':('第零號月台。消失的十三分鐘。','七點半，水花停在半空。下一秒，阿澈又站在十三分鐘前的月台上。口袋裡多了一張字條。','這已經是你第七次搭這班車了。字是他自己寫的。','十章，一百頁，三十條線索，三種結局。'),
'dino':('恐龍島。失落的實驗室。','爸爸出差帶回的襪子，半夜打了個嗝。裡頭躺著一顆石頭，還有一封遲到三千年的信。','選一顆蛋，帶著小恐龍找回爸爸忘記的約定。','共六十四幕，三位夥伴，三十張圖鑑，四個結局。'),
}
# First-season cover and each of the eight separate chapter openers.
html=(ROOT/'guozi_s1_full_color.html').read_text()
bookdata=json.loads(re.search(r'id="bookdata">(.*?)</script>',html,re.S).group(1))
readersrc=(ROOT/'guozi-reader.js').read_text()
teasers=ast.literal_eval(re.search(r'const TEASERS=(\[.*?\]);',readersrc).group(1))
assert len(bookdata['chapters'])==len(teasers)==8
cn=['零','一','二','三','四','五','六','七','八','九','十']
def number(n):
    if n<10:return cn[n]
    return (cn[n//10] if n>=20 else '')+'十'+(cn[n%10] if n%10 else '')
items=[(b,'0','000',ls) for b,ls in COVERS.items()]
items.append(('guozi-s1','open-0','open-0',('國字咒術師。第一季，消失的神祕文字。','當學院的國字逐漸消失，小宇與墨球必須召集夥伴，找回文字真正的力量。','八章，八十個故事頁，十七個互動關卡。')))
for j,(chapter,teaser) in enumerate(zip(bookdata['chapters'],teasers),1):
    title=chapter['title'].replace('｜','，')
    items.append(('guozi-s1','open-'+str(j),'open-'+str(j),(title+'。',teaser,'故事第'+number(10*j-9)+'頁到第'+number(10*j)+'頁。')))
before=json.loads((ROOT/'offline-library.json').read_text())
plans=[]
for book,key,filename,lines in items:
    if book=='guozi-s1':
        role=('zh-TW-HsiaoChenNeural','-12%','+0%')
    else:
        mod=r.load_module(book+'_audio')
        role=mod.roles['n']
    attrs=(('pitch',role[2]),('rate',role[1])) if len(role)==3 else ()
    plans.append([(''.join(lines),(role[0],attrs))])
    manifest=r.load_js(ROOT/f'books/{book}/audio/manifest.js')
    assert key not in manifest
pieces=[]
for a,z in [(0,4),(4,len(plans))]:
    xml=r.payload(plans[a:z])
    pieces.extend(r.cut(r.request(xml),z-a))
results=[]
for (book,key,filename,lines),audio,row in zip(items,pieces,plans):
    p=ROOT/f'books/{book}/audio/{filename}.mp3'
    assert not p.exists()
    r.encode(p,audio)
    sec=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=nokey=1:noprint_wrappers=1',str(p)]))
    assert sec>5 and abs(sec-len(audio)/48000)<.2
    path=ROOT/f'books/{book}/audio/manifest.js'
    manifest=r.load_js(path)
    manifest[key]=r.digest(r.payload([row]))
    r.js_write(path,manifest)
    results.append({'book':book,'key':key,'path':p.relative_to(ROOT).as_posix(),'seconds':sec,'sha256':r.digest(p.read_bytes()),'text':list(lines)})
updated=build_offline.build()
expected={x['path'] for x in results}
assert len(expected)==13
assert set(updated['files'])-set(before['files'])==expected
assert {p for p in before['files'] if p.endswith('.mp3') and before['files'][p]!=updated['files'][p]}==set()
(ROOT/'offline-library.json').write_text(json.dumps(updated,separators=(',',':'))+'\n')
(ROOT/'cover-narration-report.json').write_text(json.dumps({'results':results,'version':updated['version']},ensure_ascii=False,indent=2)+'\n')
print('Recorded and verified cover and chapter tracks',[(r['book'],r['key'],r['seconds']) for r in results],flush=True)
