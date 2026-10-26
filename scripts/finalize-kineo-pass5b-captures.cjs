const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const sharp=require('/Users/chiemerieonyeanusi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const {productionGuard}=require('./verify-kineo-pass5.cjs');
const root=path.join(__dirname,'kineo-pass5-variant-proofs');
const items=JSON.parse(fs.readFileSync(path.join(root,'native-jpeg/manifest.json')));
const required=[1,11,13,16,19,25,27,31,36,38,47,48,52,53,58,69,82];
const delta=process.argv.includes('--delta');
const deltaPass=process.argv.find(a=>a.startsWith('--delta-pass='))?.split('=')[1]||'5D';
async function main(){
 if(items.length!==200)throw Error('Need 200 captures');const pngs=[];
 for(const item of items){
  const input=await sharp(item.jpegPath).metadata();if(input.width!==804||input.height!==1748)throw Error('Bad original geometry '+item.jpegPath);
  const destination=item.kind==='main'?path.join('/Users/chiemerieonyeanusi/Pictures/Kineo-frontend/after/v1.1',item.theme,item.slug+'.png'):path.join(root,item.direction+' '+item.slug+'.png');
  fs.mkdirSync(path.dirname(destination),{recursive:true});
  if(!process.argv.includes('--manifest-only')&&(!delta||item.pass===deltaPass))await sharp(item.jpegPath).png().toFile(destination);
  const meta=await sharp(destination).metadata(),bytes=fs.statSync(destination).size;
  if(meta.width!==804||meta.height!==1748||!bytes)throw Error('Invalid PNG');
  pngs.push({...item,path:destination,width:meta.width,height:meta.height,bytes,sha256:crypto.createHash('sha256').update(fs.readFileSync(destination)).digest('hex')});
 }
 const selected=pngs.filter(p=>p.kind==='main'&&required.includes(p.index)).concat(pngs.filter(p=>p.kind==='comparison'));
 const sheets=[];
 for(let offset=0;offset<selected.length;offset+=6){
  const batch=selected.slice(offset,offset+6),overlays=[];
  for(let i=0;i<batch.length;i++){
   const p=batch[i],left=(i%3)*412,top=Math.floor(i/3)*914;
   overlays.push({input:await sharp(p.path).resize(402,874).toBuffer(),left,top:top+32});
   const label=p.kind+' '+p.direction+' '+p.index+' '+p.theme;
   overlays.push({input:Buffer.from('<svg width="402" height="32"><text x="8" y="22" font-size="15" fill="white">'+label+'</text></svg>'),left,top});
  }
  const out=path.join(root,'inspection-'+String(offset/6+1).padStart(2,'0')+'.jpg');
  await sharp({create:{width:1236,height:Math.ceil(batch.length/3)*914,channels:3,background:'#303630'}}).composite(overlays).jpeg({quality:92}).toFile(out);
  sheets.push({path:out,items:batch.map(p=>({path:p.path,id:p.id,direction:p.direction,theme:p.theme}))});
 }
 const reportPath=path.join(__dirname,'kineo-pass5-browser-results.json'),report=JSON.parse(fs.readFileSync(reportPath));
 Object.assign(report,{pngs,mainPNGCount:pngs.filter(p=>p.kind==='main').length,comparisonPNGCount:pngs.filter(p=>p.kind==='comparison').length,captureMethod:'Native IAB JPEG screenshots of the actual 402×874 layout rendered at CSS zoom:2 (804×1748). JPEG decoded and encoded as PNG with no image resizing; not lossless-source PNG and not native-device evidence.',inspectionSheets:sheets,productionAfter:productionGuard()});
 fs.writeFileSync(reportPath,JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify({main:report.mainPNGCount,comparison:report.comparisonPNGCount,inspectionSheets:sheets.map(s=>s.path),production:report.productionAfter.digest},null,2));
}
main().catch(e=>{console.error(e);process.exitCode=1});
