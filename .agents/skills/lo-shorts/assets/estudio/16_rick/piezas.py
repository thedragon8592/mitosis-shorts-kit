from pathlib import Path
import json
rig=Path('../../../../.agents/skills/rick-style-short/kit/rick-match/stories/01-salted-cows/rig/toonparts.py').resolve()
p={'__file__':str(rig),'__name__':'cards'}
# Only the color pass is needed for the Three.js cards.
exec(compile(rig.read_text(encoding='utf8').replace('from flat_paint import normal_map','').replace('if nrm: normal_map','if False: normal_map'),str(rig),'exec'),p)
style=dict(p['spec_of']('he_suit'),hat='straw',hat_col='#ffbf43',band='#d52139',coat='#c31d39',coat_kind='jacket',vest='#ffdda1',bowtie='#29162c',moustache='handlebar',hair='#351d28',bodyh=2.4,bodyx=0)
dst=Path('cards');dst.mkdir(exist_ok=True)
for k in ['head','body','hat']:p['paint_'+k](style,240,str(dst/(k+'.png')))
E=p['cast'].EXPR
exp={k:E[k] for k in ['sly','shock','horror','grin','laugh','panic','sad','proud']}
exp.update(blink=dict(eo=0,arc=-.6,mouth='shut'),wait=dict(eo=.33,brow=-.094,mouth='shut',look=1),chew=dict(eo=.43,mouth='frown'),open=dict(eo=.89,ew=.6,mouth='gasp'),squint=dict(eo=0,arc=-.87,mouth='shout',brow=-.105,sweat=True))
for k,v in exp.items():p['paint_face'](style,240,v,str(dst/(k+'.png')))
Path('cards.js').write_text('export default {'+','.join(x.stem+':require("./'+x.as_posix()+'")' for x in dst.glob('*.png'))+'}')
