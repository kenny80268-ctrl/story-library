from pathlib import Path
from contextual_pronunciation import RULES
import json
root=Path(__file__).resolve().parents[1]
p=root/'tools/pronunciation_rules.py'
s=p.read_text()
assert '# Contextual extension 2026-12-19' not in s
p.write_text(s+'\n# Contextual extension 2026-12-19: reviewed different phrases, never blanket substitutions.\n'+
 '_context_previous_marks=marks\n'+
 'CONTEXTUAL_RULES='+repr(RULES)+'\n'+
 '''def marks(text):
    out=_context_previous_marks(text)
    for offset,phone,words in CONTEXTUAL_RULES:
        for word in words.split():
            for m in re.finditer(re.escape(word),text):
                index=m.start()+offset
                if index not in out or word=='轉盤':out[index]=phone
    return out
''')
p=root/'tools/reading-pronunciation-preferences.json'
d=json.loads(p.read_text())
d['audit_policy']='掃描破音單字在整本故事及字詞解釋、開場、互動選項的全部出現位置；依句意及台灣教育部讀音核對相同和不同的詞。未能判定的保留原音。不可因同字而無條件覆寫。'
d['cover_policy']='每本新書封面保留完整朗讀（書名、副標、簡介、內容資訊），使用既有底部控制，封面朗讀結束不強制開始故事。'
p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
