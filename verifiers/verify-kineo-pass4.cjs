// Pass 4: deterministic VM + mounted DOM-contract doubles. No browser rendering.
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
const mediaQuery={matches:false,addEventListener(type,fn){this.change=fn;}};
const sandbox={document:{getElementById:()=>root,addEventListener:(k,f)=>events[k]=f},window:{addEventListener(){},matchMedia:()=>mediaQuery},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},location:{href:'https://example.invalid/canvas',search:''},history:{replaceState(){}},URL,URLSearchParams};
const seam='globalThis.testApi={screens,phone,answerMemory,preferences,routineSample,activeRoutineScreens,pinnedActionScreens,go,render,restoreAnswers,answerList,updateAreaSelection,createPacingController,questionProgress,flowSequences,updatePlanLength,mountLiveTimer,stopLiveTimer,collapseDial,cancelMotion,patchStage,entrance,applySaved,applyMotion,effectiveReduced,getTimer:()=>liveTimer,getState:()=>({selected,appearance,reducedMotion,safetyContext:{...safetyContext},areaDraft:[...areaDraft],areaSelectionMessage})};';
vm.runInNewContext(script.replace(/\n\}\)\(\);/,'\n'+seam+'\n})();'),sandbox);
const api=sandbox.testApi,screen=id=>api.screens.find(s=>s.id===id),frame=id=>api.phone(screen(id)),state=()=>api.getState();
const click=(selector,el)=>root.handlers.click({target:{closest:s=>s===selector?el:null}});
const choose=(name,value)=>{const input=inputs.find(i=>i.name===name&&i.value===value);assert(input,`${name}: ${value}`);input.checked=true;root.handlers.change({target:input});return input;};
const continueAnswer=name=>{const b=nextButtons.find(b=>b.dataset.choiceNext===name);assert(b);click('[data-choice-next]',b);};
const count=(text,re)=>(text.match(re)||[]).length;

