from pathlib import Path
import json, re
fn = Path('guozi_s1_full_color.html')
s=fn.read_text()
match=re.search(r'id="bookdata">(.*?)</script>',s,re.S)
book=json.loads(match[1])
pages={p['id']:p for c in book['chapters'] for p in c['pages']}
def swap(n,field,a,b):
    p=pages[n]
    if field=='title':
        assert p[field]==a
        p[field]=b
    else:
        assert sum(x.count(a) for x in p[field])==1
        p[field]=[x.replace(a,b) for x in p[field]]
def card(n,old,word,z,m):
    v=pages[n]['vocab']
    assert len(v)==1 and v[0]['word']==old
    v[0].update(word=word,zhuyin=z,meaning=m)
swap(4,'paragraphs','其實是我不小心打開了封印。','我好像闖了禍，可是封印怎麼打開的，我一點也想不起來了。')
swap(11,'title','第七聲鐘響','紀老師的傳訊符')
swap(15,'paragraphs','後來因為能量不穩而停用。','後來學院決定停止這項研究。')
swap(46,'paragraphs','他戴著灰手套，胸前沒有名牌。','他臉上戴著白色面具，手上戴著灰手套，胸前沒有名牌。')
swap(59,'title','借來的四道光','借來的五道光')
swap(59,'paragraphs','紙鶴將四個成語的咒術光','紙鶴將五個成語的咒術光')
swap(70,'paragraphs','四座塔同時發出第七聲鐘響。','四座塔同時發出第七聲鐘響。螢幕上，小宇和墨球一起寫下的『勇』字，忽然少了最後一筆。')
card(10,'資格','印章','ㄧㄣˋ ㄓㄤ','蓋在紙上，能留下名字或圖案的小工具')
card(11,'異常','傳訊符','ㄔㄨㄢˊ ㄒㄩㄣˋ ㄈㄨˊ','故事裡用來和遠處的人傳遞消息的魔法符咒')
card(14,'辨認','分辨','ㄈㄣ ㄅㄧㄢˋ','看出或想清楚事物之間的不同')
card(53,'虛張聲勢','聲東擊西','ㄕㄥ ㄉㄨㄥ ㄐㄧ ㄒㄧ','故意在東邊製造聲勢，實際上從西邊進攻。比喻用假動作引開對方的注意。')
assert pages[53]['interaction']['reward']==pages[53]['vocab'][0]['word']
fn.write_text(s[:match.start(1)]+json.dumps(book,ensure_ascii=False)+s[match.end(1):])
