// Source/state regression checks. This is not a browser layout or a11y audit.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'kineo-v1.1-canvas.html'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'kineo-tokens.css'),'utf8');
assert.equal(html.match(/<style id="kineo-v11-tokens">\n([\s\S]*?)\n<\/style>/)[1],css.trimEnd());
const script=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('const root='));
const nodes=new Map(),events={},storage=new Map();let inputs=[],nextButtons=[];
function node(id){if(!nodes.has(id))nodes.set(id,{value:'',innerHTML:'',textContent:'',dataset:{},style:{},handlers:{},attrs:{},classList:{toggle(){}},focus(){},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,f){this.handlers[k]=f;},querySelector:node,querySelectorAll(selector){return selector==='.radio-choice input'?inputs:selector==='[data-choice-next]'?nextButtons:[];}});return nodes.get(id);}
const root=node('root');
const sandbox={document:{getElementById:()=>root,addEventListener:(k,f)=>events[k]=f},window:{addEventListener(){}},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},location:{href:'https://example.invalid/canvas',search:''},history:{replaceState(){}},URL,URLSearchParams};
vm.runInNewContext(script.replace(/\n\}\)\(\);/, '\nglobalThis.testApi={screens,phone,planScreen,planLengths,answerMemory,routineSample,restoreAnswers,areaEmblemSvg,routineDiagramSvg};\n})();'),sandbox);
const api=sandbox.testApi;
const screen=id=>api.screens.find(s=>s.id===id);
const frame=id=>api.phone(screen(id));
assert.equal(api.screens.length,82);
// Pass 5G: movement-specific art must stay wired to its intended stage.
for(const [id,kind] of Object.entries({preview:'neck-glide',player:'neck-glide','player-done':'neck-glide',alternative:'seated-nod','alternative-active':'seated-nod',transition:'thoracic-open','player-back':'thoracic-open','last-step':'neck-glide'})){
 const markup=frame(id);assert(markup.includes('data-diagram-kind="'+kind+'"'),id+': incorrect movement diagram');
 assert(markup.includes('viewBox="0 0 320 190"'));assert(markup.includes('Sample media · pending review'));
}
assert.equal((frame('areas').match(/class="ks-art area-emblem" viewBox="0 0 56 56"/g)||[]).length,3);
assert(frame('areas').includes('Neck focus region'));assert(frame('areas').includes('Upper and mid back focus region'));assert(frame('areas').includes('Lower back focus region'));
const figures=['neck','upper','lower','dual'].map(kind=>api.areaEmblemSvg(kind).match(/<g class="area-figure">([\s\S]*?)<\/g>/)[1]);
assert.equal(new Set(figures).size,1,'Every regional emblem shares a complete human dorsal silhouette');
assert(figures[0].includes('cx="28" cy="10.5" r="4.5"')&&figures[0].includes('M28 16V44'),'Head and spine remain present even on the lumbar emblem');
assert(!figures[0].includes('M10 14V10H14'),'Compact emblems omit exterior corner calibration guides');
const zones=['neck','upper','lower','dual'].map(kind=>api.areaEmblemSvg(kind).match(/<g class="area-focus">([\s\S]*?)<\/g>/)[1]);
assert.equal(new Set(zones).size,4,'Shape and vertical zone distinguish the four focus highlights');
assert(zones[0].includes('x="20.5" y="14"')&&zones[1].includes('M13.5 23.5C16 19.2')&&zones[2].includes('M18.5 34.5C22 33.2'),'Top collar, middle shoulder yoke and low pelvic cradle remain distinct');
const dual=api.areaEmblemSvg('dual');
assert(dual.includes('x="20.5" y="14" width="15" height="5.5"')&&dual.includes('M13.5 25.5C16 23.2 21.5 22.5'),'Dual emblem separates the collar ending at 19.5 from the yoke starting at 22.5 by 3 viewBox units');
assert(!zones[0].includes('M14 17.5H18')&&!zones[2].includes('M12 39H15'),'No exterior lateral ticks compete with anatomical focus zones');
for(const id of ['today','ready','today-paused','today-done','you'])assert(frame(id).includes('data-area-kind="dual"'),id+' uses a combined emblem for its two-area summary');
assert(frame('welcome').includes('class="brand-mark"'));assert(frame('welcome').includes('M5.5 14.5C6.5 10.5 13.5 10 13.5 6'),'Path-and-locus brand mark');
assert.equal((frame('player').match(/data-tick-index=/g)||[]).length,24,'24 calibrated timer ticks');
assert.equal((frame('player').match(/data-cardinal="true"/g)||[]).length,4,'Four stronger cardinal ticks');
assert(frame('player').includes('stroke-opacity=".55"')&&frame('player').includes('stroke-opacity=".78"'));
assert(frame('player').includes('class="timer-track"'));
assert(frame('player').includes('class="head-context routine-context"'));
assert(frame('player').includes('class="btn quiet safety-exit"'));
for(const kind of ['neck-glide','seated-nod','thoracic-open']){
 const drawing=api.routineDiagramSvg(kind);assert(!/<text\b|<tspan\b|stage-botanical|<rect x="24"/.test(drawing));
 assert(drawing.includes('cx="160" cy="94" r="58"'),'One restrained posture halo');
 assert(!drawing.includes('M36 144C78 144 96 62 160 62C224 62 242 144 284 144'),'No broad intersecting background arch');
 assert(drawing.includes('M56 148H264'),'Single quiet alignment baseline');
 assert(!/movement-calibration|M96 94A64 64|M92 94H99/.test(drawing),'No duplicate calibration arc or crosshairs around the movement bust');
 assert(!/<circle\b[^>]*\br="(?:2\.8|3|3\.2)"/.test(drawing),'No small circular joint markers in movement artwork');
}
assert(api.routineDiagramSvg('thoracic-open').includes('M116 84C128 81 140 84 150 90M204 84C192 81 180 84 170 90'),'Scapular contours replace paired shoulder circles');
assert(api.routineDiagramSvg('thoracic-open').includes('M160 62V142'),'Dashed spine axis retained');
for(const id of ['player','player-done','transition','player-back','last-step','alternative-active']){
 const markup=frame(id);assert(!markup.includes('timer-context'),'No redundant routine dial subheading');
 assert(markup.includes('data-timer-dial-stage'));
 assert.equal(markup.includes('timer-dial-stage is-collapsed'),['player-done','transition','last-step'].includes(id));
}
assert(frame('player').includes('x="60" y="63" text-anchor="middle" fill="var(--ks-ink)" font-size="25"'),'Counting readout is centered and enlarged');
assert(frame('data').includes('Download a copy of your data')&&!frame('data').includes('Create a private JSON file'),'Data overview uses a consumer-friendly export subtitle');
assert(frame('export').includes('JSON'),'Export review still discloses the file format');
assert(!css.includes('.phone .gradient-blur.bottom::before'),'No unmasked Pass 5O bottom-blur override');
for(let i=1;i<=6;i++)assert(css.includes('.gradient-blur > i:nth-child('+i+')'),'Masked progressive-blur step '+i+' retained');
assert(css.match(/\.media-review\s*\{[^}]*justify-content: flex-end; gap: 6px;/),'Media dot and caption form one trailing group');
for(const id of ['player','player-back','alternative-active']){
 const markup=frame(id);assert(markup.includes('Take your time. Continue when the timer ends.'));
 assert(!markup.includes('Take your time. Continue when you’re ready.'));
}
for(const id of ['history','empty-history']){
 const markup=frame(id);assert(markup.includes('rhythm-summary'));
 assert.equal((markup.match(/Completed routines, eligible pauses, and stops count equally\./g)||[]).length,1,'One consolidated participation qualification');
 assert(!markup.includes('Pause choices count when eligible.'));
}
assert(api.routineDiagramSvg('thoracic-open').includes('M106 86C116 73 138 69 160 69'),'Continuous dorsal yoke replaces paired lobes');
assert(api.routineDiagramSvg('thoracic-open').includes('M148 49C153 53 167 53 172 49'),'Nape detail establishes rear view');
for(const id of ['today','history','you'])assert(frame(id).includes('<span class="tab-lens" aria-hidden="true"></span>'));
assert(css.includes('.phone .tabs::before { content: none; display: none; }'),'No large ancestor pseudo-element under tab labels');
for(const [id,ico] of Object.entries({privacy:'lock',boundary:'shield-check','safety-check':'heart-handshake',stop:'heart-handshake','save-error':'cloud-off','change-areas':'history',reset:'shield-alert',delete:'trash-2',support:'life-buoy'})){
 const markup=frame(id);assert.equal((markup.match(/class="notice-head"/g)||[]).length,1);
 assert(markup.includes('data-lucide="'+ico+'"'),id+': semantic notice icon');
}
for(const id of ['preview','alternative']){
 const markup=frame(id);assert.equal((markup.match(/class="media-review"/g)||[]).length,1);
 assert(!markup.includes('class="reviewflag"'));assert(!markup.includes('Final movement name, setup, and safety cue'));
}
for(const s of api.screens){
 const markup=frame(s.id);
 if(markup.includes('class="timer-controls"'))assert(markup.includes('class="timer-controls" hidden'));
}
assert(frame('player').includes('data-timer-preview-complete'));
assert(frame('player-done').includes('aria-label="Repeat step"'));assert(!frame('player-done').includes('>Pause</button>'));assert(!frame('player-done').includes('>Skip</button>'));
assert(!css.match(/[^{}]*\.notice[^{}]*\{[^}]*border-inline-start/));
for(const s of api.screens)for(const m of frame(s.id).matchAll(/data-(?:go|next)="([^"]+)"/g))assert(screen(m[1]),`${s.id}: missing ${m[1]}`);
for(const id of ['areas','second','checkin','movement','feedback']){
 const markup=frame(id);assert(markup.includes('<fieldset'));assert(markup.includes('type="radio"'));assert(markup.includes(`data-choice-next="${id}" disabled`));assert(!/arrow-up-right|arrow-down-right/.test(markup));
}
// Exercise actual delegated selection handlers. Selection does not navigate.
inputs=[{name:'checkin',value:'Worse',dataset:{next:'safety-check'},matches:s=>s==='.radio-choice input'}];
nextButtons=[{dataset:{choiceNext:'checkin'},disabled:true}];
const before=node('#ks-stage').innerHTML;
root.handlers.change({target:inputs[0]});assert.equal(node('#ks-stage').innerHTML,before);assert.equal(nextButtons[0].disabled,false);assert.equal(inputs[0].checked,true);
root.handlers.click({target:{closest:s=>s==='[data-choice-next]'?nextButtons[0]:null}});assert(node('#ks-stage').innerHTML.includes('screen-safety-check'));
api.answerMemory.areas={value:'Upper & mid back',next:'second'};
assert(!frame('second').includes('value="Upper &amp; mid back"'));assert(frame('second').includes('value="Neck"'));
inputs=[];nextButtons=[];
for(const id of ['plan','standard','balanced'])for(const length of ['quick','standard']){
 const control={dataset:{planId:id,planLength:length}};
 root.handlers.click({target:{closest:s=>s==='[data-plan-length]'?control:null}});
 const markup=frame(id),level=id==='plan'?'Gentle':'Balanced';
 assert(markup.includes(`class="plan-level">${level}`));assert(markup.includes(length==='quick'?'5 min · 5 guided steps':'10 min · 7 guided steps'));
 assert(markup.indexOf('plan-focal')<markup.indexOf('duration-choice'));assert(markup.indexOf('duration-choice')<markup.indexOf('movement-sequence'));
 assert.equal((markup.match(/class="sequence-number"/g)||[]).length,length==='quick'?5:7);
 assert(markup.split('class="action-zone"')[1].includes('Begin routine'));
 const begin={dataset:{go:'player',planStart:id}};root.handlers.click({target:{closest:s=>s==='[data-go]'?begin:null}});
 assert.equal(api.routineSample.level,level);assert.equal(api.routineSample.steps,length==='quick'?5:7);
}
for(const id of ['player','player-done','transition']){
 const markup=frame(id),footer=markup.split('class="action-zone"')[1];assert(footer);assert(footer.includes('data-go="stop"'));assert.equal((markup.match(/data-go="stop"/g)||[]).length,1);
 assert(markup.includes('movement-stage'));assert(markup.includes('timer-instrument'));
 if(id==='transition')assert(!markup.includes('routine-controls'));
 else {assert(markup.includes('routine-controls'));for(const label of id==='player-done'?['Repeat step','Alternative']:['Alternative','Skip','Pause'])assert(markup.includes(`>${label}</button>`));}
}
assert(frame('player-done').includes('Step complete'));
for(const [id,status] of Object.entries({player:'In progress · 1 min step','player-back':'In progress · 2 min step','alternative-active':'In progress · 1 min step',transition:'Next step ready · 30 sec rest','player-done':'Step complete','last-step':'Routine complete'})){
 const markup=frame(id);assert(markup.includes('data-timer-sub>')&&markup.includes(status+'</div>'),id+' sentence-case pacing status');
 const done=id==='player-done'||id==='last-step';
 assert.equal(markup.includes('timer-state-pill timer-state-pill-done'),done);
 assert.equal(markup.includes('class="timer-state-check" width="14" height="14"'),done,'Completion check is decorative and absent on transition/running states');
}
api.routineSample.steps=5;
assert(frame('last-step').includes('Neck mobility: side profile'));
api.routineSample.steps=7;
const standardFinal=frame('last-step');
assert(standardFinal.includes('Upper & mid back')&&standardFinal.includes('7 of 7')&&standardFinal.includes('data-diagram-kind="thoracic-open"'),'Standard final-step metadata and media agree');
api.routineSample.steps=5;
assert(frame('last-step').includes('5 of 5')&&frame('last-step').includes('data-diagram-kind="neck-glide"'),'Quick final-step metadata and media agree');
for(const id of ['saved','rest-saved','ended','reset-sent','reminder-on','password-done'])assert(!frame(id).includes('bigmark-caution'),id+' confirmation uses the default success hue');
for(const id of ['stop','save-error','reminder-blocked','offline','unavailable'])assert(frame(id).includes('bigmark bigmark-caution'),id+' retains caution semantics');
for(const id of ['today','ready','today-paused','today-done'])assert(frame(id).includes('<p>Neck · Upper & mid back</p>'),id+' consistent focus summary');
assert(frame('player').split('class="action-zone"')[1].includes('disabled'));
assert(!screen('welcome').html.includes('class="spacer"'));assert(screen('welcome').html.includes('welcome-preview'));
for(const id of ['today','ready']){const s=screen(id).html;assert.equal((s.match(/class="hero"/g)||[]).length,1);assert(s.includes('class="week"'));assert(s.includes('focus-summary'));}
assert(screen('withheld').html.indexOf('safety-focal')<screen('withheld').html.indexOf('View my history'));assert(screen('withheld').html.includes('class="btn quiet" data-go="history"'));
assert(!screen('history').html.includes('class="panel'));assert(screen('history').html.indexOf('history-timeline')<screen('history').html.indexOf('Browse by area'));
assert(screen('history').html.includes('class="area-browse-grid"'));
assert(screen('history').html.includes('aria-label="Neck · 2 this week"'));
assert(screen('history').html.includes('aria-label="Upper & mid back · 1 this week"'));
assert.equal((screen('history').html.match(/class="area-browse-choice"/g)||[]).length,2);
assert(screen('data').html.indexOf('retention-note')<screen('data').html.indexOf('destructive-section'));assert(screen('data').html.includes('aria-labelledby="delete-heading"'));
// Pass 4 explicitly refines the old .96 press to .97; keep the reduced-motion guard assertion.
assert(css.includes('grid-template-columns: repeat(3,minmax(0,1fr))'));assert(css.includes('transform: scale(0.97)'));assert(css.includes('@media (prefers-reduced-motion: no-preference)'));
assert(402-2*20-2*16-12-24>280);
console.log(JSON.stringify({screens:82,tests:'Routes, native-radio state, explicit continuation, unchanged levels across duration switches, numbered sequences, routine footer isolation, history/data hierarchy, embedded CSS synchronization',answerLabelMeasure:'294px at 402px master (source calculation)',notVerified:['Rendered 402×874 fit','320/375px, 200% zoom, RTL and German stress tests','Screen reader output','Browser motion and focus behavior'],result:'Source/state checks passed'},null,2));
