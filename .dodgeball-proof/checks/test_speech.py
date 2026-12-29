from pathlib import Path as P
import sys,hashlib,json,os
from unittest.mock import patch
from urllib.error import HTTPError
sys.path.insert(0,str(P(__file__).resolve().parents[1]/'speech'))
import record as r
def fail(needle,fn):
 try:fn()
 except RuntimeError as e:
  assert needle in str(e),str(e)
 else:raise AssertionError('Expected to stop')
plan=r.plan()
with patch.dict(os.environ,{},clear=True),patch.object(r,'urlopen')as send:
 fail('environment',r.available)
 fail('credential',lambda:r.request(b''));send.assert_not_called()
 with patch.dict(os.environ,dict(GITHUB_REPOSITORY=r.REPO,GITHUB_REF=r.BRANCH,GITHUB_EVENT_NAME='push',GITHUB_ACTIONS='true',GITHUB_RUN_ATTEMPT='2',DODGEBALL_F0='existing-confirmed-free-only')):
  fail('repeated',r.available)
  os.environ['GITHUB_RUN_ATTEMPT']='1'
  fail('approved',r.available)
  os.environ['AZURE_SPEECH_KEY']='nonworking-test-marker'
  os.environ['GITHUB_REF']='refs/heads/main'
  fail('environment',r.available)
  os.environ['GITHUB_REF']=r.BRANCH
  for code in (403,429,500):
   send.reset_mock();send.side_effect=HTTPError('https://invalid.invalid',code,'',{},None)
   fail('stop immediately',lambda:r.request(b''));assert send.call_count==1
   assert send.call_args.args[0].full_url=='https://eastasia.tts.speech.microsoft.com/cognitiveservices/v1'
   assert send.call_args.args[0].get_header('X-microsoft-outputformat')=='raw-24khz-16bit-mono-pcm'
print('PASS preflight on fixed book transcript and roles. No real requests. Mock failures for missing setup, main, rerun, 403/429/500. No retry.')

for word,phone,char in [('打中','ㄓㄨㄥˋ','中'),('彈起來','ㄊㄢˊ','彈'),('中間','','中'),('倒數','ㄕㄨˇ','數'),('數出','ㄕㄨˇ','數'),('數字','ㄕㄨˋ','數'),('背起書包','ㄅㄟ','背'),('背對','ㄅㄟˋ','背'),('重現','ㄔㄨㄥˊ','重'),('重心','ㄓㄨㄥˋ','重')]:
 a=r.annotate(word)
 if phone:assert ('ph="'+phone+'">'+char+'</phoneme>') in a,(word,a)
 else:assert a==word
assert r.annotate('倒數。從較大的數字往小的數字數。').count('ㄕㄨˇ')==2
print('PASS context-specific sound marks.')
