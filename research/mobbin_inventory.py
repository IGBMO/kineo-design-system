from pathlib import Path
from PIL import Image, ImageOps, ImageDraw
import json, re

root = Path('/Users/chiemerieonyeanusi/Pictures/Kineo-frontend/Mobbin Inspo')
out = Path('/Users/chiemerieonyeanusi/Documents/Codex/2026-09-22/ok/outputs/kineo-research')
(out/'survey').mkdir(parents=True, exist_ok=True)
inventory=[]
for app in sorted(p for p in root.iterdir() if p.is_dir()):
    files=sorted(app.rglob('*.png'),key=lambda p:int(re.search(r'(\d+)\.png$',p.name)[1]))
    inventory.append({'app':app.name,'count':len(files),'files':[str(p) for p in files]})
    # Evenly distributed structural survey; individual screens will be inspected separately.
    samples=[files[round(i*(len(files)-1)/23)] for i in range(24)]
    sheet=Image.new('RGB',(1440,2320),'#e4e6e3')
    d=ImageDraw.Draw(sheet)
    for i,p in enumerate(samples):
        im=Image.open(p).convert('RGB'); im.thumbnail((228,530))
        x=(i%6)*240+6;y=(i//6)*580+28
        sheet.paste(im,(x,y)); d.text((x,y-20),p.stem.split('ios')[-1],fill='black')
    sheet.save(out/'survey'/f'{app.name}.jpg',quality=88)
(out/'inventory.json').write_text(json.dumps(inventory,indent=2))
print(json.dumps([{k:v for k,v in a.items() if k!='files'} for a in inventory]))
