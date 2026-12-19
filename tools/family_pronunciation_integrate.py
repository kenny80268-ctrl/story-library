"""Integrate the same word-specific rules into the default authoring pipeline."""
from pathlib import Path
from family_pronunciation import PREFERRED
import json
root=Path(__file__).resolve().parents[1]
p=root/'tools/pronunciation_rules.py'
s=p.read_text()
assert '# User-confirmed family reading preferences 2026-12-19' not in s
p.write_text(s+'\n# User-confirmed family reading preferences 2026-12-19\n'+
 '_original_marks=marks\n'+
 'FAMILY_PREFERRED='+repr(PREFERRED)+'\n'+
 '''def marks(text):
    out=_original_marks(text)
    for word,phones in FAMILY_PREFERRED.items():
        for m in re.finditer(word,text):
            if word=='倒數' and re.search(r'互為倒數|倒數乘|乘以倒數|分數的倒數|除數的倒數',text):continue
            for i,phone in enumerate(phones):out[m.start()+i]=phone
    return out
''')
p=root/'tools/reading-pronunciation-preferences.json'
d=json.loads(p.read_text())
d['release_policy']='2026-12-19 使用者授權主動檢查其他六本已上架書；只修已確認或依上下文可確定的錯誤，不動未上架庫存書或已驗收霧鎮。'
p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
