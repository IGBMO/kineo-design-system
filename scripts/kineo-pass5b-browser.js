// Review-only harness served by the loopback allowlist. Never included in the canvas file.
const review=document.createElement('section');review.id='render-review';
review.innerHTML='<label>Capture screen <select id="review-screen"></select></label> <button id="review-audit">Run 2,952 rendered audits</button> <button id="review-axe">Run 492 accessibility audits</button> <button id="review-retina" aria-pressed="false">Capture scale: 1×</button> <output id="review-status" aria-live="polite">Ready</output>';
document.querySelector('#ks-stage').before(review);
const select=review.querySelector('select'),status=review.querySelector('output');
for(const s of window.kineoReview.screens){const o=document.createElement('option');o.value=s.id;o.textContent=String(s.index).padStart(2,'0')+' '+s.name;select.append(o);}
select.value=new URLSearchParams(location.search).get('screen')||'welcome';
select.onchange=async()=>{window.kineoReview.show(select.value,document.querySelector('#ks-theme').value,document.querySelector('#ks-variant').value);await settle();status.textContent='Showing '+select.selectedOptions[0].textContent;};
const style=document.createElement('style');style.textContent='#render-review{padding:12px;display:flex;gap:12px;align-items:center;flex-wrap:wrap;font:14px system-ui} #render-review button,#render-review select{min-height:44px} body.retina-review #ks-stage .phone{zoom:2} body.retina-review #ks-stage{grid-template-columns:804px!important} body.retina-review .ks-meta{display:none}';document.head.append(style);
document.querySelector('#review-retina').onclick=e=>{const on=document.body.classList.toggle('retina-review');e.target.setAttribute('aria-pressed',String(on));e.target.textContent='Capture scale: '+(on?'2×':'1×');};
const settle=async()=>{await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));await Promise.all(document.getAnimations().filter(a=>a.effect?.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{})));};
document.querySelector('#review-axe').onclick=async e=>{
 e.target.disabled=true;document.body.classList.remove('retina-review');document.querySelector('#review-retina').setAttribute('aria-pressed','false');document.querySelector('#review-retina').textContent='Capture scale: 1×';const report={createdAt:new Date().toISOString(),backend:'Codex in-app browser',axeVersion:axe.version,results:[]};
 try{
  for(const direction of ['tactile','editorial','sculptural'])for(const theme of ['light','dark'])for(const s of window.kineoReview.screens){
   window.kineoReview.show(s.id,theme,direction);await settle();
   const result=await axe.run(document.querySelector('.phone'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}});
   report.results.push({id:s.id,direction,theme,violations:result.violations,incomplete:result.incomplete});status.textContent='Accessibility '+report.results.length+' / 492';
  }
  const response=await fetch('/__save-axe',{method:'POST',headers:{'Content-Type':'application/json','X-Kineo-Review':reviewToken},body:JSON.stringify(report)});if(!response.ok)throw Error(await response.text());
  status.textContent='Saved 492 accessibility audits · '+report.results.filter(r=>r.violations.length).length+' with violations';
 }catch(error){status.textContent='Accessibility audit stopped: '+error.message;}finally{e.target.disabled=false;}
};
document.querySelector('#review-audit').onclick=async e=>{
 e.target.disabled=true;document.body.classList.remove('retina-review');document.querySelector('#review-retina').setAttribute('aria-pressed','false');document.querySelector('#review-retina').textContent='Capture scale: 1×';
 const report={createdAt:new Date().toISOString(),backend:'Supported Codex in-app browser',userAgent:navigator.userAgent,devicePixelRatio,viewport:{width:innerWidth,height:innerHeight},audits:[],errors:[],pngs:[],manualInspection:'Pending'};
 try{
  for(const direction of ['tactile','editorial','sculptural'])for(const theme of ['light','dark'])for(const mode of ['default','mini','compact','large-text','rtl','long-copy'])for(const s of window.kineoReview.screens){
   window.kineoReview.show(s.id,theme,direction,mode);await document.fonts.ready;await settle();
   const result=await inspect({locator:()=>({evaluate:fn=>fn(document.querySelector('.phone'))})});
   report.audits.push({id:s.id,direction,theme,mode,...result});
   status.textContent='Audited '+report.audits.length+' / 2952 · '+direction+' · '+theme+' · '+mode;
  }
  report.failedAudits=report.audits.filter(a=>a.issues.length).length;
  report.result=report.failedAudits?'Rendered findings require review':'Rendered geometry checks passed';
  const response=await fetch('/__save-report',{method:'POST',headers:{'Content-Type':'application/json','X-Kineo-Review':reviewToken},body:JSON.stringify(report)});
  if(!response.ok)throw Error(await response.text());
  status.textContent='Saved 2952 audits · '+report.failedAudits+' with findings';
 }catch(error){status.textContent='Audit stopped: '+error.message;}finally{e.target.disabled=false;}
};
