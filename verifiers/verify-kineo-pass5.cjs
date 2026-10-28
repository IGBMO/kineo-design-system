// Pass 5: deterministic structural/state checks + exact sRGB math; NOT a browser audit.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto'),cp=require('node:child_process');
const canvas=path.join(__dirname,'kineo-v1.1-canvas.html'),tokens=path.join(__dirname,'kineo-tokens.css');
const html=fs.readFileSync(canvas,'utf8'),css=fs.readFileSync(tokens,'utf8');
const script=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('const root='));
function harness(search=''){
 const nodes=new Map(),storage=new Map(),events={};
 function node(id){if(!nodes.has(id))nodes.set(id,{value:'',innerHTML:'',textContent:'',hidden:false,disabled:false,attrs:{},dataset:{},style:{},handlers:{},classList:{toggle(){}},setAttribute(k,v){this.attrs[k]=v;},focus(){},addEventListener(k,f){this.handlers[k]=f;},querySelector:node,querySelectorAll:()=>[]});return nodes.get(id);}
 const root=node('root'),win={addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){}})};
 const sandbox={document:{getElementById:()=>root,addEventListener:(k,f)=>events[k]=f},window:win,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},location:{href:'https://example.invalid/canvas'+search,search},history:{replaceState(){}},URL,URLSearchParams};
 const seam='globalThis.api={screens,phone,go,render,applySaved,applyTextStress,stressFixture,mountLiveTimer,getTimer:()=>liveTimer,getState:()=>({stress,selected,appearance,variant}),setFixture:(id,v,t,m)=>{selected=id;variant=v;appearance=t;stress=m;render();}};';
 vm.runInNewContext(script.replace(/\n\}\)\(\);/,'\n'+seam+'\n})();'),sandbox);
 return {api:sandbox.api,node,root,storage,sandbox,events};
}
const declarations=body=>Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(m=>[m[1],m[2].trim()]));
function palette(direction,theme){
 let p={};
 for(const m of css.matchAll(/#kineo-studio\s*\{([^}]+)\}/g))Object.assign(p,declarations(m[1]));
 for(const m of css.matchAll(new RegExp('#kineo-studio\\[data-variant="'+direction+'"\\]\\s*\\{([^}]+)\\}','g')))Object.assign(p,declarations(m[1]));
 const resolve=v=>v.replace(/light-dark\((#[\da-f]+),\s*(#[\da-f]+)\)/gi,(_,l,d)=>theme==='dark'?d:l).replace(/var\((--[\w-]+)\)/g,(_,k)=>resolve(p[k]));
 return Object.fromEntries(Object.entries(p).filter(([,v])=>/^light-dark\(#[\da-f]+,\s*#[\da-f]+\)$/i.test(v)).map(([k,v])=>[k,resolve(v)]));
}
function luminance(hex){assert(/^#[\da-f]{6}$/i.test(hex),'Expected opaque 6-digit sRGB: '+hex);const c=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2];}
function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
function contrastMatrix(){
 const pairs=[];for(const a of ['ink','muted','link'])for(const b of ['bg','surface','soft'])pairs.push([a,b,4.5]);
 pairs.push(['on','action',4.5],['safety','safety-soft',4.5],['safety','bg',4.5],['warnink','warn',4.5],['red','bg',4.5],['red','surface',4.5]);
 for(const a of ['muted','selection'])for(const b of ['soft','surface'])pairs.push([a,b,3]);
 // Also measure notice (warn background), disabled controls, input placeholders and focus canvas.
 pairs.push(['safety','warn',4.5],['ink','bg',3],['ink','soft',3],['ink','surface',3]);
 const rows=[];
 for(const direction of ['tactile','editorial','sculptural'])for(const theme of ['light','dark']){
  const p=palette(direction,theme);
  for(const [a,b,min]of pairs)rows.push({direction,theme,pair:a+' / '+b,fg:p['--ks-'+a],bg:p['--ks-'+b],min,ratio:contrast(p['--ks-'+a],p['--ks-'+b])});
  // Resolve the actual .hero/.hero .btn declarations rather than assuming global palette.
  for(const selector of ['.hero','.hero .btn']){
   let props={};
   const patterns=[new RegExp('#kineo-studio '+selector.replaceAll('.','\\.').replaceAll(' ','\\s+')+'\\s*\\{([^}]+)\\}','g'),new RegExp('#kineo-studio\\[data-variant="'+direction+'"\\] \\.phone '+selector.replaceAll('.','\\.').replaceAll(' ','\\s+')+'\\s*\\{([^}]+)\\}','g')];
   for(const re of patterns)for(const m of css.matchAll(re))for(const [,k,v]of m[1].matchAll(/(?:^|;)\s*(color|background):\s*([^;]+)/g))props[k]=v.trim();
   const resolve=v=>v.replace(/light-dark\((#[\da-f]+),\s*(#[\da-f]+)\)/gi,(_,l,d)=>theme==='dark'?d:l).replace(/var\((--[\w-]+)\)/g,(_,k)=>p[k]);
   const fg=resolve(props.color),bg=resolve(props.background);
   rows.push({direction,theme,pair:selector==='.'?'hero':selector,fg,bg,min:4.5,ratio:contrast(fg,bg)});
  }
 }
 return rows;
}
// Minimal tokenizer for this generated markup, not an HTML browser or axe substitute.
function tree(markup){
 const root={tag:'root',attrs:{},children:[]},stack=[root];
 for(const m of markup.matchAll(/<!--[\s\S]*?-->|<\/?[A-Za-z][^>]*>|[^<]+/g)){
  const t=m[0];if(t.startsWith('<!--'))continue;
  if(t.startsWith('</')){const tag=t.slice(2,-1).trim();assert.equal(stack.at(-1).tag,tag,'Unbalanced '+tag);stack.pop();}
  else if(t.startsWith('<')){
   const tag=t.match(/^<([\w-]+)/)[1],attrs={};
   for(const [,k,v]of t.matchAll(/([\w:-]+)="([^"]*)"/g))attrs[k]=v;
   const n={tag,attrs,children:[],parent:stack.at(-1)};stack.at(-1).children.push(n);
   if(!/\/>$/.test(t)&&!['input','br','hr','meta','link','img','source','wbr'].includes(tag))stack.push(n);
  }else stack.at(-1).children.push({tag:'#text',text:t,children:[]});
 }
 assert.equal(stack.length,1,'Unclosed elements');return root;
}
const flatten=n=>[n,...n.children.flatMap(flatten)];
const plain=n=>n.text||n.children.map(plain).join('');
function semantics(markup,id){
 const nodes=flatten(tree(markup)),ids=new Map();
 for(const n of nodes)if(n.attrs?.id){assert(!ids.has(n.attrs.id),id+' duplicate ID '+n.attrs.id);ids.set(n.attrs.id,n);}
 assert.equal(nodes.filter(n=>n.tag==='h1').length,1,id+' exactly one h1');
 for(const n of nodes){
  const a=n.attrs||{};
  for(const k of ['aria-labelledby','aria-describedby'])if(a[k])for(const target of a[k].split(/\s+/))assert(ids.has(target),id+' unresolved '+k+' '+target);
  for(const k of ['aria-hidden','aria-pressed','aria-expanded','aria-disabled','aria-invalid'])if(a[k])assert(['true','false','mixed','grammar','spelling'].includes(a[k]),id+' invalid '+k);
  if(a.tabindex)assert(Number(a.tabindex)<=0);
  if(a['aria-live'])assert(['polite','assertive','off'].includes(a['aria-live']));
  if(n.tag==='button'||n.tag==='summary')assert((a['aria-label']||plain(n)).trim().length,id+' unnamed '+n.tag);
  if(n.tag==='input'){let p=n.parent;while(p&&p.tag!=='label')p=p.parent;assert(p||a['aria-label']||(a.id&&nodes.some(x=>x.tag==='label'&&x.attrs.for===a.id)),id+' unlabeled input');}
  if(n.tag==='svg')assert(a['aria-hidden']==='true'||(a.role==='img'&&a['aria-label']),id+' unnamed SVG');
  if(a.role==='progressbar')assert(Number(a['aria-valuenow'])>=Number(a['aria-valuemin'])&&Number(a['aria-valuenow'])<=Number(a['aria-valuemax']));
 }
 return nodes;
}
function productionGuard(){
 const cwd='/Users/chiemerieonyeanusi/Documents/Codex/Kineo-working/kineo',env={...process.env,GIT_OPTIONAL_LOCKS:'0'};
 const files=cp.execFileSync('git',['ls-files','--cached','--others','--exclude-standard','-z'],{cwd,env,encoding:'utf8'}).split('\0').filter(Boolean);
 const manifest=files.map(f=>[f,fs.existsSync(path.join(cwd,f))?crypto.createHash('sha256').update(fs.readFileSync(path.join(cwd,f))).digest('hex'):'missing']);
 const digest=crypto.createHash('sha256').update(JSON.stringify(manifest)).digest('hex');
 assert.equal(files.length,338);assert.equal(digest,'86315c4d862f6ecc61fa8866c410774c213114f5674af4142905399dc9de15c1');
 return {files:files.length,digest,status:cp.execFileSync('git',['status','--short'],{cwd,env,encoding:'utf8'})};
}
function main(){
 assert.equal(html.match(/<style id="kineo-v11-tokens">\n([\s\S]*?)\n<\/style>/)[1],css.trimEnd());
 const {api,node,root,storage,sandbox,events}=harness(),modes=['default','mini','compact','large-text','rtl','long-copy'];
 const shortcuts=node('#ks-shortcuts');shortcuts.handlers.click();assert.equal(shortcuts.attrs['aria-pressed'],'false');assert.equal(JSON.parse(storage.get('kineo.canvas.v11')).shortcutsEnabled,false);const beforeShortcut=api.getState().variant;events.keydown({key:'2',target:{tagName:'BODY'},preventDefault(){throw Error('Disabled shortcut intercepted input');}});assert.equal(api.getState().variant,beforeShortcut);shortcuts.handlers.click();
 assert.equal(api.screens.length,82);assert.equal(new Set(api.screens.map(s=>s.group)).size,10);
 const valid=new Set(api.screens.map(s=>s.id));let compositions=0;
 for(const variant of ['tactile','editorial','sculptural'])for(const theme of ['light','dark'])for(const mode of modes)for(const s of api.screens){
  api.setFixture(s.id,variant,theme,mode);const f=node('#ks-stage').innerHTML;
  semantics(f,s.id);
  assert(!/class="panel\s*"|<div class="eyebrow">|<button type="button" class="choice|arrow-up-right|arrow-down-right|class="metricpair"/.test(f));
  for(const m of f.matchAll(/(?:data-go|data-next)="([^"]+)"/g))assert(valid.has(m[1]),s.id+' route '+m[1]);
  const count=(f.match(/class="(?:plan-focal|panel focal|panel soft|hero|safety-focal)"/g)||[]).length;assert(count<=1,s.id+' stacked focal surfaces');
  if(['history','area-history','back-history'].includes(s.id))assert(f.includes('class="history-timeline"'));
  if(mode==='rtl')assert(f.includes('dir="rtl"'));else assert(f.includes('dir="ltr"'));
  if(['saving','loading'].includes(s.id))assert(f.includes('role="status" aria-live="polite"'));
  if(['today','ready','today-paused','today-done'].includes(s.id)){assert(f.includes('class="rhythm"'));assert(f.includes('class="focus-summary"'));}
  if(mode==='large-text'&&f.includes('class="action-zone"'))assert(f.indexOf('class="action-zone"')<f.indexOf('gradient-blur bottom'),'Actions join content before bottom chrome');
  if(mode==='long-copy'&&['today','ready','plan','standard','balanced','checkin','player','player-done','transition','player-back','history'].includes(s.id))assert(f.includes('Extended cervical')||f.includes(api.stressFixture.question));
  compositions++;
 }
 for(const mode of modes){const s=node('#ks-stress');s.value=mode;s.handlers.change();assert.equal(root.dataset.stress,mode);assert.equal(JSON.parse(storage.get('kineo.canvas.v11')).stress,mode);api.applySaved({privateContent:{stress:mode}});assert.equal(api.getState().stress,mode);}
 api.applySaved({privateContent:{stress:'invalid'}});assert.equal(api.getState().stress,'default');
 const exported=harness('?export=true');assert.equal(exported.root.dataset.export,'true');assert(exported.sandbox.window.kineoReview);
 exported.sandbox.window.requestAnimationFrame=()=>{throw Error('Export must never start timers');};exported.sandbox.window.kineoReview.show('player');assert.equal(exported.api.getTimer(),null);
 // Real 2x sizing with read-before-write; no cumulative inheritance on repeated calls.
 const textNodes=[{namespaceURI:'http://www.w3.org/1999/xhtml',dataset:{},style:{fontSize:''}},{namespaceURI:'http://www.w3.org/1999/xhtml',dataset:{},style:{fontSize:'24px'}}];
 const original=root.querySelectorAll;root.querySelectorAll=()=>textNodes;sandbox.getComputedStyle=el=>({fontSize:el.style.fontSize||'16px'});
 api.applySaved({privateContent:{stress:'large-text'}});api.applyTextStress();assert.deepEqual(textNodes.map(x=>x.style.fontSize),['32px','48px']);api.applyTextStress();assert.deepEqual(textNodes.map(x=>x.style.fontSize),['32px','48px']);
 api.applySaved({privateContent:{stress:'default'}});api.applyTextStress();assert.deepEqual(textNodes.map(x=>x.style.fontSize),['','24px']);root.querySelectorAll=original;
 for(const snippet of ['width: 375px; height: 812px','width: 320px; height: 694px','min-height: 55%','[data-export="true"] .phone .timer-controls','min-height: 60px','width: 44px; height: 44px','min-height: 52px','prefers-reduced-motion: reduce','prefers-reduced-transparency: reduce','scroll-margin-block: 20px'])assert(css.includes(snippet),snippet);
 assert(!/maximum-scale=1|user-scalable=no|text-overflow:\s*ellipsis/.test(html));assert(html.includes('width:44px'));assert(html.includes('class="skip-preview"'));
 const rows=contrastMatrix();for(const r of rows)assert(r.ratio>=r.min,JSON.stringify(r));
 // Pass 5K: declared opaque tab surfaces, in addition to the unchanged 150-pair matrix.
 // This checks source math only; axe and actual layer compositing require Pass 5L.
 const lens=css.match(/#kineo-studio\[data-variant="tactile"\] \.phone \.tabs \{ --ks-tab-lens: light-dark\((#[\da-f]+),(#[\da-f]+)\)/i);
 assert(lens,'Tactile lens must declare opaque theme fills');
 assert(css.includes('.phone .tabs::before { content: none; display: none; }'));
 assert(css.includes('.phone .tabs button.active { background-color: var(--ks-tab-lens); }'));
 const tabContrast=[];
 for(const direction of ['tactile','editorial','sculptural'])for(const theme of ['light','dark']){
  const p=palette(direction,theme),track=p[direction==='editorial'?'--ks-bg':'--ks-soft'];
  const selected=direction==='tactile'?lens[theme==='dark'?2:1]:direction==='editorial'?track:p['--ks-surface'];
  for(const [state,fg,bg] of [['inactive',p['--ks-muted'],track],['active',p['--ks-tab-active'],selected]]){
   const r={direction,theme,state,fg,bg,ratio:contrast(fg,bg)};assert(r.ratio>=4.5,JSON.stringify(r));tabContrast.push(r);
  }
 }
 const production=productionGuard();
 const report={result:'PASS — source/state/math only',screens:82,collections:10,compositions,contrastPairs:rows.length,minText:Math.min(...rows.filter(r=>r.min===4.5).map(r=>r.ratio)),minUI:Math.min(...rows.filter(r=>r.min===3).map(r=>r.ratio)),declaredTabContrastPairs:tabContrast.length,minDeclaredTabContrast:Math.min(...tabContrast.map(r=>r.ratio)),production,contrast:rows,tabContrast,notVerified:['Browser overflow, computed targets and rendered compositing','Axe incomplete count after the Pass 5K tab structure change','Keyboard/VoiceOver/device behavior','PNG export and dimensions','Visual scores and motion feel']};
 if(process.argv.includes('--json'))console.log(JSON.stringify(report,null,2));
 else console.log(JSON.stringify({...report,contrast:'Use --json for all ratios'},null,2));
 return report;
}
module.exports={harness,palette,contrast,contrastMatrix,semantics,productionGuard,main};
if(require.main===module)main();
