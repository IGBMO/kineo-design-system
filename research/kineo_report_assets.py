from pathlib import Path
from PIL import Image
import json, re
out=Path('/Users/chiemerieonyeanusi/Documents/Codex/2026-09-22/ok/outputs/kineo-research')
root=Path('/Users/chiemerieonyeanusi/Pictures/Kineo-frontend/b4')
for src,name in [('08-today:check-in.png','current-today'),('14-today:plan:standard-balanced.png','current-plan'),('11-routinestep3.png','current-player'),('19-Progress.png','current-history')]:
    im=Image.open(root/src).convert('RGB');im.thumbnail((600,1500));im.save(out/'evidence'/f'{name}.jpg',quality=92)
inv=json.loads((out/'inventory.json').read_text())
focus=json.loads((out/'evidence.json').read_text())
for app in inv:
    survey={app['files'][round(i*(len(app['files'])-1)/23)] for i in range(24)}
    selected={s['source'] for s in focus if s['app']==app['app']}
    print(app['app'], 'survey',len(survey),'focused',len(selected),'unique',len(survey|selected))

def luminance(h):
    rgb=[int(h[i:i+2],16)/255 for i in (1,3,5)]
    rgb=[c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4 for c in rgb]
    return sum(c*w for c,w in zip(rgb,[.2126,.7152,.0722]))
for fg,bg in [('#172923','#F7F7F2'),('#56675F','#F7F7F2'),('#FFFFFF','#234E43'),('#172923','#C7EF75'),('#F1F5EE','#101915'),('#B8C5BB','#101915'),('#C7EF75','#101915')]:
    a,b=sorted([luminance(fg),luminance(bg)]);print(fg,bg,round((b+.05)/(a+.05),2))