assert.equal(api.screens.length,82);
for(const [id,index] of [['today',0],['history',1],['you',2]]){
 const markup=frame(id);assert(markup.includes('aria-label="Primary" data-active-index="'+index+'" style="--tab-index:'+index+'"'));
}
for(const [name,value] of Object.entries({
'ease-out-quart':'cubic-bezier(0.23, 1, 0.32, 1)','ease-spring':'cubic-bezier(0.22, 1.12, 0.36, 1)','ease-standard':'cubic-bezier(0.2, 0.8, 0.2, 1)',
'dur-press':'140ms','dur-select':'180ms','dur-pill':'220ms','dur-stage':'180ms','dur-progress':'260ms','dur-reduced':'150ms'}))assert(css.includes('--kineo-'+name+': '+value+';'));
for(const token of ['scale(0.97)','scale(0.98)','scale(0.985)','scale(0.94)','rotate(-45deg) scale(0.5)','rotate(-45deg) scale(1)','data-motion="reduced"','prefers-reduced-motion: reduce','translate3d(-100%, 0, 0)','inline-size var(--kineo-dur-progress)'])assert(css.includes(token),token);
assert(!/transition:\s*all\b|will-change\s*:/.test(css));
assert(html.includes('id="ks-reduce-motion" type="button" aria-pressed="false"'));
const motion=node('#ks-reduce-motion');
motion.handlers.click();assert.equal(root.dataset.motion,'reduced');assert.equal(motion.attrs['aria-pressed'],'true');assert.equal(JSON.parse(storage.get('kineo.canvas.v11')).reducedMotion,true);assert(api.effectiveReduced());
motion.handlers.click();assert.equal(root.dataset.motion,'standard');assert.equal(motion.textContent,'Motion: Standard');
api.applySaved({privateContent:{reducedMotion:true}});api.applyMotion();assert(api.effectiveReduced());motion.handlers.click();
let cancelledMotion=false,animationArgs;
const animatedNode={getAnimations:()=>[],animate(frames,options){animationArgs={frames,options};return {cancel(){cancelledMotion=true;}};}};
api.entrance(animatedNode);assert(animationArgs.frames[0].transform.includes('6px'));
mediaQuery.matches=true;mediaQuery.change();assert(api.effectiveReduced());assert(cancelledMotion);
api.entrance(animatedNode);assert(!('transform' in animationArgs.frames[0]));assert.equal(animationArgs.options.duration,150);
mediaQuery.matches=false;mediaQuery.change();root.dataset.input='keyboard';animationArgs=null;api.entrance(animatedNode);assert.equal(animationArgs,null);root.dataset.input='pointer';
for(const [id,step,total] of [['areas',1,4],['second',2,4],['goal',3,4],['boundary',4,4],['checkin',1,2],['movement',2,2],['checkin-second',1,2],['second-movement',2,2],['feedback',1,2],['feedback-back',2,2]]){
 const p=api.questionProgress(id);assert.equal(p.step,step);assert.equal(p.total,total);assert(frame(id).includes('role="progressbar"'));assert(frame(id).includes('aria-valuenow="'+step+'"'));
}
for(const id of ['plan','standard','balanced'])for(const length of ['quick','standard']){
 api.updatePlanLength(id,length);const f=frame(id);assert(f.includes('data-active-index="'+(length==='standard'?1:0)+'"'));assert(f.includes('class="plan-level">'+(id==='plan'?'Gentle':'Balanced')));
}
for(const [source,value,area,resume] of [['checkin','Worse','Neck','checkin-second'],['movement','Limited','Neck','checkin-second'],['checkin-second','Worse','Upper & mid back','second-movement'],['second-movement','Limited','Upper & mid back','ready']]){
 api.go(source);choose(source,value);assert.equal(state().safetyContext.area,area);continueAnswer(source);
 assert.equal(state().selected,'safety-check');assert(frame('safety-check').includes(area+' · Pause and check'));
 choose('safety-check','Yes, or I’m not sure');continueAnswer('safety-check');assert(frame('withheld').includes('Your '+area.toLowerCase()+' answer'));
 api.go(source);choose(source,value);continueAnswer(source);choose('safety-check','No, it’s my usual recurring pattern');continueAnswer('safety-check');assert.equal(state().selected,resume);
}
api.go('safety-check');assert.equal(state().safetyContext.area,'Neck');assert.equal(state().safetyContext.resumeTo,'checkin-second');
api.go('adult');const before=node('#ks-stage').innerHTML;
assert.equal(api.go('account',{source:{isConnected:false}}),false);assert.equal(api.go('account',{event:{detail:2}}),false);
assert.equal(api.go('account',{from:'areas'}),false);assert.equal(node('#ks-stage').innerHTML,before);
assert.equal(api.go('account',{event:{detail:1},from:'adult'}),true);assert.equal(api.go('account'),false);
assert.equal(api.go('email',{event:{detail:1},from:'account'}),true,'New intent immediately interrupts; no cooldown');
for(const [id,label] of [['player','00:42'],['player-done','00:00'],['transition','Ready'],['player-back','01:37'],['last-step','Done'],['alternative-active','01:00']]){
 const f=frame(id);assert(f.includes(label));assert(f.includes('pacing-state'));assert(f.split('class="action-zone"')[1].includes('Something feels wrong'));
 if(['player','player-back','alternative-active'].includes(id))assert(f.includes('disabled>Continue when timer ends'));
}

// A monotonic fake frame clock; stale callbacks deliberately retained for cancellation tests.
let now=0,serial=0;const scheduled=new Map(),cancelled=new Map();
const clock={now:()=>now,request:fn=>{scheduled.set(++serial,fn);return serial;},cancel:id=>{cancelled.set(id,scheduled.get(id));scheduled.delete(id);}};
function advance(ms){now+=ms;const batch=[...scheduled.values()];scheduled.clear();batch.forEach(fn=>fn(now));}
let latest,changes=0;
const pacing=api.createPacingController(clock,s=>{latest=s;changes++;});
pacing.start({id:'player',total:60,remaining:42,next:'transition'});assert.equal(scheduled.size,1);
advance(1000);assert.equal(latest.remaining,41);pacing.toggle();assert.equal(scheduled.size,0);advance(9000);assert.equal(pacing.snapshot().remaining,41);
pacing.toggle();advance(41000);assert.equal(latest.remaining,0);assert(latest.complete);assert.equal(scheduled.size,0);
pacing.start({id:'player-back',total:120,remaining:97,next:'last-step'});advance(250);assert.equal(latest.remaining,96.75);
pacing.complete();assert(latest.complete);assert.equal(scheduled.size,0);
pacing.start({id:'alternative-active',total:60,remaining:60,next:'transition'});pacing.stop();const seen=changes;for(const fn of cancelled.values())fn?.(now+99999);assert.equal(changes,seen,'Stale frame cannot mutate a stopped controller');assert.equal(pacing.snapshot(),null);

