"""User-confirmed contextual reading preferences (not blanket character replacements)."""
import re
from xml.sax.saxutils import escape
import pronunciation_rules as base
ORIGINAL_MARKS=base.marks
PREFERRED={
 '當成':('ㄉㄤ','ㄔㄥˊ'),
 '轉動':('ㄓㄨㄢˇ','ㄉㄨㄥˋ'),
 '答應':('ㄉㄚ','ㄧㄥˋ'),
 '雲縫':('ㄩㄣˊ','ㄈㄥˋ'),
 '校鈴':('ㄒㄧㄠˋ','ㄌㄧㄥˊ'),
 '不願':('ㄅㄨˊ','ㄩㄢˋ'),
 '倒數':('ㄉㄠˋ','ㄕㄨˇ'),
}
def marks(text):
    out=ORIGINAL_MARKS(text)
    for word,phones in PREFERRED.items():
        for m in re.finditer(word,text):
            # Exclude mathematical reciprocals, should such a sentence be added.
            if word=='倒數' and re.search(r'互為倒數|倒數乘|乘以倒數|分數的倒數|除數的倒數',text):continue
            for i,phone in enumerate(phones):out[m.start()+i]=phone
    return out
def annotate(text):
    phones=marks(text)
    return ''.join(f'<phoneme alphabet="sapi" ph="{phones[i]}">{escape(c)}</phoneme>' if i in phones else escape(c) for i,c in enumerate(text))
