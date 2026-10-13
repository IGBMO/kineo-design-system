from pathlib import Path
from PIL import Image, ImageDraw
import json, urllib.request, concurrent.futures
root=Path('/Users/chiemerieonyeanusi/Documents/Codex/2026-09-22/ok/outputs/kineo-research')
records=json.loads((root/'mobbin-results.json').read_text())
allowed={'Oura','Bevel','Withings Health Mate','Future Pro','Google Health (Fitbit)','Ultrahuman','Jomo','Alan'}
flows={}
for record in records:
    for block in record.get('content',[]):
        if block.get('type')!='text': continue
        try: data=json.loads(block['text'])
        except ValueError: continue
        for flow in data.get('flows',[]):
            if flow['app_name'] in allowed: flows[flow['id']]=flow
dest=root/'sequences'; dest.mkdir(exist_ok=True)
def fetch(job):
    url,path=job
    if not path.exists(): urllib.request.urlretrieve(url,path)
    return path
jobs=[]
for flow in flows.values():
    folder=dest/flow['id'];folder.mkdir(exist_ok=True)
    for screen in flow['screens']:
        jobs.append((screen['image_url'],folder/f"{screen['position']:02d}.webp"))
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
    list(pool.map(fetch,jobs))
manifest=[]
for flow in flows.values():
    folder=dest/flow['id']
    screens=sorted(flow['screens'],key=lambda s:s['position'])
    for start in range(0,len(screens),4):
        sheet=Image.new('RGB',(1200,2800),'#e4e6e3');draw=ImageDraw.Draw(sheet)
        for slot,screen in enumerate(screens[start:start+4]):
            im=Image.open(folder/f"{screen['position']:02d}.webp").convert('RGB');im.thumbnail((580,1335))
            x=slot%2*600+10;y=slot//2*1400+35
            sheet.paste(im,(x,y));draw.text((x,y-25),f"{flow['app_name']} / {flow['name']} / {screen['position']}",fill='black')
        name=f"{flow['app_name'].replace(' ','-')}-{flow['id'][:8]}-{start//4+1}.jpg"
        sheet.save(dest/name,quality=92)
        manifest.append({'sheet':name,'flow':flow['name'],'app':flow['app_name'],'positions':[s['position'] for s in screens[start:start+4]],'url':flow['mobbin_url']})
(dest/'manifest.json').write_text(json.dumps(manifest,indent=2))
print(json.dumps(manifest,indent=2));print('Downloaded screens:',len(jobs))