// Exercise the actual mounted timer updater against explicit DOM-contract nodes.
function domNode(){const classes=new Set();return {nodeType:1,attrs:{},dataset:{},style:{removeProperty(k){delete this[k];},setProperty(k,v){this[k]=v;}},disabled:false,textContent:'',setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];},getAttribute(k){return this.attrs[k];},querySelectorAll(){return [];},getAnimations(){return [];},classList:{toggle(k,on){if(on??!classes.has(k))classes.add(k);else classes.delete(k);},add(k){classes.add(k);},remove(k){classes.delete(k);},contains(k){return classes.has(k);}}};}
const mounted=new Map();
function timerFrame(id){
 if(mounted.has(id))return mounted.get(id);
 const parts=new Map();for(const selector of ['.timer-instrument','.timer-progress','.timer-node','.timer-label','[data-timer-dial-stage]','[data-timer-sub]','.action-zone .btn','[data-timer-toggle]','[data-timer-complete]','[data-timer-announcement]','.pacing-state','.routine-caption','.routine-controls','[data-timer-preview-complete]'])parts.set(selector,domNode());
 parts.get('[data-timer-sub]').insertAdjacentHTML=(position,markup)=>{assert.equal(position,'afterbegin');parts.get('[data-timer-sub]').insertedCheck=markup;};
 let controls=Array.from({length:3},domNode),controlMarkup='';
 const controlGroup=parts.get('.routine-controls');controlGroup.querySelectorAll=()=>controls;
 Object.defineProperty(controlGroup,'innerHTML',{get:()=>controlMarkup,set:markup=>{
  controlMarkup=markup;
  controls=[...markup.matchAll(/(<button\b[^>]*>)([\s\S]*?)<\/button>/g)].map(m=>{
   const b=domNode();b.attrs=attrs(m[1]);b.dataset=element(m[1]).dataset;b.textContent=m[2];return b;
  });
 }});
 const ticks=Array.from({length:24},domNode);
 parts.get('.timer-instrument').querySelector=selector=>parts.get(selector);parts.get('.timer-instrument').querySelectorAll=()=>ticks;
 parts.get('.action-zone .btn').disabled=true;
 const f={nodeType:1,querySelector:selector=>parts.get(selector),parts};mounted.set(id,f);return f;
}
sandbox.document.createElement=()=>({});sandbox.performance={now:()=>now};
sandbox.window.requestAnimationFrame=clock.request;sandbox.window.cancelAnimationFrame=clock.cancel;
const stage=node('#ks-stage'),oldQuery=stage.querySelector,oldAll=stage.querySelectorAll;
stage.querySelector=selector=>selector.startsWith('.screen-')?timerFrame(selector.slice(8)):null;
for(const [id,next] of [['player','transition'],['player-back','last-step'],['alternative-active','transition']]){
 api.go(id);assert(api.getTimer());const f=timerFrame(id);advance(1000);
 assert.equal(f.parts.get('[data-timer-sub]').textContent,'In progress · '+(id==='player-back'?2:1)+' min step');
 assert.equal(f.parts.get('.routine-caption').textContent,'Take your time. Continue when the timer ends.');
 assert(Number(f.parts.get('.timer-progress').attrs['stroke-dashoffset'])<100);
 const tickNodes=f.parts.get('.timer-instrument').querySelectorAll(),tickState=api.getTimer().snapshot();
 assert.equal(tickNodes.filter(n=>n.attrs.opacity==='1').length,Math.floor((1-tickState.remaining/tickState.total)*(tickNodes.length-1))+1,'Tick progression follows the actual 24-tick dial');
 click('[data-timer-toggle]',{});assert.equal(scheduled.size,0);assert(api.getTimer().snapshot().paused);
 click('[data-timer-toggle]',{});assert.equal(scheduled.size,1);
 click('[data-timer-complete]',{});assert.equal(scheduled.size,0);assert.equal(f.parts.get('.timer-label').textContent,'00:00');
 assert.equal(f.parts.get('.action-zone .btn').disabled,false);assert.equal(f.parts.get('.action-zone .btn').dataset.go,next);
 assert.equal(f.parts.get('[data-timer-sub]').textContent,'Step complete');
 assert(f.parts.get('[data-timer-sub]').classList.contains('timer-state-pill-done'));
 assert(f.parts.get('[data-timer-sub]').insertedCheck.includes('class="timer-state-check"')&&f.parts.get('[data-timer-sub]').insertedCheck.includes('aria-hidden="true"'),'Live completion adds the same decorative check as static completion');
 assert(f.parts.get('[data-timer-dial-stage]').classList.contains('is-collapsed'),'Deterministic completion collapses the dial without WAAPI');
 assert(f.parts.get('.pacing-state').classList.contains('is-complete'));
 assert.equal(f.parts.get('[data-timer-dial-stage]').attrs['aria-hidden'],'true');
 assert.equal(f.parts.get('.routine-caption').textContent,'Continue when you choose.');
 const completed=f.parts.get('.routine-controls').querySelectorAll();
 assert.deepEqual(completed.map(b=>b.textContent),['Repeat step','Alternative']);
 assert(f.parts.get('.routine-controls').classList.contains('is-complete'));
 assert.deepEqual(completed.map(b=>b.attrs['aria-label']),['Repeat step','Alternative'],'Completed actions have explicit accessible names');
 assert.deepEqual(completed.map(b=>b.dataset.go),[id,'alternative']);
 assert.equal(completed[0].dataset.go,id);assert.equal(completed[0].dataset.repeatStep,'');
 assert.equal(f.parts.get('[data-timer-preview-complete]').disabled,true);
 assert(Number(f.parts.get('.timer-node').attrs.cx)>=0&&Number(f.parts.get('.timer-node').attrs.cx)<=120);
 assert(Number(f.parts.get('.timer-node').attrs.cy)>=0&&Number(f.parts.get('.timer-node').attrs.cy)<=120);
 click('[data-go]',completed[0]);
 assert.equal(api.getTimer().snapshot().remaining,id==='player-back'?120:60,'Repeat restarts this movement at its full duration');
 api.go('today');assert.equal(api.getTimer(),null);
}
api.go('player');assert(api.getTimer());
click('[data-timer-preview-complete]',{});
assert.equal(timerFrame('player').parts.get('.timer-label').textContent,'00:00');
assert.equal(timerFrame('player').parts.get('.action-zone .btn').disabled,false);
api.go('today');assert.equal(scheduled.size,0);
api.go('player-back');advance(7000);const remaining=api.getTimer().snapshot().remaining;
click('[data-go]',{dataset:{go:'paused'}});assert.equal(scheduled.size,0);assert.equal(api.getTimer(),null);assert(frame('paused').includes('01:30'));
click('[data-go]',{dataset:{go:'player'}});assert.equal(state().selected,'player-back');assert.equal(api.getTimer().snapshot().remaining,remaining);
for(const destination of ['skip','stop','paused','history']){
 api.go('player');assert.equal(scheduled.size,1);api.go(destination);assert.equal(scheduled.size,0);assert.equal(api.getTimer(),null);
}
for(const [id,label] of [['player-done','Step complete'],['transition','Ready'],['last-step','Done']]){
 api.go(id);click('[data-go]',{dataset:{go:'paused'}});assert(frame('paused').includes(label));
 click('[data-go]',{dataset:{go:'player'}});assert.equal(state().selected,id);assert.equal(api.getTimer(),null);
}
// Alternatives preserve their exact origin and advance forward from the upper-back step.
for(const origin of ['player','player-back','player-done']){
 api.go('today');api.go(origin);api.go('alternative');
 const preview=frame('alternative');assert.equal((preview.match(new RegExp('data-go="'+origin+'"','g'))||[]).length,2,'Preview Back and Keep original return to '+origin);
 api.go('alternative-active');
 const running=frame('alternative-active');assert(running.includes('data-go="'+origin+'">Original</button>'));
 const skipTo=origin==='player-back'?'last-step':'skip';assert(running.includes('data-go="'+skipTo+'">Skip</button>'));
 const next=origin==='player-back'?'last-step':'transition';assert.equal(api.getTimer().snapshot().next,next);
 click('[data-go]',{dataset:{go:origin}});assert.equal(state().selected,origin,'Original returns to the exact source step');
 api.go('alternative');api.go('alternative-active');click('[data-timer-complete]',{});
 assert.equal(timerFrame('alternative-active').parts.get('.action-zone .btn').dataset.go,next);
 api.go('alternative');api.go('alternative-active');click('[data-go]',{dataset:{go:skipTo}});assert.equal(state().selected,skipTo);
}
api.go('player');api.go('alternative');api.go('today'); // Reset the default origin for subsequent fixtures.
assert(frame('saved').includes('data-go="session">View session</button>'));
assert(!frame('saved').includes('Start another check-in'));assert(frame('today-done').includes('Start another check-in'));
api.go('player');sandbox.document.hidden=true;events.visibilitychange();assert(api.getTimer().snapshot().paused);assert.equal(scheduled.size,0);
sandbox.document.hidden=false;events.visibilitychange();assert.equal(scheduled.size,0,'Becoming visible must not silently resume');
// Pass 5W: inspect all three beats and cancellation against controllable WAAPI doubles.
api.stopLiveTimer();
const completionFrames=[];
function animatedCompletionFrame(id){
 mounted.delete(id); // A newly entered browser stage has new dial DOM, not a cached contract node.
 const f=timerFrame(id);f.parts.get('[data-timer-dial-stage]').classList.add('is-collapsed');
 for(const [selector,el]of f.parts){el.animate=(frames,options)=>{
  const a={selector,frames,options,cancelled:false,cancel(){this.cancelled=true;this.oncancel?.();}};
  completionFrames.push(a);return a;
 };}
 return f;
}
const direct=animatedCompletionFrame('player-done');
api.go('player-done');assert.equal(api.getTimer(),null);
assert(!direct.parts.get('[data-timer-dial-stage]').classList.contains('is-collapsed'),'Live direct entry temporarily reveals the completed dial');
const fold=completionFrames.find(a=>a.selector==='[data-timer-dial-stage]');
assert(fold);assert.equal(fold.options.delay,260);assert.equal(fold.options.duration,520);
assert.equal(fold.options.fill,'forwards');assert.equal(fold.frames[1].offset,.35);
assert.equal(fold.frames[2].transform,'scale(0.78) translateY(-26px)');
const pulse=completionFrames.find(a=>a.selector==='.timer-instrument');
assert.equal(pulse.options.duration,280);assert.equal(pulse.frames[1].transform,'scale(1.05)');
for(const [i,selector]of ['[data-timer-sub]','.routine-caption','.routine-controls'].entries()){
 const rise=completionFrames.find(a=>a.selector===selector&&a.frames[0].transform);
 assert.equal(rise.options.delay,280+i*55);assert.equal(rise.options.duration,520);
 assert.equal(rise.frames[0].transform,'translateY(36px) scale(0.94)');
}
assert(completionFrames.some(a=>a.options.duration===640&&a.frames[1].boxShadow.includes('6px')));
fold.onfinish();assert(direct.parts.get('[data-timer-dial-stage]').classList.contains('is-collapsed'));
api.go('today');assert(completionFrames.every(a=>a.cancelled),'Navigation clears all pulse/fold/rise/glow effects');
const final=animatedCompletionFrame('last-step');completionFrames.length=0;
api.go('last-step');assert(completionFrames.some(a=>a.selector==='[data-timer-dial-stage]'),'Final-step direct entry also replays');
mediaQuery.matches=true;mediaQuery.change();assert(completionFrames.every(a=>a.cancelled));
assert(final.parts.get('[data-timer-dial-stage]').classList.contains('is-collapsed'),'Reduce Motion mid-choreography settles immediately');
completionFrames.length=0;final.parts.get('[data-timer-dial-stage]').classList.remove('is-collapsed');
api.collapseDial(final);assert.equal(completionFrames.length,0);assert(final.parts.get('[data-timer-dial-stage]').classList.contains('is-collapsed'));
mediaQuery.matches=false;mediaQuery.change();root.dataset.input='keyboard';
final.parts.get('[data-timer-dial-stage]').classList.remove('is-collapsed');api.collapseDial(final);
assert.equal(completionFrames.length,0);assert(final.parts.get('[data-timer-dial-stage]').classList.contains('is-collapsed'));
root.dataset.input='pointer';
api.stopLiveTimer();delete sandbox.document.createElement;stage.querySelector=oldQuery;stage.querySelectorAll=oldAll;

