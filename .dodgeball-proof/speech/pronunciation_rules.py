"""Context-aware Traditional Chinese pronunciation rules for Azure zh-TW voices.

Each entry identifies a character position in its context; never replace visible story text.
"""
import re
from xml.sax.saxutils import escape

RULES={}
def group(index, bopomofo, words):
    for word in words.split():
        RULES[word]=(index,bopomofo)
group(0,'ㄓㄤˇ','長大 長得 長成 長鬍 長出 長高 長牙 長胖 長滿 長了頭髮 長了鬍子')
group(1,'ㄓㄤˇ','船長 隊長 校長 站長 市長 村長 館長 生長 成長 滋長')
group(0,'ㄓㄨㄢˋ','轉動 轉圈 轉呀 轉啊')
group(1,'ㄓㄨㄢˋ','打轉 旋轉 自轉 公轉')
group(0,'ㄓㄨㄢˇ','轉彎 轉身 轉頭 轉向 轉過 轉開')
group(0,'ㄔㄨㄥˊ','重新 重複 重疊 重來 重合 重做 重讀 重播')
group(0,'ㄓㄨㄥˋ','重要 重量 重重')
group(1,'ㄈㄥˋ','裂縫 門縫 石縫 牆縫 磚縫 夾縫')
group(0,'ㄈㄥˋ','縫隙')
group(0,'ㄆㄠˋ','泡泡');group(1,'ㄆㄠˋ','水泡 燈泡 氣泡')
group(0,'ㄉㄠˋ','倒出 倒水 倒入 倒下來 倒進 倒掛 倒數 倒影')
group(0,'ㄉㄠˇ','倒下 倒地 跌倒')  # override 跌倒 below
group(1,'ㄉㄠˇ','跌倒 摔倒')
group(0,'ㄐㄧ','幾乎')
group(0,'ㄐㄩㄝˊ','角色');group(1,'ㄐㄩㄝˊ','主角 配角')
group(0,'ㄙㄢˋ','散步 散開 散去 散發')
group(0,'ㄕㄨˇ','數數 數一數 數一遍 數到 數著 數了')
group(0,'ㄅㄠˊ','薄薄 薄片 薄紙');group(0,'ㄅㄛˋ','薄荷')
group(0,'ㄑㄧㄝ','切開 切斷 切成 切掉 切下')
group(0,'ㄅㄟˋ','背後 背誦 背面')
group(0,'ㄉㄞ','待在 待著')
group(1,'ㄐㄧㄚˋ','請假 放假 休假')
group(1,'ㄐㄧㄠˋ','睡覺')
group(1,'ㄒㄧㄤˋ','照相 長相 真相')
group(1,'ㄏㄤˊ','銀行');group(0,'ㄏㄤˊ','行列')
group(1,'ㄒㄧㄥˊ','同行')
group(0,'ㄏㄨㄢˊ','還給 還書 還回 還錢 還我 還你 還他 還她');group(1,'ㄏㄨㄢˊ','歸還')
group(0,'ㄉㄨ','都市');group(1,'ㄉㄨ','首都')
group(0,'ㄓㄨˋ','著名 著作')
group(2,'ㄌㄧㄠˇ','不得了');group(0,'ㄌㄧㄠˇ','了解')
group(1,'ㄈㄚˇ','頭髮')
group(0,'ㄕㄠˋ','少年')
group(0,'ㄍㄢ','乾燥 乾淨 乾掉');group(1,'ㄍㄢ','餅乾')
group(0,'ㄍㄥ','更換 更新')
group(1,'ㄧㄥˋ','答應 反應 回應')
group(1,'ㄉㄤˋ','上當')
group(0,'ㄌㄧㄤˊ','量一量 量身高');group(1,'ㄌㄧㄤˊ','測量');group(1,'ㄗㄞˇ','記載');group(0,'ㄗㄞˋ','載入')
group(1,'ㄩㄝˋ','音樂');group(1,'ㄌㄜˋ','快樂')
group(1,'ㄨㄟˊ','以為 認為');group(1,'ㄨㄟˋ','因為')
group(1,'ㄉㄜ˙','吃得 嚇得 急得 氣得 看得 笑得 聽得 覺得 說得')
group(0,'ㄎㄨㄥˋ','空位 空白');group(1,'ㄎㄨㄥˋ','有空');group(1,'ㄎㄨㄥ','天空')
group(0,'ㄆㄧㄠˋ','漂亮')
# Override multi-character patterns in longest-first order, including both identical characters.
EXTRA={'泡泡':[(0,'ㄆㄠˋ'),(1,'ㄆㄠˋ')], '薄薄':[(0,'ㄅㄠˊ'),(1,'ㄅㄠˊ')],
       '數數':[(0,'ㄕㄨˇ'),(1,'ㄕㄨˇ')], '數一數':[(0,'ㄕㄨˇ'),(2,'ㄕㄨˇ')],
       '量一量':[(0,'ㄌㄧㄤˊ'),(2,'ㄌㄧㄤˊ')], '重重':[(0,'ㄓㄨㄥˋ'),(1,'ㄓㄨㄥˋ')]}
