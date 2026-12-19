"""Contextual expansion: selected ambiguous readings from the actual published story corpus.
No substitutions of visible text; rules match phrases or distinguish semantic context.
"""
import re
from xml.sax.saxutils import escape
import pronunciation_rules as base
ORIGINAL=base.marks
# Each rule denotes the position of the polyphonic character, not a replacement
# of every occurrence of that character. Continuous rotation is distinguished
# from changes in direction, manual orientation, or transfer.
RULES=[
 (0,'ㄓㄨㄢˇ','轉盤 轉一格 轉送'),
 (2,'ㄓㄨㄢˇ','朝上轉 朝下轉'),
 (0,'ㄓㄨㄢˇ','轉那對大翅膀'),
 (1,'ㄓㄨㄢˇ','快轉鈕'),
 (0,'ㄓㄨㄢˋ','轉不動的輪子 轉了， 轉了！ 轉個不停'),
 (1,'ㄓㄨㄢˋ','試轉'),
 (3,'ㄓㄨㄢˋ','陀螺一轉'),
 (2,'ㄓㄨㄢˋ','一邊轉， 一起轉。 一直轉，'),
 (3,'ㄓㄨㄢˋ','順時針轉 逆時針轉'),
 (1,'ㄓㄨㄢˋ','再轉一次 多轉半圈'),
 (4,'ㄓㄨㄢˋ','指針慢慢轉'),
 (2,'ㄓㄨㄢˋ','還在轉'),
 (4,'ㄓㄨㄢˋ','車輪漸漸轉'),
 (0,'ㄉㄤ','當證據 當營地 當標記 當蠟燭 當指揮棒 當工具 當廣播員 當了老師'),
 (1,'ㄉㄤˋ','便當 不當操作'),
 (0,'ㄉㄚˊ','答錯'),
 (2,'ㄉㄚˊ','自己答 還沒答'),
 (3,'ㄉㄚˊ','方伯伯答'),
 (1,'ㄉㄚˊ','回答'),
 (0,'ㄉㄚˊ','答案'),
 (1,'ㄧㄥˋ','供應 感應'),
 (0,'ㄧㄥ','應選 應該'),
 (1,'ㄧㄥ','理應'),
 (1,'ㄈㄥˋ','小縫 紙縫 細縫'),
 (0,'ㄈㄥˊ','縫起來 縫著 縫合 縫一句話 縫出'),
 (0,'ㄐㄧㄠˋ','校準'),
 (0,'ㄒㄧㄠˋ','校門 校園 校內 校長 校名'),
 (1,'ㄒㄧㄠˋ','全校 學校'),
 (0,'ㄉㄠˋ','倒覺得 倒有 倒是'),
 (0,'ㄕㄨˋ','數量 數學'),
 (1,'ㄕㄨˋ','計數器 格數 無數 人數'),
 (2,'ㄕㄨˇ','自己數'),
 (1,'ㄕㄨˇ','各數各的'),
]
# Deliberately retain unambiguous existing tags, and leave uncertain invented
# expressions such as 縫線 at the default until a listener confirms them.
def marks(text):
    out=ORIGINAL(text)
    for offset,phone,words in RULES:
        for word in words.split():
            for m in re.finditer(re.escape(word),text):
                index=m.start()+offset
                assert index<len(text)
                assert text[index] in '轉當答應縫校倒數',(word,index,text[index])
                if index not in out or word=='轉盤':out[index]=phone
    return out
def annotate(text):
    phones=marks(text)
    return ''.join(f'<phoneme alphabet="sapi" ph="{phones[i]}">{escape(c)}</phoneme>' if i in phones else escape(c) for i,c in enumerate(text))