// Verify in-place segmented mutation without replacing the live pill node.
const seg=domNode(),buttons=['quick','standard'].map(value=>Object.assign(domNode(),{dataset:{planLength:value}}));
seg.querySelectorAll=()=>buttons;
const seq=domNode(),meta=domNode(),summary=domNode();
const planFrame={querySelector:s=>({'.duration-choice .seg':seg,'.movement-sequence':seq,'.plan-meta':meta,'.sequence-disclosure summary span':summary})[s]};
stage.querySelector=()=>planFrame;sandbox.document.createElement=()=>({content:{firstElementChild:{innerHTML:'updated sequence'}}});
api.updatePlanLength('plan','quick');api.updatePlanLength('plan','standard');assert.equal(seg.dataset.activeIndex,'1');assert.equal(meta.textContent,'10 min · 7 guided steps');assert.equal(seq.innerHTML,'updated sequence');
assert.equal(buttons[1].attrs['aria-pressed'],'true');api.updatePlanLength('plan','quick');assert.equal(seg.dataset.activeIndex,'0');
delete sandbox.document.createElement;stage.querySelector=oldQuery;

// Shell identity contract, including unchanged status (Lucide changes must not replace it).
const oldParts=new Map(),freshParts=new Map();
for(const key of ['.status','.content','.homebar','.gradient-blur.top','.gradient-blur.bottom','.action-zone','.tabs']){oldParts.set(key,domNode());freshParts.set(key,domNode());}
const oldBar=Object.assign(domNode(),{dataset:{flow:'checkin'},remove(){}}),newBar=Object.assign(domNode(),{dataset:{flow:'checkin'}});
const fill=domNode();fill.style.inlineSize='50%';fill.getBoundingClientRect=()=>({});oldBar.querySelector=()=>fill;
newBar.querySelector=()=>({style:{inlineSize:'100%'}});newBar.attrs={'aria-valuemin':'0','aria-valuemax':'2','aria-valuenow':'2'};
const art=Object.assign(domNode(),{querySelector:()=>domNode()}),freshArt=Object.assign(domNode(),{querySelector:()=>domNode()});
const oldPhone=Object.assign(domNode(),{querySelector:s=>oldParts.get(s),closest:()=>art,className:'phone screen-checkin'});
const freshPhone=Object.assign(domNode(),{querySelector:s=>freshParts.get(s),className:'phone screen-movement'});
oldParts.get('.status').innerHTML='existing SVG status';freshParts.get('.status').innerHTML='unconverted lucide status';
oldParts.get('.content').querySelector=()=>oldBar;oldBar.replaceWith=()=>{};
freshParts.get('.content').innerHTML='new question';
let replaced=null;oldParts.get('.content').querySelector=()=>Object.assign(oldBar,{replaceWith:node=>{replaced=node;}});
stage.querySelector=()=>oldPhone;stage.querySelectorAll=()=>[oldPhone];
sandbox.document.createElement=()=>({content:{querySelector:s=>({'.phone':freshPhone,'.flow-progress':newBar,'.artboard':freshArt})[s]}});
assert(api.patchStage('new frame',{previous:'checkin',animate:true}));
assert.equal(oldParts.get('.status').innerHTML,'existing SVG status');assert.equal(oldParts.get('.content').innerHTML,'new question');
assert.equal(oldParts.get('.content').scrollTop,0);assert.equal(replaced,oldBar);assert.equal(fill.style.inlineSize,'100%');
assert.equal(oldPhone.className,'phone screen-movement');
// Pass 5I: tabs and all three button nodes survive Today/History/You navigation.
const retainedTabs=oldParts.get('.tabs');retainedTabs.innerHTML='retained tab buttons';
function tabButtons(index){return ['today','history','you'].map((id,i)=>{
 const button=domNode();button.dataset.go=id;button.active=i===index;
 button.classList.toggle=(name,on)=>{if(name==='active')button.active=on;};
 if(i===index)button.setAttribute('aria-current','page');return button;
});}
const retainedButtons=tabButtons(0);retainedTabs.querySelectorAll=()=>retainedButtons;
let previousTab='today';
for(const [id,index] of [['today',0],['history',1],['you',2],['today',0]]){
 const freshTabs=freshParts.get('.tabs');freshTabs.dataset.activeIndex=String(index);
 freshTabs.innerHTML='fresh tab markup '+index;freshTabs.querySelectorAll=()=>tabButtons(index);
 freshPhone.className='phone screen-'+id;
 assert(api.patchStage('new tab frame',{previous:previousTab,animate:false}));
 assert.equal(oldPhone.querySelector('.tabs'),retainedTabs);
 assert.equal(retainedTabs.innerHTML,'retained tab buttons','Never replace tab children');
 assert.equal(retainedTabs.dataset.activeIndex,String(index));
 assert.equal(retainedTabs.style['--tab-index'],String(index));
 retainedButtons.forEach((button,i)=>{assert.equal(button.active,i===index);assert.equal(button.getAttribute('aria-current'),i===index?'page':undefined);});
 previousTab=id;
}
delete sandbox.document.createElement;stage.querySelector=oldQuery;stage.querySelectorAll=oldAll;
api.go('today');
// No implicit timer work in VM/static mode.
assert.equal(api.getTimer(),null);
// Pass-specific immutable-repo guard: hash tracked + nonignored untracked files, never write there.
const cp=require('child_process'),crypto=require('crypto');
const production='/Users/chiemerieonyeanusi/Documents/Codex/Kineo-working/kineo';
const files=cp.execFileSync('git',['ls-files','--cached','--others','--exclude-standard','-z'],{cwd:production,encoding:'utf8'}).split('\0').filter(Boolean);
const manifest=files.map(f=>[f,fs.existsSync(path.join(production,f))?crypto.createHash('sha256').update(fs.readFileSync(path.join(production,f))).digest('hex'):'missing']);
assert.equal(crypto.createHash('sha256').update(JSON.stringify(manifest)).digest('hex'),'86315c4d862f6ecc61fa8866c410774c213114f5674af4142905399dc9de15c1','Production differs from the Pass 4 starting snapshot. Review legitimate later changes before refreshing this pass-specific guard.');
assert.equal(cp.execFileSync('git',['status','--short'],{cwd:production,encoding:'utf8'}),' M apps/mobile/src/ui/theme/tokens.ts\n?? docs/reviews/V1_1_DESIGN_CRITIQUE_AND_SPEC.md\n');
console.log(JSON.stringify({result:'PASS',screens:82,motionTokens:9,productionFilesUnchanged:files.length,tests:[
 'Motion toggle, persistence and restored preference','Static routine fixtures unchanged',
 'Four contextual safety triggers and direct-call Neck fallback','Stale/double-click guard; immediate fresh intent',
 'Ten flow progress states','Clock drift, pause/resume, natural completion, fast-forward and stale-frame cancellation',
 'Mounted timer DOM updates, continuation unlock, navigation/skip/pause/stop/hidden cleanup',
 'In-place duration thumb and metadata; retained shell/status/progress node',
 'Preview dial fast-forward; persistent Today/History/You dock and three button nodes, indices 0/1/2'
],limitations:['DOM-contract doubles are not browser rendering','No frame-rate, focus, RTL, blur, VoiceOver or touch feel sign-off','RN blueprint not built on device']},null,2));