# Distinguish the complement of 長 (length) from growing/appearance.
# Specific existing text strings are listed after auditing the entire spoken corpus.
LONG_LENGTH=('長得驚人','長得不得了','長得很長','長得太長','長得很遠','長得跟','長得比')
RULE_PATTERN=re.compile('|'.join(map(re.escape,sorted(RULES,key=len,reverse=True))))
def marks(text):
    result={}
    for m in RULE_PATTERN.finditer(text):
        word=m[0]
        subs=EXTRA.get(word,[RULES[word]])
        if word=='長得' and any(text.startswith(x,m.start()) for x in LONG_LENGTH):
            subs=[(0,'ㄔㄤˊ')]
        if word=='有空' and text[m.start()+2:m.start()+3] in ('位','白','間','隙'):
            continue # next word covered by explicit rule below
        for idx,phoneme in subs:
            result[m.start()+idx]=phoneme
    # For overlaps such as 還有空位, handle the second word as well.
    for word in ('空位','空白'):
        for m in re.finditer(word,text): result[m.start()]='ㄎㄨㄥˋ'
    return result

def annotate(text):
    tags=marks(text)
    return ''.join(f'<phoneme alphabet="sapi" ph="{tags[i]}">{escape(c)}</phoneme>' if i in tags else escape(c) for i,c in enumerate(text))
# More growth and counting contexts found in the existing recorded corpus.
group(0,'ㄓㄤˇ','長著 長在 長回 長了耳 長了腳 長了鹿 長了兩 長了四 長腳的蛇')
group(2,'ㄓㄤˇ','列車長 往上長')
group(0,'ㄑㄧㄝ','切好')
group(0,'ㄕㄨˇ','數清楚 數大家 數三 數一聲 數一')
group(0,'ㄌㄧㄤˊ','量量')
EXTRA['量量']=[(0,'ㄌㄧㄤˊ'),(1,'ㄌㄧㄤˊ')]
group(0,'ㄉㄠˋ','倒著 倒過來 倒帶 倒流 倒退 倒映 倒轉')
group(1,'ㄉㄠˋ','顛倒')
group(1,'ㄉㄠˇ','擊倒 打倒 東倒西歪') # last word overridden below
RULES['東倒西歪']=(1,'ㄉㄠˇ')
group(0,'ㄓㄨㄢˋ','轉軸 轉盤 轉了一圈 轉了半圈 轉了三圈 轉一圈 轉得 轉過頭了 轉了二十七年')
group(1,'ㄓㄨㄢˋ','運轉')
group(0,'ㄔㄨㄥˊ','重拍 重建 重送')
group(1,'ㄏㄤˊ','一行 幾行');group(2,'ㄏㄤˊ','第一行 第二行')
# Recompile after additions.
RULE_PATTERN=re.compile('|'.join(map(re.escape,sorted(RULES,key=len,reverse=True))))

# Second audit: use Taiwan school dictionary readings in the actual story contexts.
# Distinguish the group of travelers from a row of writing.
group(1,'ㄉㄠˇ','顛倒')
group(1,'ㄒㄧㄥˊ','一行人')
group(1,'ㄏㄤˊ','那行潦草');group(3,'ㄏㄤˊ','變成三行')
group(0,'ㄅㄛˊ','薄紙 薄霜')
# The user-provided list uses a colloquial reading for 薄; prefer official
# school reading for the noun compounds actually occurring in recorded text.
group(0,'ㄅㄛˊ','薄薄 薄片')
EXTRA['薄薄']=[(0,'ㄅㄛˊ'),(1,'ㄅㄛˊ')]
group(0,'ㄓㄤˇ','長羽毛的小恐龍')
group(3,'ㄓㄤˇ','一直在長')
group(4,'ㄔㄤˊ','前後肢的長羽毛');group(0,'ㄔㄤˊ','長鬚的輪廓')
group(0,'ㄕㄨˇ','數了數')
EXTRA['數了數']=[(0,'ㄕㄨˇ'),(2,'ㄕㄨˇ')]
group(0,'ㄉㄠˋ','倒了爸爸')
group(0,'ㄉㄠˇ','倒在地上')
group(2,'ㄉㄠˇ','木牌倒 往左倒')
group(0,'ㄓㄨㄢˇ','轉了個彎')
group(2,'ㄓㄨㄢˋ','團團轉')
group(1,'ㄓㄨㄢˇ','逆轉')
EXTRA['倒轉']=[(0,'ㄉㄠˋ'),(1,'ㄓㄨㄢˇ')]
group(0,'ㄗㄞˋ','載著 載第二批')
group(1,'ㄗㄞˋ','滿載 只載')
group(0,'ㄌㄧㄤˊ','量量看')
EXTRA['量量看']=[(0,'ㄌㄧㄤˊ'),(1,'ㄌㄧㄤˊ')]
RULE_PATTERN=re.compile('|'.join(map(re.escape,sorted(RULES,key=len,reverse=True))))

