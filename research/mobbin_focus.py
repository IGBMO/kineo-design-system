from pathlib import Path
from PIL import Image, ImageDraw
import json, re, shutil
out=Path('/Users/chiemerieonyeanusi/Documents/Codex/2026-09-22/ok/outputs/kineo-research')
inventory=json.loads((out/'inventory.json').read_text())
selection={
 'Alan':[185,195,200,207,229,237,493,651],
 'Bevel':[24,47,94,118,260,307,449,496],
 'Future Pro':[12,35,47,54,58,70,105,257],
 'Google Health (Fitbit)':[40,42,73,76,83,125,209,230],
 'Jomo':[1,15,30,45,75,136,254,314],
 'Oura':[29,59,177,206,236,383,413,590],
 'Ultrahuman':[20,29,88,98,108,117,157,176],
 'Withings Health Mate':[1,88,105,123,193,228,263,350]
}
(out/'evidence').mkdir(exist_ok=True)
records=[]
for app in inventory:
    slug=re.sub('[^a-z0-9]+','-',app['app'].lower()).strip('-')
    files={int(re.search(r'(\d+)\.png$',p)[1]):p for p in app['files']}
    for number in selection[app['app']]:
        src=files[number]; dest=f'evidence/{slug}-{number}.jpg'
        im=Image.open(src).convert('RGB');im.thumbnail((600,1500));im.save(out/dest,quality=92)
        records.append({'app':app['app'],'number':number,'source':src,'image':dest})
    for part in range(2):
        sheet=Image.new('RGB',(1200,2800),'#e4e6e3');d=ImageDraw.Draw(sheet)
        for slot,number in enumerate(selection[app['app']][part*4:part*4+4]):
            im=Image.open(files[number]).convert('RGB'); im.thumbnail((580,1335))
            x=(slot%2)*600+10;y=(slot//2)*1400+35
            sheet.paste(im,(x,y));d.text((x,y-25),f'{app["app"]} / {number}',fill='black')
        sheet.save(out/'survey'/f'{slug}-focus-{part+1}.jpg',quality=90)
(out/'evidence.json').write_text(json.dumps(records,indent=2))
print('Created 64 evidence images and 16 focus sheets.')
