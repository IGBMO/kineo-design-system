// Pass 3C source + real-handler state checks. No browser, server, or PNG export.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'kineo-v1.1-canvas.html'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'kineo-tokens.css'),'utf8');
assert.equal(html.match(/<style id="kineo-v11-tokens">\n([\s\S]*?)\n<\/style>/)[1].trim(),css.trim());
assert.equal((html.match(/<style(?:\s[^>]*)?>/g)||[]).length,2,'Only reset + unified styles');
assert(!html.includes('<div class="eyebrow">'));
assert(!/arrow-up-right|arrow-down-right/.test(html));
assert(!/min-height:810px|transition:background \.16s|\.eyebrow\b/.test(html));
const script=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('const root='));
new Function(script);
const decode=s=>s.replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&lt;','<').replaceAll('&gt;','>');
const nodes=new Map(),storage=new Map(),events={};let inputs=[],nextButtons=[],areaLabels=[],areaStatuses=[],saveButtons=[];
function attrs(tag){const a={};for(const m of tag.matchAll(/([\w-]+)="([^"]*)"/g))a[m[1]]=decode(m[2]);return a;}
function element(tag){const a=attrs(tag),dataset={};for(const [k,v] of Object.entries(a))if(k.startsWith('data-'))dataset[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=v;return {name:a.name,value:a.value,dataset,checked:/\schecked(?:\s|>)/.test(tag),disabled:/\sdisabled(?:\s|>)/.test(tag),textContent:'',matches:s=>s==='.radio-choice input',focus(){},setAttribute(){}};}
function hydrate(markup){
 inputs=[...markup.matchAll(/<input\b[^>]*>/g)].map(m=>element(m[0]));
 nextButtons=[...markup.matchAll(/<button\b[^>]*data-choice-next="[^"]+"[^>]*>/g)].map(m=>element(m[0]));
 areaLabels=[...markup.matchAll(/<small\b[^>]*data-area-role="[^"]+"[^>]*>/g)].map(m=>element(m[0]));
 areaStatuses=markup.includes('data-area-status')?[{textContent:''}]:[];
 saveButtons=[...markup.matchAll(/<button\b[^>]*data-save-areas[^>]*>/g)].map(m=>element(m[0]));
}
function node(id){if(!nodes.has(id)){
 const n={value:'',textContent:'',hidden:false,dataset:{},style:{},handlers:{},attrs:{},classList:{toggle(){}},focus(){},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,f){this.handlers[k]=f;},querySelector:node,querySelectorAll(selector){return selector==='.radio-choice input'?inputs:selector==='[data-choice-next]'?nextButtons:selector==='[data-area-role]'?areaLabels:selector==='[data-area-status]'?areaStatuses:selector==='[data-save-areas]'?saveButtons:[];}};
 let markup='';Object.defineProperty(n,'innerHTML',{get:()=>markup,set:v=>{markup=v;if(id==='#ks-stage')hydrate(v);}});nodes.set(id,n);
}return nodes.get(id);}
const root=node('root');
const sandbox={document:{getElementById:()=>root,addEventListener:(k,f)=>events[k]=f},window:{addEventListener(){}},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},location:{href:'https://example.invalid/canvas',search:''},history:{replaceState(){}},URL,URLSearchParams};
const seam='globalThis.testApi={screens,phone,answerMemory,preferences,routineSample,activeRoutineScreens,pinnedActionScreens,go,render,restoreAnswers,answerList,updateAreaSelection,getState:()=>({selected,appearance,areaDraft:[...areaDraft],areaSelectionMessage})};';
vm.runInNewContext(script.replace(/\n\}\)\(\);/,'\n'+seam+'\n})();'),sandbox);
const api=sandbox.testApi,screen=id=>api.screens.find(s=>s.id===id),frame=id=>api.phone(screen(id)),state=()=>api.getState();
const click=(selector,el)=>root.handlers.click({target:{closest:s=>s===selector?el:null}});
const choose=(name,value)=>{const input=inputs.find(i=>i.name===name&&i.value===value);assert(input,`${name}: ${value}`);input.checked=true;root.handlers.change({target:input});return input;};
const continueAnswer=name=>{const b=nextButtons.find(b=>b.dataset.choiceNext===name);assert(b);click('[data-choice-next]',b);};
const count=(text,re)=>(text.match(re)||[]).length;
assert.equal(api.screens.length,82);assert.equal(new Set(api.screens.map(s=>s.id)).size,82);
assert.equal(api.answerMemory.goal.value,'3 days a week');assert.equal(api.answerMemory['edit-goal'].value,'3 days a week');assert.equal(api.answerMemory['reminders-pref'].value,'No reminder');assert.equal(api.answerMemory['appearance-pref'].value,'System');
let routes=0,groups=0;
for(const s of api.screens){
 const markup=frame(s.id);assert(markup.includes('class="phone screen-'+s.id));
 assert(!markup.includes('<button type="button" class="choice'));
 assert(!/arrow-up-right|arrow-down-right/.test(markup));
 for(const m of markup.matchAll(/data-(?:go|next)="([^"]+)"/g)){assert(screen(decode(m[1])),`${s.id} -> ${m[1]}`);routes++;}
 // data-choice-next is a group key, NOT a route; its radio data-next values are destinations.
 for(const m of markup.matchAll(/data-choice-next="([^"]+)"/g)){
  const options=[...markup.matchAll(/<input\b[^>]*type="radio"[^>]*>/g)].map(m=>attrs(m[0])).filter(a=>a.name===m[1]);
  assert(options.length>=2,`${s.id}: group ${m[1]} has no options`);for(const option of options)assert(screen(option['data-next']));groups++;
 }
}
const singles=['adult','areas','second','goal','checkin','movement','checkin-second','second-movement','safety-check','recheck','feedback','feedback-back','edit-goal','appearance','reminders'];
assert.equal(groups,15);
const groupFor=id=>id==='appearance'?'appearance-pref':id==='reminders'?'reminders-pref':id;
for(const id of singles){
 const markup=frame(id);assert(markup.includes('<fieldset class="answer-list">'));assert(markup.includes('<legend class="sr-only">'));assert(markup.includes('type="radio"'));assert(markup.includes('data-choice-next="'+groupFor(id)+'"'));
 api.go(id);const before=state().selected,options=inputs.filter(i=>i.name===groupFor(id));
 for(const option of options){choose(option.name,option.value);assert.equal(state().selected,before,'Selection must stay on '+id);assert.equal(nextButtons[0].disabled,false);assert.equal(inputs.filter(i=>i.name===option.name&&i.checked).length,1);}
}
// Unanswered, disabled continuation, selection changed in place, explicit branch, revisit.
delete api.answerMemory.adult;api.go('adult');api.restoreAnswers();assert(nextButtons[0].disabled);continueAnswer('adult');assert.equal(state().selected,'adult');
choose('adult','No, I’m under 18');continueAnswer('adult');assert.equal(state().selected,'underage');
api.go('adult');assert(inputs.find(i=>i.value==='No, I’m under 18').checked);choose('adult','Yes, I’m 18 or older');continueAnswer('adult');assert.equal(state().selected,'account');
for(const id of ['checkin','checkin-second']){api.go(id);choose(id,'Worse');continueAnswer(id);assert.equal(state().selected,'safety-check');}
api.go('safety-check');choose('safety-check','Yes, or I’m not sure');continueAnswer('safety-check');assert.equal(state().selected,'withheld');
api.go('safety-check');choose('safety-check','No, it’s my usual recurring pattern');continueAnswer('safety-check');assert.equal(state().selected,'checkin-second');
api.go('recheck');choose('recheck','No, or I’m not sure');continueAnswer('recheck');assert.equal(state().selected,'withheld');
api.go('recheck');choose('recheck','Yes, my usual recurring pattern');continueAnswer('recheck');assert.equal(state().selected,'checkin');
for(const [id,step] of [['checkin',1],['movement',2],['checkin-second',1],['second-movement',2]])assert(frame(id).includes('class="step-count">'+step+' of 2'));
assert(frame('goal').includes('class="step-count">3 of 4'));assert(!frame('goal').includes('class="steps"'));
assert.equal(api.preferences.goal,'3 days a week');api.go('edit-goal');assert(inputs.find(i=>i.value==='3 days a week').checked);
choose('edit-goal','4 days a week');assert.equal(api.preferences.goal,'3 days a week');continueAnswer('edit-goal');assert.equal(api.preferences.goal,'4 days a week');assert(frame('you').includes('4 days'));
api.go('edit-goal');choose('edit-goal','2 days a week');api.go('you');api.go('edit-goal');assert(inputs.find(i=>i.value==='4 days a week').checked,'Leaving without Save restores committed intention');
api.go('goal');choose('goal','2 days a week');continueAnswer('goal');assert.equal(state().selected,'boundary');assert.equal(api.preferences.goal,'2 days a week');
// Theme selection is a draft; only Save applies it. Toolbar remains authoritative.
for(const mode of ['light','dark','system']){
 const control=node('#ks-theme');control.value=mode;control.handlers.change();api.go('you');api.go('appearance');
 assert(inputs.find(i=>i.value.toLowerCase()===mode).checked);
 const target=mode==='dark'?'Light':'Dark';choose('appearance-pref',target);assert.equal(state().appearance,mode);continueAnswer('appearance-pref');assert.equal(state().appearance,target.toLowerCase());assert.equal(state().selected,'you');assert.equal(root.dataset.appearance,target.toLowerCase());
}
api.go('appearance');choose('appearance-pref','System');api.go('you');api.go('appearance');assert(!inputs.find(i=>i.value==='System').checked,'Discard unsaved theme draft');
// Area choices: zero / one / two / rejected third, labels, Save guard, commit and cancel.
api.go('change-areas');assert.equal(inputs.filter(i=>i.checked).length,2);
choose('focus-areas','Lower back');assert.equal(state().areaDraft.length,2);assert(!inputs.find(i=>i.value==='Lower back').checked);assert(areaStatuses[0].textContent.includes('Deselect'));
function uncheck(value){const input=inputs.find(i=>i.value===value);input.checked=false;root.handlers.change({target:input});}
uncheck('Neck');assert.equal(areaLabels.find(l=>l.dataset.areaRole==='Upper & mid back').textContent,'Main focus');
uncheck('Upper & mid back');assert.equal(state().areaDraft.length,0);assert(saveButtons[0].disabled);click('[data-save-areas]',saveButtons[0]);assert.equal(state().selected,'change-areas');
choose('focus-areas','Lower back');choose('focus-areas','Neck');assert.equal(api.preferences.areas.join(','),'Neck,Upper & mid back');assert.equal(areaLabels.find(l=>l.dataset.areaRole==='Neck').textContent,'Second area');
click('[data-save-areas]',saveButtons[0]);assert.equal(state().selected,'you');assert.equal(api.preferences.areas.join(','),'Lower back,Neck');assert(frame('you').includes('Lower back + Neck'));
api.go('change-areas');uncheck('Lower back');api.go('you');api.go('change-areas');assert.equal(state().areaDraft.join(','),'Lower back,Neck');
// Reminder preferences stay put; evening preview must not claim morning.
api.go('reminders');assert(inputs.find(i=>i.value==='No reminder').checked);choose('reminders-pref','Evening');assert.equal(api.preferences.reminder,'No reminder');continueAnswer('reminders-pref');assert.equal(state().selected,'reminder-permission');assert(frame('reminder-permission').includes('Evening · 6:00 PM'));assert(frame('reminder-on').includes('6:00 PM'));
click('[data-go]',{dataset:{go:'reminder-on'}});assert.equal(api.preferences.reminder,'Evening');assert(frame('you').includes('Evening · preview'));
api.go('reminders');choose('reminders-pref','No reminder');continueAnswer('reminders-pref');assert.equal(api.preferences.reminder,'No reminder');assert.equal(state().selected,'you');
// All six active stages use the same component and one pinned safety exit.
const routines=['player','player-done','transition','player-back','last-step','alternative-active'];
for(const level of ['Gentle','Balanced'])for(const steps of [5,7]){
 Object.assign(api.routineSample,{level,steps});
 for(const id of routines){
  assert(api.activeRoutineScreens.has(id));assert(api.pinnedActionScreens.has(id));assert(script.includes("routineScreen('"+id+"')"));
  const markup=frame(id),footer=markup.split('class="action-zone"')[1];assert(footer);assert(footer.includes('data-go="stop"'));assert.equal(count(markup,/data-go="stop"/g),1);assert(markup.includes('class="pacing-state"'));assert(markup.includes('movement-stage'));assert(markup.includes('timer-instrument'));assert(markup.includes('>'+level+'</span>'));
  assert.equal(count(markup,/data-timer-sub/g),1,'One HTML status per routine stage');
  assert(/class="timer-state-pill(?: timer-state-pill-done)?" data-timer-sub/.test(markup));
  assert([...markup.matchAll(/<svg\b[\s\S]*?<\/svg>/g)].every(m=>!m[0].includes('data-timer-sub')),'Timer status must be outside SVG');
  if(['player','player-back','alternative-active'].includes(id))assert(footer.includes('disabled>Continue when timer ends'));
  if(id!=='last-step'&&id!=='transition'){assert(markup.includes('routine-controls'));for(const label of id==='player-done'?['Repeat step','Alternative']:id==='alternative-active'?['Original','Skip','Pause']:['Alternative','Skip','Pause'])assert(markup.includes('>'+label+'</button>'));}else assert(!markup.includes('routine-controls'));
  if(id==='last-step'){assert(markup.includes('class="step-count">'+steps+' of '+steps+'</span>'));assert(markup.includes('class="timer-state-pill timer-state-pill-done" data-timer-sub>')&&markup.includes('Routine complete</div>'));assert(footer.includes('data-go="feedback"'));assert(footer.includes('Finish routine'));}
 }
}
assert(frame('player-back').includes('01:37'));assert(frame('player-done').includes('Step complete'));
for(const id of ['product-preview','why','paused','skip','session'])assert(!frame(id).includes('eyebrow'));
assert(frame('why').includes('why-breakdown'));assert(!frame('why').includes('class="panel'));
// Theme/direction/chrome composition smoke check (markup only, not a visual audit).
let combinations=0;
for(const direction of ['tactile','editorial','sculptural'])for(const mode of ['light','dark','system']){
 node('#ks-variant').value=direction;node('#ks-variant').handlers.change();node('#ks-theme').value=mode;node('#ks-theme').handlers.change();
 for(let chrome=0;chrome<2;chrome++){
  node('#ks-device-chrome').handlers.click();
  for(const s of api.screens){const markup=frame(s.id);assert(markup.includes('gradient-blur top'));assert(markup.includes('gradient-blur bottom'));assert(!markup.includes('undefined'));combinations++;}
 }
}
assert(css.includes('.screen-alternative-active) .content'));
assert(css.includes('@media (prefers-reduced-transparency: reduce)'));
assert(css.includes('.area-selection .checkbox-ring'));
console.log(JSON.stringify({result:'PASS',screens:82,singleSelectGroups:15,routineStages:6,routeReferences:routes,compositionChecks:combinations,css:'Exact embedded/standalone match; no legacy style block',stateChecks:['Unanswered, disabled, selected, changed, continued and revisited','Goal default, save and discard','Theme default, draft, save, toolbar sync and discard','Area limit, rejection, empty guard, role reassignment, save and discard','Reminder explicit continuation and evening preview','Routine 5/7 steps and Gentle/Balanced context'],notVerified:['Browser viewport/layout/scroll/focus rendering','Assistive technology, zoom, RTL/localization and rendered contrast','Pass 4 motion choreography','Pass 5 82-screen stress testing and 164-screen PNG export','Production domain engine, accounts, persistence and notifications']},null,2));
