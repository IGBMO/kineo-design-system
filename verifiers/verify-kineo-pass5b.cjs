// Final evidence integrity check. Does not substitute for running the browser audits.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),vm=require('node:vm'),{execFileSync}=require('node:child_process');
const sharp=require('/Users/chiemerieonyeanusi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const {productionGuard}=require('./verify-kineo-pass5.cjs');
const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8'),json=n=>JSON.parse(read(n)),hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
async function main(){
 const source=read('kineo-v1.1-canvas.html'),css=read('kineo-tokens.css'),report=json('kineo-pass5-browser-results.json'),axe=json('kineo-pass5b-axe-results.json'),reflow=json('kineo-pass5b-reflow.json');
 assert.equal(source.match(/<style id="kineo-v11-tokens">([\s\S]*?)<\/style>/)[1].trim(),css.trim());
 assert.equal(report.sourceSHA256,hash(path.join(__dirname,'kineo-v1.1-canvas.html')),'Browser evidence must match final source');
 assert.equal(report.stylesheetSHA256,hash(path.join(__dirname,'kineo-tokens.css')),'Browser evidence must match final stylesheet');
 assert.equal(report.audits.length,2952);assert.equal(new Set(report.audits.map(a=>[a.id,a.direction,a.theme,a.mode].join('/'))).size,2952);
 assert.equal(report.failedAudits,0);assert(report.audits.every(a=>a.issues.length===0));assert.equal(report.errors.length,0);
 let firstFoldChecks=0;
 if(report.firstFold?.path==='kineo-pass5f-clearance.json'){
  const clearance=json('kineo-pass5f-clearance.json');assert.equal(clearance.length,66);
  assert.equal(new Set(clearance.map(m=>[m.id,m.direction,m.theme].join('/'))).size,66);
  for(const m of clearance){
   assert(m.width===402&&m.height===874&&m.scrollTop===0);
   if(['plan','standard','balanced'].includes(m.id))assert(m.step3Clearance>=24&&m.step5FadeOverlap>0&&m.step5Visible&&m.hasBottomFade&&Number(m.bottomFadeOpacity)===1);
   else if(m.id==='history')assert(m.gridClearance>=0&&m.scrollHeight<=m.clientHeight&&!m.hasBottomFade);
   else if(m.id==='change-areas')assert(m.noticeClearance>=12);
   else assert(m.scrollHeight<=m.clientHeight&&((m.id==='last-step'||m.id==='transition')?m.controlsClearance===null:m.controlsClearance>=12));
  }
  firstFoldChecks=clearance.length;
 }
 assert.equal(axe.results.length,492);assert(axe.results.every(a=>a.violations.length===0));
 assert(axe.results.reduce((n,a)=>n+a.incomplete.length,0)<=60,'Axe incomplete ceiling exceeded; do not suppress unresolved checks');
 assert.equal(reflow.length,82);assert(reflow.every(a=>a.viewport===320&&a.pageWidth<=320&&a.scrollWidth<=a.contentWidth));
 assert.equal(report.pngs.length,200);assert.equal(report.pngs.filter(p=>p.kind==='main').length,164);assert.equal(report.pngs.filter(p=>p.kind==='comparison').length,36);
 for(const p of report.pngs){const m=await sharp(p.path).metadata();assert.equal(m.width,804);assert.equal(m.height,1748);assert(fs.statSync(p.path).size>0);assert.equal(hash(p.path),p.sha256);assert.equal(p.stable,true);}
 // Regression: CSS zoom must not double the footer offset used by the blur ramp.
 const sync=source.match(/function syncScrollEdges\(\)\{[\s\S]*?\}\nfunction render/)[0].replace(/\nfunction render$/,'');
 for(const scale of [1,2]){let inset;const content={getBoundingClientRect:()=>({bottom:789*scale}),scrollTop:0,clientHeight:729,scrollHeight:1000};const phone={offsetHeight:874,getBoundingClientRect:()=>({height:874*scale,bottom:874*scale}),querySelector:()=>content,style:{setProperty:(_,v)=>inset=v},classList:{toggle:()=>{}}};vm.runInNewContext(sync+';syncScrollEdges();',{root:{querySelectorAll:()=>[phone]}});assert.equal(inset,'85px');}
 assert(css.includes('.gradient-blur { position: absolute; left: 0; right: 0; height: 32px;'));
 assert(source.includes("...activeRoutineScreens,'paused','change-areas'"));
 const regressions=[];for(const pass of ['3a','3b','3c','4','5']){const result=JSON.parse(execFileSync(process.execPath,[path.join(__dirname,'verify-kineo-pass'+pass+'.cjs')],{encoding:'utf8'}));regressions.push({pass,result});}
 const final={createdAt:new Date().toISOString(),result:'PASS — exported-file and rendered-evidence integrity; not consumer/device sign-off',renderedAudits:2952,firstFoldChecks,axeAudits:492,axeViolations:0,axeIncomplete:axe.results.reduce((n,a)=>n+a.incomplete.length,0),actual320pxRoutes:82,mainPNGs:164,comparisonPNGs:36,stableCaptures:200,sourceSHA256:report.sourceSHA256,stylesheetSHA256:report.stylesheetSHA256,production:productionGuard(),regressions};
 fs.writeFileSync(path.join(__dirname,'kineo-pass5b-verification.json'),JSON.stringify(final,null,2)+'\n');console.log(JSON.stringify({...final,regressions:regressions.map(r=>r.pass+' PASS')},null,2));
}
main().catch(e=>{console.error(e);process.exitCode=1});
