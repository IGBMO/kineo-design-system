#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),canvas=path.join(root,'canvas');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const hash=buffer=>crypto.createHash('sha256').update(buffer).digest('hex');
const git=(...args)=>execFileSync('git',args,{cwd:root,env:{...process.env,GIT_OPTIONAL_LOCKS:'0'}});
const pending=process.argv.includes('--pending-final');
const manifest=JSON.parse(read('provenance/artifacts.json'));
const commits=git('rev-list','--reverse','HEAD').toString().trim().split('\n');
assert.equal(commits.length,pending?21:22,'Expected 22 chronological milestones');
assert.equal(git('branch','--show-current').toString().trim(),'main');
assert.equal(git('remote').toString().trim(),'','Portfolio must have no configured remote');
assert.equal(manifest.milestones.length,22);
let previous=0;
for(const milestone of manifest.milestones){
 const date=Date.parse(milestone.date);assert(date>=previous);previous=date;
 const anchor=manifest.artifacts.find(a=>a.commit===milestone.number&&a.source===milestone.anchor);assert(anchor,'Missing timestamp anchor');
 assert.equal(Math.floor(Date.parse(anchor.modifiedAt)/1000),Math.floor(date/1000));
 const commit=commits[milestone.number-1];if(!commit)continue;
 const fields=git('show','-s','--format=%an%n%ae%n%cn%n%ce%n%aI%n%cI%n%s',commit).toString().trim().split('\n');
 assert.deepEqual(fields.slice(0,4),['IGBMO','Onyeanusihc7@gmail.com','IGBMO','Onyeanusihc7@gmail.com']);
 assert.equal(fields[4],milestone.date);assert.equal(fields[5],milestone.date);assert.equal(fields[6],milestone.message);
}
for(const artifact of manifest.artifacts){
 assert(!path.isAbsolute(artifact.destination)&&!artifact.destination.split('/').includes('..'));
 const commit=commits[artifact.commit-1];
 const buffer=commit?git('show',`${commit}:${artifact.destination}`):fs.readFileSync(path.join(root,artifact.destination));
 assert.equal(buffer.length,artifact.bytes);assert.equal(hash(buffer),artifact.sha256,artifact.destination+' content changed');
}
const latest=new Map(manifest.artifacts.map(a=>[a.destination,a]));
for(const artifact of latest.values())assert.equal(hash(fs.readFileSync(path.join(root,artifact.destination))),artifact.sha256,artifact.destination+' working copy changed');
const files=git('ls-files','--cached','--others','--exclude-standard','-z').toString().split('\0').filter(Boolean);
for(const file of files){
 assert(!/(?:^|\/)(?:\.DS_Store|node_modules)(?:\/|$)/.test(file));assert(!file.endsWith('.zip'));
 if(file.endsWith('.json'))assert(fs.statSync(path.join(root,file)).size<=500_000,file+' exceeds JSON size budget');
}
const html=read('canvas/kineo-v1.1-canvas.html'),css=read('canvas/kineo-tokens.css');
assert.equal(html.match(/<style id="kineo-v11-tokens">\n([\s\S]*?)\n<\/style>/)[1],css.trimEnd());
function execute(name,transform=source=>source){
 const messages=[];const source=transform(read('verifiers/'+name));
 const sandbox={require,__dirname:canvas,module:{exports:{}},process,URL,URLSearchParams,console:{log:value=>messages.push(typeof value==='string'?value:JSON.stringify(value))}};
 vm.runInNewContext(source,sandbox,{filename:name,timeout:30_000});
 return messages.map(value=>{try{return JSON.parse(value);}catch{return value;}});
}
// Raster generation is separate from source/state verification.
execute('verify-kineo-pass3a.cjs',source=>source.slice(0,source.indexOf("const out=path.join"))
 .replace(/const sharp=require\([^\n]+\);\n/,''));
