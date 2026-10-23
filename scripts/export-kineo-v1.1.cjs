#!/usr/bin/env node
/**
 * Kineo Pass 5 local exporter. No server, production writes, network fetches or fake images.
 * Default: 164 tactile PNGs + 36 direction proofs + 2,952 rendered stress audits.
 * Requires Node, Playwright, sharp, and installed Chrome (or Playwright Chromium).
 * --channel=chrome | --channel=chromium; --export-only skips lengthy browser stress audit.
 * --overwrite replaces ONLY the known v1.1 output filenames, never b4 or v1.
 */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{pathToFileURL}=require('node:url');
const runtime='/Users/chiemerieonyeanusi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules';
function dependency(name){try{return require(name);}catch{return require(path.join(runtime,name));}}
const {chromium}=dependency('playwright'),sharp=dependency('sharp'),{productionGuard,contrastMatrix}=require('./verify-kineo-pass5.cjs');
const source=path.join(__dirname,'kineo-v1.1-canvas.html'),destination='/Users/chiemerieonyeanusi/Pictures/Kineo-frontend/after/v1.1';
const proofs=path.join(__dirname,'kineo-pass5-variant-proofs'),overwrite=process.argv.includes('--overwrite');
const directions=['tactile','editorial','sculptural'],themes=['light','dark'],modes=['default','mini','compact','large-text','rtl','long-copy'];
const proofIds=['welcome','areas','today','standard','player-done','history'];
const requestedInspections=[1,11,13,16,19,25,27,31,36,38,47,48,52,53,58,69,82];
function fileName(s,theme){return String(s.index).padStart(2,'0')+' '+s.name.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ')+' '+theme+'.png';}
function hash(p){return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');}
async function inspect(page){
 return page.locator('.phone').evaluate(phone=>{
  const visible=e=>!!e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none';
  const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};};
  const issues=[],content=phone.querySelector('.content'),body=rect(content),frame=rect(phone);
  const controls=[...phone.querySelectorAll('button,input,select,summary,a[href]')].filter(visible);
  for(const el of controls){
   const r=rect(el),label=el.getAttribute('aria-label')||el.textContent.trim()||el.name;
   let min=el.matches('input[type=radio],input[type=checkbox]')?60:el.matches('.btn:not(.quiet),.seg button')?52:44;
   if(r.w<43.5||r.h<min-.5)issues.push({kind:'target',label,w:r.w,h:r.h,minHeight:min});
  }
  for(const el of phone.querySelectorAll('.content *,.action-zone *,.tabs *')){
   if(!visible(el)||el.namespaceURI==='http://www.w3.org/2000/svg'||el.closest('svg')||el.classList.contains('sr-only')||el.matches('input[type=radio],input[type=checkbox]'))continue;
   const r=rect(el);if(!r.w||!r.h)continue;
   // A clipped, aria-hidden decorative SVG can deliberately bleed beyond a card.
   // Exempt only that parent's scroll extent; every content descendant is still checked.
   const decorativeBleed=getComputedStyle(el).overflowX==='hidden'&&[...el.children].some(c=>c.matches('svg[aria-hidden="true"]')&&(rect(c).x<r.x||rect(c).x+rect(c).w>r.x+r.w))&&[...el.children].filter(c=>!c.matches('svg[aria-hidden="true"]')).every(c=>rect(c).x>=r.x-1&&rect(c).x+rect(c).w<=r.x+r.w+1);
   if(!decorativeBleed&&el.clientWidth>0&&el.scrollWidth>el.clientWidth+2&&!['auto','scroll'].includes(getComputedStyle(el).overflowX))issues.push({kind:'horizontal-overflow',element:el.className||el.tagName,text:el.textContent.slice(0,90),excess:el.scrollWidth-el.clientWidth});
   if(r.x<frame.x-1||r.x+r.w>frame.x+frame.w+1)issues.push({kind:'outside-phone',element:el.className||el.tagName,text:el.textContent.slice(0,90)});
  }
  if(phone.closest('[data-stress="large-text"]')&&body.h<frame.h*.55-1)issues.push({kind:'content-height',actual:body.h,minimum:frame.h*.55});
  const names=controls.filter(e=>!e.getAttribute('aria-label')&&!e.textContent.trim()&&!e.closest('label')&&!e.labels?.length).map(e=>e.outerHTML.slice(0,180));
  if(names.length)issues.push({kind:'accessible-names',elements:names});
  if(phone.querySelectorAll('h1').length!==1)issues.push({kind:'heading-count'});
  const colors=[];
  function rgb(s){const v=s.match(/[\d.]+/g)?.map(Number);return v?.length>=3?v:null;}
  function lum(c){const v=c.slice(0,3).map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);return v[0]*.2126+v[1]*.7152+v[2]*.0722;}
  const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
  for(const el of phone.querySelectorAll('h1,h2,h3,p,.btn,.radio-choice strong,.radio-choice small,.row b,.row small,.textlink,.tabs button')){
   if(!visible(el)||el.matches(':disabled')||!el.textContent.trim())continue;
   let parent=el,bg=null;while(parent&&parent!==phone.parentElement){const v=rgb(getComputedStyle(parent).backgroundColor);if(v&&(v.length<4||v[3]>=.99)){bg=v;break;}parent=parent.parentElement;}
   const fg=rgb(getComputedStyle(el).color);if(!fg||!bg){issues.push({kind:'contrast-unresolved',text:el.textContent.slice(0,80)});continue;}
   const value=ratio(fg,bg);colors.push(value);if(value<4.5)issues.push({kind:'rendered-contrast',text:el.textContent.slice(0,80),ratio:value});
  }
  return {width:frame.w,height:frame.h,contentHeight:body.h,controls:controls.length,minimumOpaqueContrast:colors.length?Math.min(...colors):null,issues};
 });
}
async function main(){
 const productionBefore=productionGuard();
 const args=process.argv.find(x=>x.startsWith('--channel='));
 const channel=args?args.split('=')[1]:fs.existsSync('/Applications/Google Chrome.app')?'chrome':'chromium';
 if(!['chrome','chromium'].includes(channel))throw Error('Choose --channel=chrome or --channel=chromium');
 // No output folders or captures are created until a real browser successfully launches.
 const launchDirectory=fs.mkdtempSync('/tmp/kineo-pass5-chrome-');
 const launchArgs=[
  '--no-sandbox','--disable-setuid-sandbox','--disable-crash-reporter',
  '--disable-breakpad','--no-crashpad','--disable-gpu','--disable-dev-shm-usage',
  '--disable-background-networking','--disable-extensions','--no-first-run',
  '--no-default-browser-check','--allow-file-access-from-files',
 ];
 console.log('Browser launch: '+channel+'; temporary directory: '+launchDirectory);
 const browser=await chromium.launch({headless:true,args:launchArgs,
  env:{...process.env,TMPDIR:launchDirectory},
  ...(channel==='chrome'?{channel:'chrome'}:{})});
 const report={createdAt:new Date().toISOString(),sourceSHA256:hash(source),stylesheetSHA256:hash(path.join(__dirname,'kineo-tokens.css')),productionBefore,channel,viewport:{width:1100,height:1100,deviceScaleFactor:2},pngs:[],audits:[],errors:[],manualInspection:'PENDING — these automated results do not prove visual or device sign-off'};
 try{
  const context=await browser.newContext({viewport:{width:1100,height:1100},deviceScaleFactor:2,reducedMotion:'reduce'});
  const page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));
  // Self-contained local canvas; fail rather than silently fetching new assets.
  await page.route(/^https?:\/\//,route=>route.abort());
  await page.goto(pathToFileURL(source).href+'?export=true&screen=welcome&appearance=light&__variant=tactile&stress=default',{waitUntil:'load'});
  await page.waitForFunction(()=>!!window.kineoReview);
  await page.evaluate(()=>document.fonts.ready);
  const screens=await page.evaluate(()=>window.kineoReview.screens);
  if(screens.length!==82)throw Error('Expected 82 screens');
  const expected=[];
  for(const theme of themes)for(const screen of screens)expected.push({screen,theme,direction:'tactile',path:path.join(destination,theme,fileName(screen,theme)),kind:'main'});
  // Six screens × three directions × two appearances = 36 (12 per direction).
  for(const direction of directions)for(const theme of themes)for(const screen of screens.filter(s=>proofIds.includes(s.id)))expected.push({screen,theme,direction,path:path.join(proofs,direction+' '+fileName(screen,theme)),kind:'comparison'});
  if(!overwrite){const exists=expected.filter(e=>fs.existsSync(e.path));if(exists.length)throw Error('Existing v1.1 files: '+exists.length+'. Review them, then explicitly rerun with --overwrite if replacement is intended.');}
  for(const dir of [path.join(destination,'light'),path.join(destination,'dark'),proofs])fs.mkdirSync(dir,{recursive:true});
  async function show(screen,theme,direction,mode='default'){
   await page.evaluate(({id,theme,direction,mode})=>window.kineoReview.show(id,theme,direction,mode),{id:screen.id,theme,direction,mode});
   await page.evaluate(()=>document.fonts.ready);
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   await page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.effect?.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{}))));
   if(await page.locator('.phone').count()!==1)throw Error('Expected one focused phone');
   if(await page.locator('.phone [data-lucide]').count()===0&&await page.locator('.phone svg').count()===0)throw Error('No SVG assets');
  }
  for(const item of expected){
   await show(item.screen,item.theme,item.direction);
   const box=await page.locator('.phone').boundingBox();
   if(Math.abs(box.width-402)>.01||Math.abs(box.height-874)>.01)throw Error('Reference frame not exactly 402×874: '+JSON.stringify(box));
   await page.locator('.phone').screenshot({path:item.path,animations:'disabled',scale:'device'});
   const meta=await sharp(item.path).metadata(),size=fs.statSync(item.path).size;
   if(!size||meta.width!==804||meta.height!==1748)throw Error('Invalid PNG dimensions '+item.path);
   report.pngs.push({path:item.path,id:item.screen.id,index:item.screen.index,theme:item.theme,direction:item.direction,kind:item.kind,width:meta.width,height:meta.height,bytes:size,sha256:hash(item.path)});
   if(report.pngs.length%20===0)console.log('Verified PNGs: '+report.pngs.length+'/200');
  }
  if(!process.argv.includes('--export-only')){
   for(const direction of directions)for(const theme of themes)for(const mode of modes)for(const screen of screens){
    await show(screen,theme,direction,mode);
    report.audits.push({id:screen.id,direction,theme,mode,...await inspect(page)});
   }
   // Actual 320 CSS-pixel page reflow, not just a narrow phone on a wide desktop.
   await page.setViewportSize({width:320,height:900});
   for(const screen of screens){
    await show(screen,'light','tactile','default');
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
    if(overflow)report.errors.push('320px page overflow: '+screen.id);
   }
   await page.setViewportSize({width:1100,height:1100});
   // Keyboard-native radio selection must not navigate until the explicit continuation.
   await show(screens.find(s=>s.id==='adult'),'light','tactile');
   await page.locator('input[name="adult"]').first().focus();await page.keyboard.press('Space');
   if(!await page.locator('.screen-adult').count())throw Error('Radio selection navigated immediately');
   await page.locator('[data-choice-next="adult"]').focus();await page.keyboard.press('Enter');
   await page.locator('.screen-account').waitFor();
   const focusHeading=await page.evaluate(()=>document.activeElement?.tagName==='H1');
   if(!focusHeading)report.errors.push('Route change did not focus H1');
   report.keyboardSmoke='Native radio Space + continuation Enter + heading focus checked; not a full keyboard or screen-reader audit';
   // Optional axe-core if owner has installed it. Never download it implicitly.
   let axePath;try{axePath=require.resolve('axe-core/axe.min.js');}catch{try{axePath=require.resolve(path.join(runtime,'axe-core/axe.min.js'));}catch{}}
   if(axePath){
    await page.addScriptTag({path:axePath});report.axe=[];
    for(const direction of directions)for(const theme of themes)for(const screen of screens){
     await show(screen,theme,direction);
     const result=await page.evaluate(()=>axe.run(document.querySelector('.phone'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}}));
     report.axe.push({id:screen.id,direction,theme,violations:result.violations,incomplete:result.incomplete});
    }
   }else report.axe='NOT RUN — axe-core not installed. Manual VoiceOver still required.';
  }
  report.productionAfter=productionGuard();report.tokenContrast=contrastMatrix();
  report.mainPNGCount=report.pngs.filter(p=>p.kind==='main').length;report.comparisonPNGCount=report.pngs.filter(p=>p.kind==='comparison').length;
  if(report.mainPNGCount!==164||report.comparisonPNGCount!==36)throw Error('Incomplete export');
  report.representativeInspection=report.pngs.filter(p=>p.kind==='main'&&requestedInspections.includes(p.index)).map(p=>({path:p.path,status:'Owner visual inspection pending'}));
  report.failedAudits=report.audits.filter(a=>a.issues.length).length;
  report.result=report.errors.length||report.failedAudits||report.axe?.some?.(a=>a.violations.length)?'EXPORTED — audit findings need review':'EXPORTED — automated checks passed; visual/device review pending';
  fs.writeFileSync(path.join(__dirname,'kineo-pass5-browser-results.json'),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({result:report.result,main:report.mainPNGCount,comparison:report.comparisonPNGCount,audits:report.audits.length,failedAudits:report.failedAudits,report:path.join(__dirname,'kineo-pass5-browser-results.json')},null,2));
  if(report.result.includes('findings'))process.exitCode=2;
 }finally{await browser.close();}
}
module.exports={inspect,fileName};
if(require.main===module)main().catch(error=>{console.error('EXPORT NOT COMPLETE: '+error.stack);process.exitCode=1;});
