from pathlib import Path
import json
rig=Path('../../../../.agents/skills/rick-style-short/kit/rick-match/stories/01-salted-cows/rig/toonparts.py').resolve()
p={'__file__':str(rig),'__name__':'cards'}
# Only the color pass is needed for the Three.js cards.
exec(compile(rig.read_text(encoding='utf8').replace('from flat_paint import normal_map','').replace('if nrm: normal_map','if False: normal_map'),str(rig),'exec'),p)
import zipfile,cv2,numpy as np
from PIL import Image
brush=zipfile.ZipFile('../../../../ricks-clips-kit.zip').read('ricks-clips-kit/castlib.py').decode()
exec(brush[brush.index('def paint('):brush.index('def R(')])
out=Path('reparto');out.mkdir(exist_ok=True)
cast=p['cast']
woman=dict(hat='straw',hat_col='#eec069',band='#0d696a',coat='#008078',coat_kind='jacket',vest='#ffd28c',shirt='#fff7df',vest_stripes='#ac642d',deepv=True,watch=True,bodyw=.624,bodyh=2.27,bodyx=0,hair='#421f31',hair_back=[(-.71,-.57),(-1.02,-.35),(-1.12,.28),(-1.33,.72),(-1.02,1.17),(-.26,.94),(.32,.76),(.95,.89),(1.09,.27),(.78,-.5)],hair_front=[(-1.08,-.67),(.5,-.81),(-.32,-.5),(-.68,-.26),(-.95,.18)],blush=True,base='#104744')
host=dict(p['spec_of']('he_suit'),hat=None,coat='#182947',coat_kind='frock',vest='#8f1837',shirt='#fff2da',bowtie='#d09c45',moustache='handlebar',bodyh=2.34,bodyx=0,watch=True,hair_front=[(-1.1,-.92),(.98,-1.1),(.84,-.48),(.36,-.66),(-.37,-.45),(-.72,-.58),(-.92,-.12)])
for i,sp in enumerate([woman,host]):
 for k in ['body','head','hat','face']:
  if k=='hat' and not sp['hat']:continue
  f=out/f'{i}_{k}.png'
  if f.exists():continue
  if k=='face':p['paint_face'](sp,215,dict(eo=.86,ew=.21,mouth='smirk',look=.6,brow=.02) if i==0 else dict(eo=.71,ew=.06,mouth='smirk',look=-.6,brow=-.04),str(f))
  else:p['paint_'+k](sp,215,str(f))
  if k in ['head','body','hat']:
   im=paint(Image.open(f).convert('RGBA'),371+i,1.22)
   im.save(f)
  print(f,flush=True)
Path('capas.js').write_text('export default {'+','.join('"'+x.stem+'":require("./'+x.as_posix()+'")' for x in out.glob('*.png'))+'}')
