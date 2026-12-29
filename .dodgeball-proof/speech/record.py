"""Dodgeball season one. No requests without the dedicated, authorized F0 job."""
import hashlib, os, re, sys, json, subprocess, time, shutil
from pathlib import Path
from xml.etree import ElementTree as ET
from xml.sax.saxutils import escape
from urllib.request import Request,urlopen
from urllib.error import HTTPError
from collections import Counter
from pronunciation_rules import marks
HERE=Path(__file__).resolve().parent
BASE=HERE.parent
OUTPUT=BASE/'audio'
TEXT=BASE/'data/voice.json'
SHA='9b29ef5e49cfe5b07b33505638a5e68be702e9e2d6d16d567649d73eb1718a4e'
BRANCH='refs/heads/dodgeball-proof-20270103'
REPO='kenny80268-ctrl/story-library'
def check(a,message):
 if not a:raise RuntimeError(message)
def digest(b):return hashlib.sha256(b).hexdigest()
def doc(t):return json.dumps(t,ensure_ascii=False,indent=2)+'\n'
def write(path,content):
 with path.open('x',encoding='utf-8',newline='') as f:f.write(doc(content))
check(digest(TEXT.read_bytes())==SHA,'Script changed; recheck voice allocation.')
script=json.loads(TEXT.read_text(encoding='utf8'))
names={'n':'旁白','l':'小路','s':'小夏','b':'阿竹','d':'多多','k':'石凱','r':'阿蓉','u':'神祕同學'}
roles={
'n':('HsiaoChen','-12%','+0%'),'l':('YunJhe','-10%','+12%'),
's':('HsiaoYu','-10%','-8%'),'b':('YunJhe','-12%','+4%'),
'd':('HsiaoYu','-7%','+22%'),'k':('YunJhe','-12%','-4%'),
'r':('HsiaoYu','-12%','+7%'),'u':('HsiaoChen','-10%','-7%')}
extra={'埋怨':('ㄇㄢˊ','ㄩㄢˋ'),'重心':('ㄓㄨㄥˋ','ㄒㄧㄣ'),'腳踝':('ㄐㄧㄠˇ','ㄏㄨㄞˊ'),'班長':('ㄅㄢ','ㄓㄤˇ'),'重播':('ㄔㄨㄥˊ','ㄅㄛ'),'轉身':('ㄓㄨㄢˇ','ㄕㄣ'),'薄荷':('ㄅㄛˋ','ㄏㄜˊ'),'空隙':('ㄎㄨㄥˋ','ㄒㄧˋ'),'背對':('ㄅㄟˋ','ㄉㄨㄟˋ'),'嘈雜':('ㄘㄠˊ','ㄗㄚˊ'),'模仿':('ㄇㄛˊ','ㄈㄤˇ')}
# The written title and narrator text always stay intact. Use the house dictionary
# wherever the family already has a preference.
def annotate(t):
 d=marks(t)
 for word,ph in extra.items():
  for m in re.finditer(word,t):
   for i,s in enumerate(ph):d.setdefault(m.start()+i,s)
 for word,idx,ph in [('打中',1,'ㄓㄨㄥˋ'),('彈進',0,'ㄊㄢˊ'),('彈開',0,'ㄊㄢˊ'),('彈起',0,'ㄊㄢˊ'),('彈了',0,'ㄊㄢˊ'),('數出',0,'ㄕㄨˇ'),('數字',0,'ㄕㄨˋ'),('數字數',2,'ㄕㄨˇ'),('重現',0,'ㄔㄨㄥˊ'),('空出',0,'ㄎㄨㄥˋ'),('分散',1,'ㄙㄢˋ'),('背起書包',0,'ㄅㄟ'),('背著平板',0,'ㄅㄟ'),('往左一轉',3,'ㄓㄨㄢˇ'),('好重',1,'ㄓㄨㄥˋ')]:
  for m in re.finditer(word,t):d.setdefault(m.start()+idx,ph)
 return ''.join('<phoneme alphabet="sapi" ph="'+d[i]+'">'+escape(a)+'</phoneme>' if i in d else escape(a) for i,a in enumerate(t))
def voice(row):
 role,t,part=row;name,rate,pitch=roles[role]
 return f'<voice name="zh-TW-{name}Neural"><prosody rate="{rate}" pitch="{pitch}">{annotate(t)}</prosody><break time="2100ms"/></voice>'