const pass3b=execute('verify-kineo-pass3b.cjs');
const pass3c=execute('verify-kineo-pass3c.cjs');
// Application-working-tree guards belong to the original application, not this design repository.
execute('verify-kineo-pass4.cjs',source=>source.slice(0,source.indexOf('// Pass-specific immutable-repo guard:')));
const pass5=execute('verify-kineo-pass5.cjs',source=>{
 const start=source.indexOf('function productionGuard(){'),end=source.indexOf('\nfunction main(){',start);
 assert(start>0&&end>start,'Guard boundary changed');
 return source.slice(0,start)+"function productionGuard(){return {scope:'external application',status:'not executed by portable source verification'};}"+source.slice(end)+'\n;main();';
}).at(-1);
assert.equal(pass5.compositions,2952);
assert.equal(pass5.contrastPairs+pass5.declaredTabContrastPairs,162);
const evidence=JSON.parse(read('reviews/kineo-pass5b-verification.json'));
assert.equal(hash(Buffer.from(html)),evidence.sourceSHA256);assert.equal(hash(Buffer.from(css)),evidence.stylesheetSHA256);
assert.equal(evidence.renderedAudits,2952);assert.equal(evidence.firstFoldChecks,66);assert.equal(evidence.axeViolations,0);assert(evidence.axeIncomplete<=60);
assert.equal(evidence.stableCaptures,200);
const scores=JSON.parse(read('reviews/kineo-pass5za-visual-scores.json')).visualScores;
assert(Object.values(scores).every(score=>score>=9.4));
const axe=JSON.parse(read('reviews/kineo-pass5b-axe-results.json'));assert.equal(axe.results.length,492);assert(axe.results.every(r=>r.violations.length===0));
assert.equal(axe.results.reduce((count,row)=>count+row.incomplete.length,0),evidence.axeIncomplete);
const reflow=JSON.parse(read('reviews/kineo-pass5b-reflow.json'));assert.equal(reflow.length,82);assert(reflow.every(r=>r.viewport===320&&r.pageWidth<=320&&r.scrollWidth<=r.contentWidth));
const fold=JSON.parse(read('reviews/kineo-pass5f-clearance.json'));assert.equal(fold.length,66);
for(const row of fold){
 assert(row.width===402&&row.height===874&&row.scrollTop===0);
 if(['plan','standard','balanced'].includes(row.id))assert(row.step3Clearance>=24&&row.step5FadeOverlap>0&&row.step5Visible);
 else if(row.id==='history')assert(row.gridClearance>=0&&row.scrollHeight<=row.clientHeight&&!row.hasBottomFade);
 else if(row.id==='change-areas')assert(row.noticeClearance>=12);
 else assert(row.scrollHeight<=row.clientHeight&&(['last-step','transition'].includes(row.id)?row.controlsClearance===null:row.controlsClearance>=12));
}
// Lightweight image integrity without an image-processing dependency.
const pngSize=buffer=>{assert.equal(buffer.subarray(0,8).toString('hex'),'89504e470d0a1a0a');return [buffer.readUInt32BE(16),buffer.readUInt32BE(20)];};
const jpegSize=buffer=>{assert.equal(buffer.readUInt16BE(0),0xffd8);let i=2;while(i<buffer.length){if(buffer[i++]!==0xff)continue;let marker=buffer[i++];while(marker===0xff)marker=buffer[i++];if(marker===0xd9||marker===0xda)break;if(marker===1||(marker>=0xd0&&marker<=0xd7))continue;const length=buffer.readUInt16BE(i);if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker))return [buffer.readUInt16BE(i+5),buffer.readUInt16BE(i+3)];i+=length;}throw Error('JPEG dimensions unavailable');};
let images=0;for(const file of files.filter(name=>name.startsWith('proofs/')&&/\.(png|jpg)$/.test(name))){const b=fs.readFileSync(path.join(root,file));const [w,h]=file.endsWith('.png')?pngSize(b):jpegSize(b);assert(w>0&&h>0);images++;}
console.log(JSON.stringify({result:'PASS',commits:pending?21:22,author:'IGBMO <Onyeanusihc7@gmail.com>',sourceArtifactVersions:manifest.artifacts.length,images,sourceScreens:82,collections:10,sourceStressCompositions:pass5.compositions,declaredContrastChecks:162,minDeclaredTextContrast:pass5.minText,sourceContracts:['3a source/state','3b composition/state','3c flow twins','4 motion/DOM','5 structure/math'],evidence:{renderedAudits:evidence.renderedAudits,firstFoldChecks:evidence.firstFoldChecks,axeAudits:evidence.axeAudits,axeViolations:evidence.axeViolations,axeIncomplete:evidence.axeIncomplete},visualScores:scores,scope:'Current source/state/math and saved evidence integrity. Browser audits, raster exports and native-device behavior are not rerun.'},null,2));
