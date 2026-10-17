// Reproducible source/geometry verification. No browser, server, or app execution.
// Usage: bundled Node outputs/verify-kineo-pass3a.cjs
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const sharp=require('/Users/chiemerieonyeanusi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const dir=__dirname,html=fs.readFileSync(path.join(dir,'kineo-v1.1-canvas.html'),'utf8'),css=fs.readFileSync(path.join(dir,'kineo-tokens.css'),'utf8');
const embedded=html.match(/<style id="kineo-v11-tokens">\n([\s\S]*?)\n<\/style>/)[1];
assert.equal(embedded,css.trimEnd(),'Embedded token stylesheet must match disk');
const script=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('const root='));
new Function(script);
assert(!/\.orb\b|\.curve\b|icon\('accessibility'\)/.test(html),'Obsolete media placeholders remain');
const prefix=script.slice(script.indexOf('const root='),script.indexOf('const groups='));
const art=vm.runInNewContext(prefix+'\n;({screens,welcomePreviewSvg,areaEmblemSvg,movementStageSvg,timerArcSvg,heroContourSvg});',{document:{getElementById:()=>({})}});
assert.equal(art.screens.length,82);
assert.equal(new Set(art.screens.map(s=>s.id)).size,82);
for(const s of art.screens)for(const m of s.html.matchAll(/data-go="([^"]+)"/g))assert(art.screens.some(t=>t.id===m[1]),'Broken route: '+s.id+' -> '+m[1]);
const nodes=new Map(),storage=new Map(),documentEvents={},windowEvents={};
function node(id){if(!nodes.has(id))nodes.set(id,{value:'',textContent:'',innerHTML:'',hidden:false,disabled:false,attrs:{},handlers:{},style:{},dataset:{},classList:{toggle(){}},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,f){this.handlers[k]=f;},querySelector:node,querySelectorAll:()=>[]});return nodes.get(id);}
const root=node('root');
const sandbox={document:{getElementById:()=>root,addEventListener:(k,f)=>documentEvents[k]=f},window:{addEventListener:(k,f)=>windowEvents[k]=f},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},location:{href:'https://example.invalid/canvas',search:''},history:{replaceState:()=>{}},URL,URLSearchParams};
vm.runInNewContext(script,sandbox);
const select=node('#ks-variant');
for(const direction of ['editorial','sculptural','tactile']){
 select.value=direction;select.handlers.change();
 assert.equal(root.dataset.variant,direction);
 assert.equal(JSON.parse(storage.get('kineo.canvas.v11')).variant,direction);
}
for(const appearance of ['light','dark','system']){const s=node('#ks-theme');s.value=appearance;s.handlers.change();assert.equal(root.dataset.appearance,appearance);}
for(const s of art.screens){const select=node('#ks-screen');select.value=s.id;select.handlers.change();assert(node('#ks-stage').innerHTML.includes('screen-'+s.id));}
for(const [key,direction] of [['2','editorial'],['3','sculptural'],['1','tactile'],['ArrowLeft','sculptural'],['ArrowRight','tactile']]){
 documentEvents.keydown({key,target:{tagName:'BODY'},preventDefault(){}});assert.equal(root.dataset.variant,direction);
}
documentEvents.keydown({key:'2',target:{tagName:'INPUT'},preventDefault(){}});assert.equal(root.dataset.variant,'tactile');
node('#ks-device-chrome').handlers.click();assert(node('#ks-stage').innerHTML.includes('safe-area-only'));
node('#ks-device-chrome').handlers.click();assert(!node('#ks-stage').innerHTML.includes('safe-area-only'));
const declarations=body=>Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(m=>[m[1],m[2].trim()]));
function palette(direction,theme){
 let tokens={};
 for(const match of css.matchAll(/#kineo-studio\s*\{([^}]+)\}/g))Object.assign(tokens,declarations(match[1]));
 const re=new RegExp('#kineo-studio\\[data-variant="'+direction+'"\\]\\s*\\{([^}]+)\\}','g');
 for(const match of css.matchAll(re))Object.assign(tokens,declarations(match[1]));
 function resolve(value){value=value.replace(/light-dark\((#[\da-f]+),\s*(#[\da-f]+)\)/gi,(_,l,d)=>theme==='dark'?d:l);return value.replace(/var\((--[\w-]+)\)/g,(_,name)=>resolve(tokens[name]||'#777777'));}
 return Object.fromEntries(Object.entries(tokens).map(([k,v])=>[k,resolve(v)]));
}
const out=path.join(dir,'kineo-pass3a-proofs');fs.mkdirSync(out,{recursive:true});
const faces=['tactile','editorial','sculptural'],modes=['light','dark'];
const place=(svg,x,y,w,h)=>svg.replace('<svg ','<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" ');
const luminance=hex=>{const v=hex.slice(1).match(/../g).map(s=>parseInt(s,16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2];};
const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
async function main(){
 const reports=[];
 for(const direction of faces)for(const theme of modes){
  const colors=palette(direction,theme);
  for(const [fg,bg] of [['--ks-ink','--ks-bg'],['--ks-muted','--ks-bg'],['--ks-muted','--ks-surface'],['--ks-on','--ks-action'],['--ks-safety','--ks-safety-soft']])assert(contrast(colors[fg],colors[bg])>=4.5,direction+' '+theme+' contrast '+fg+' / '+bg);
  const drawings=place(art.welcomePreviewSvg(),12,48,322,196)+place(art.areaEmblemSvg('neck'),350,76,44,44)+place(art.areaEmblemSvg('upper'),350,132,44,44)+place(art.areaEmblemSvg('lower'),350,188,44,44)+place(art.movementStageSvg('neck','Neck'),408,48,290,180)+place(art.timerArcSvg(.3,'00:42','remaining · 1 minute planned'),700,60,290,164);
  const title=direction[0].toUpperCase()+direction.slice(1)+' / '+theme;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="270" viewBox="0 0 1000 270"><style>text{font-family:Helvetica,Arial,sans-serif;font-variant-numeric:tabular-nums}</style><rect width="1000" height="270" fill="'+colors['--ks-bg']+'"/><text x="24" y="28" fill="'+colors['--ks-ink']+'" font-size="14">'+title+'</text>'+drawings+'</svg>';
  svg=svg.replace(/var\((--[\w-]+)\)/g,(_,k)=>colors[k]||'#777777');
  fs.writeFileSync(path.join(out,direction+'-'+theme+'.svg'),svg);
  await sharp(Buffer.from(svg)).resize(2000,540).png().toFile(path.join(out,direction+'-'+theme+'.png'));
  reports.push({direction,theme,palette:colors});
 }
 for(const theme of modes){
  const colors=palette('tactile',theme);
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1086" height="280" viewBox="0 0 1086 280"><rect width="1086" height="280" fill="'+colors['--ks-bg']+'"/>'+['neck','upper','lower'].map((k,i)=>'<text x="'+(i*362+24)+'" y="24" fill="'+colors['--ks-ink']+'" font-family="Helvetica" font-size="14">'+k+'</text>'+place(art.movementStageSvg(k,k),i*362,40,362,224)).join('')+'</svg>';
  svg=svg.replace(/var\((--[\w-]+)\)/g,(_,k)=>colors[k]||'#777777');
  await sharp(Buffer.from(svg)).resize(2172,560).png().toFile(path.join(out,'stages-'+theme+'.png'));
  const contour='<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300" viewBox="0 0 200 300" color="'+colors['--ks-ink']+'"><rect width="200" height="300" fill="'+colors['--ks-soft']+'"/>'+place(art.heroContourSvg(),20,20,160,260)+'</svg>';
  await sharp(Buffer.from(contour)).resize(400,600).png().toFile(path.join(out,'contour-'+theme+'.png'));
 }
 // Each generated inline drawing must parse independently with no external assets.
 const unique=new Set(art.screens.flatMap(s=>[...s.html.matchAll(/<svg\b[\s\S]*?<\/svg>/g)].map(m=>m[0])));
 const colors=palette('tactile','light');
 for(const svg of unique){assert(!/\b(?:href|xlink:href)=["']https?:/.test(svg));await sharp(Buffer.from(svg.replace(/var\((--[\w-]+)\)/g,(_,k)=>colors[k]||'#777777'))).metadata();}
 console.log(JSON.stringify({screens:82,routes:'valid',directions:'all three wired and persisted; keyboard and form-input guards pass',appearances:'all three wired',deviceChrome:'both modes wired',contrast:'core text, CTA and safety pairs >= 4.5 across six palettes',uniqueSvgDrawings:unique.size,css:'embedded copy matches',proofs:out,limitation:'Source and SVG checks only. Full browser layout not verified.'},null,2));
}
main().catch(e=>{console.error(e);process.exitCode=1;});