def speech(rows):
 return ('<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="zh-TW">'+''.join(voice(row) for row in rows)+'</speak>').encode()
def plan():
 paths=['open-0']
 for i in range(1,81):
  if i%10==1:paths.append('open-'+str(i//10+1))
  paths.extend((f'{i:03}',f'word-{i:03}'))
 check(set(paths)==set(script) and len(paths)==169,'Tracks differ')
 totals=Counter(r for track in script.values()for r,t,k in track)
 check(totals==dict(n=760,l=32,s=47,b=29,d=25,k=5,r=1,u=1),'Roles differ')
 groups=[];part=[];num=0
 for name in paths:
  n=len(script[name]);check(0<n<=36,'Invalid number of cues')
  if part and num+n>36:groups.append(part);part=[];num=0
  part.append(name);num+=n
 if part:groups.append(part)
 res=[];letters=0
 for gid,keys in enumerate(groups,1):
  raw=[row for k in keys for row in script[k]]
  xml=speech(raw);node=ET.fromstring(xml);plain=[''.join(t.itertext()) for t in node]
  check(plain==[r[1]for r in raw] and len(plain)<=36 and len(xml)<45000,'SSML differs')
  check(0<sum(map(len,plain))<900,'Batch length invalid')
  letters+=sum(map(len,plain));res.append({'group':gid,'keys':keys,'sha':digest(xml),'count':len(raw),'characters':sum(map(len,plain))})
 check(letters==12115 and letters*2<=30000,'Budget guard: unexpected script size')
 for word,ph in [('埋怨','ㄇㄢˊ'),('轉動','ㄓㄨㄢˇ'),('重播','ㄔㄨㄥˊ'),('倒數','ㄕㄨˇ'),('重心','ㄓㄨㄥˋ')]:check(ph in annotate(word),word)
 return {'script':SHA,'voices':{i:[names[i],'zh-TW-'+r+'Neural',speed,pitch,totals[i]]for i,(r,speed,pitch)in roles.items()},'tracks':169,'cues':900,'characters':letters,'batches':res}
def request(xml):
    key=os.environ.get('AZURE_SPEECH_KEY','').strip()
    if not key:raise RuntimeError('Missing existing Azure F0 credential')
    req=Request('https://eastasia.tts.speech.microsoft.com/cognitiveservices/v1',data=xml,method='POST',headers={
        'Ocp-Apim-Subscription-Key':key,'Content-Type':'application/ssml+xml',
        'X-Microsoft-OutputFormat':'raw-24khz-16bit-mono-pcm','User-Agent':'WonderLibraryDodgeballS1'})
    try:
        with urlopen(req,timeout=115) as r:raw=r.read()
    except HTTPError as e:
        raise RuntimeError(f'Azure HTTP {e.code}: stop immediately; no retry or paid fallback') from None
    assert len(raw)>9600 and len(raw)%2==0
    return raw

def cut(raw,count):
    import numpy as np
    a=np.frombuffer(raw,dtype='<i2').astype(np.float64)
    rms=np.sqrt(np.mean(a[:len(a)//240*240].reshape(-1,240)**2,axis=1))
    loud=np.flatnonzero(rms>70)
    assert len(loud), 'No speech'
    gaps=sorted(((int(b-a-1),int(a+1),int(b)) for a,b in zip(loud,loud[1:]) if b-a>=170),reverse=True)[:count-1]
    assert len(gaps)==count-1,('Expected markers',count,'detected',len(gaps))
    spans=sorted((b,c) for a,b,c in gaps)
    pieces=[]
    for a,b in zip([int(loud[0])]+[c for b,c in spans],[b for b,c in spans]+[int(loud[-1])+1]):
        assert b-a>=5,(a,b)
        pieces.append(raw[max(a-3,0)*480:min(b+5,len(rms))*480])
    assert len(pieces)==count
    return pieces
def available():
 check(not sys.flags.optimize,'Safety checks must be enabled')
 check(os.getenv('GITHUB_ACTIONS')=='true' and os.getenv('GITHUB_REF')==BRANCH and os.getenv('GITHUB_REPOSITORY')==REPO,'Wrong recording environment')
 check(os.getenv('GITHUB_EVENT_NAME')=='push' and os.getenv('GITHUB_RUN_ATTEMPT')=='1','No external or repeated runs')
 check(os.getenv('DODGEBALL_F0')=='existing-confirmed-free-only' and os.getenv('AZURE_SPEECH_KEY'),'Requires approved F0 job')
 check(shutil.which('ffmpeg'),'ffmpeg required before recording')
 import numpy
def encode(p,raw):
 subprocess.run(['ffmpeg','-v','error','-nostdin','-f','s16le','-ac','1','-ar','24000','-i','pipe:0','-codec:a','libmp3lame','-b:a','80k','-ar','24000','-ac','1','-map_metadata','-1','-n',str(p)],input=raw,check=True)
def verify(p,meta):
 import numpy as np
 check(digest(p.read_bytes())==meta['sha'],'MP3 changed')
 samples=np.frombuffer(subprocess.check_output(['ffmpeg','-nostdin','-v','error','-i',str(p),'-f','s16le','-ar','24000','-ac','1','-']),dtype='<i2')
 check(abs(len(samples)/24000-meta['duration'])<.12,'Length mismatch')
 a=meta['cues'];check(len(a)==len(script[p.stem])and a[0]==0,'Unexpected cue layout')
 for x,y in zip(a,a[1:]+[meta['duration']]):
  block=samples[round(24000*x):round(24000*y)].astype(float)
  check(.07<y-x<45 and len(block)>0 and np.max(np.abs(block))>160,'Empty or invalid segment')
def make_track(k,src):
 pcm=bytearray();times=[];rate=48000
 for pos,(_,t,kind) in enumerate(script[k]):
  seg=next(src);check(2400<len(seg)<rate*45,'Empty or long segment')
  times.append(round(len(pcm)/rate,6))
  if pos==0:pcm.extend(bytes(4800))
  pcm.extend(seg);gap={'頁名':490,'扉頁標題':490,'題目':540,'選項':410}.get(kind,255)
  if pos==len(script[k])-1:gap=410
  pcm.extend(bytes(gap*48))
 p=OUTPUT/(k+'.mp3');encode(p,bytes(pcm))
 info={'duration':round(len(pcm)/rate,6),'sha':digest(p.read_bytes()),'cues':times}
 verify(p,info);return info
def record(info):
 available()
 check(info==json.loads((HERE/'plan.json').read_text('utf8')),'Recording plan changed')
 OUTPUT.mkdir(exist_ok=False);manifest={}
 for job in info['batches']:
  keys=job['keys'];xml=speech([r for k in keys for r in script[k]])
  check(digest(xml)==job['sha'],'Payload changed')
  start=time.monotonic()
  # Keep a recoverable copy until a whole batch has passed decoding.
  raw=request(xml)
  temp=OUTPUT/('pending-%02d.pcm'%job['group'])
  with temp.open('xb') as f:f.write(raw)
  pieces=iter(cut(raw,job['count']))
  for k in keys:manifest[k]=make_track(k,pieces)
  check(next(pieces,None) is None,'Extra cue produced')
  write(OUTPUT/('part-%02d.json'%job['group']),{k:manifest[k]for k in keys})
  temp.unlink()
  print('Validated',len(manifest),'of 169',flush=True)
  time.sleep(max(0,4.5-time.monotonic()+start))
 check(len(manifest)==169,'Incomplete')
 write(OUTPUT/'manifest.json',manifest)
def main():
 p=plan();op=sys.argv[1:] or ['--check']
 print('Prepared',p['tracks'],'tracks,',p['cues'],'segments,',p['characters'],'characters,',len(p['batches']),'batches.')
 if op==['--record']:record(p)
 elif op==['--verify']:
  m=json.loads((OUTPUT/'manifest.json').read_text('utf8'));check(set(m)==set(script),'Incomplete manifest')
  for k in script:verify(OUTPUT/(k+'.mp3'),m[k])
  print('All recordings decoded and checked.')
 elif op==['--plan']:write(HERE/'plan.json',p)
 elif op==['--check']:
  check(p==json.loads((HERE/'plan.json').read_text('utf8')),'Plan changed')
  print('Dry run only. No network or speech requests.')
 else:raise SystemExit('Unknown operation')
if __name__=='__main__':main()