# User-confirmed family reading preferences 2026-12-19
_original_marks=marks
FAMILY_PREFERRED={'當成': ('ㄉㄤ', 'ㄔㄥˊ'), '轉動': ('ㄓㄨㄢˇ', 'ㄉㄨㄥˋ'), '答應': ('ㄉㄚ', 'ㄧㄥˋ'), '雲縫': ('ㄩㄣˊ', 'ㄈㄥˋ'), '校鈴': ('ㄒㄧㄠˋ', 'ㄌㄧㄥˊ'), '不願': ('ㄅㄨˊ', 'ㄩㄢˋ'), '倒數': ('ㄉㄠˋ', 'ㄕㄨˇ')}
def marks(text):
    out=_original_marks(text)
    for word,phones in FAMILY_PREFERRED.items():
        for m in re.finditer(word,text):
            if word=='倒數' and re.search(r'互為倒數|倒數乘|乘以倒數|分數的倒數|除數的倒數',text):continue
            for i,phone in enumerate(phones):out[m.start()+i]=phone
    return out

# Contextual extension 2026-12-19: reviewed different phrases, never blanket substitutions.
_context_previous_marks=marks
CONTEXTUAL_RULES=[(0, 'ㄓㄨㄢˇ', '轉盤 轉一格 轉送'), (2, 'ㄓㄨㄢˇ', '朝上轉 朝下轉'), (0, 'ㄓㄨㄢˇ', '轉那對大翅膀'), (1, 'ㄓㄨㄢˇ', '快轉鈕'), (0, 'ㄓㄨㄢˋ', '轉不動的輪子 轉了， 轉了！ 轉個不停'), (1, 'ㄓㄨㄢˋ', '試轉'), (3, 'ㄓㄨㄢˋ', '陀螺一轉'), (2, 'ㄓㄨㄢˋ', '一邊轉， 一起轉。 一直轉，'), (3, 'ㄓㄨㄢˋ', '順時針轉 逆時針轉'), (1, 'ㄓㄨㄢˋ', '再轉一次 多轉半圈'), (4, 'ㄓㄨㄢˋ', '指針慢慢轉'), (2, 'ㄓㄨㄢˋ', '還在轉'), (4, 'ㄓㄨㄢˋ', '車輪漸漸轉'), (0, 'ㄉㄤ', '當證據 當營地 當標記 當蠟燭 當指揮棒 當工具 當廣播員 當了老師'), (1, 'ㄉㄤˋ', '便當 不當操作'), (0, 'ㄉㄚˊ', '答錯'), (2, 'ㄉㄚˊ', '自己答 還沒答'), (3, 'ㄉㄚˊ', '方伯伯答'), (1, 'ㄉㄚˊ', '回答'), (0, 'ㄉㄚˊ', '答案'), (1, 'ㄧㄥˋ', '供應 感應'), (0, 'ㄧㄥ', '應選 應該'), (1, 'ㄧㄥ', '理應'), (1, 'ㄈㄥˋ', '小縫 紙縫 細縫'), (0, 'ㄈㄥˊ', '縫起來 縫著 縫合 縫一句話 縫出'), (0, 'ㄐㄧㄠˋ', '校準'), (0, 'ㄒㄧㄠˋ', '校門 校園 校內 校長 校名'), (1, 'ㄒㄧㄠˋ', '全校 學校'), (0, 'ㄉㄠˋ', '倒覺得 倒有 倒是'), (0, 'ㄕㄨˋ', '數量 數學'), (1, 'ㄕㄨˋ', '計數器 格數 無數 人數'), (2, 'ㄕㄨˇ', '自己數'), (1, 'ㄕㄨˇ', '各數各的')]
def marks(text):
    out=_context_previous_marks(text)
    for offset,phone,words in CONTEXTUAL_RULES:
        for word in words.split():
            for m in re.finditer(re.escape(word),text):
                index=m.start()+offset
                if index not in out or word=='轉盤':out[index]=phone
    return out

