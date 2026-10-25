// Attach measured delta provenance after the browser sweep and PNG manifest rebuild.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const sharp=require('/Users/chiemerieonyeanusi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const read=n=>JSON.parse(fs.readFileSync(path.join(__dirname,n),'utf8'));
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
async function main(){
 const file=path.join(__dirname,'kineo-pass5-browser-results.json'),report=read('kineo-pass5-browser-results.json');
 assert.equal(report.sourceSHA256,hash(fs.readFileSync(path.join(__dirname,'kineo-v1.1-canvas.html'))));
 assert.equal(report.stylesheetSHA256,hash(fs.readFileSync(path.join(__dirname,'kineo-tokens.css'))));
 assert.equal(report.pngs.length,200);const updated=report.pngs.filter(p=>p.pass==='5D'),reused=report.pngs.filter(p=>p.pass!=='5D');
 assert.equal(updated.length,84);assert.equal(reused.length,116);
 for(const p of reused){const encoded=await sharp(p.jpegPath).png().toBuffer();assert.equal(hash(encoded),p.sha256,'Retained PNG differs from its original native raster: '+p.path);}
 report.manualInspection={pass:'5D',date:'2026-10-25',reviewedSheets:['01','03','04','06','07','11','12'],additionalIndividualPNGs:['11 focus area light','54 upper back history light','38 upper back movement dark'],reviewers:['Implementation reviewer','Fresh independent still-image reviewer'],sixScopedFixes:'Visibly resolved in inspected captures; notice clearance additionally measured across six palettes',fullDeviceSignoff:false,motionScore:null,visualScores:{identity:9,spatial:8.8,typography:8.7,surfaces:8.9,ergonomicsVisiblePresentationOnly:8.8},standingTargetPerDimension:9.2,targetReached:false};
 const notice=read('kineo-pass5d-notice-clearance.json');assert.equal(notice.length,6);assert(notice.every(m=>m.clearance>=8&&m.scrollTop===0&&m.rowHeights.every(h=>h>=72)),'Notice must clear fade at initial fold in all six palettes');
 report.delta={pass:'5D',recapturedMain:48,recapturedComparisons:36,reusedUnchanged:116,reusedRasterHashChecks:116,allFilesHashVerified:200,noticeMeasurements:notice,baselineArchive:'kineo-pass5d-before/',screenshots:'Native IAB JPEG raster decoded to PNG without resizing; 402×874 layout at CSS zoom:2; not native-device evidence'};
 report.accessibilitySweep={path:'kineo-pass5b-axe-results.json',audits:492,violations:read('kineo-pass5b-axe-results.json').results.reduce((n,r)=>n+r.violations.length,0),incomplete:read('kineo-pass5b-axe-results.json').results.reduce((n,r)=>n+r.incomplete.length,0)};
 fs.writeFileSync(file,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({delta:report.delta,manualInspection:report.manualInspection,axe:report.accessibilitySweep},null,2));
}
main().catch(e=>{console.error(e);process.exitCode=1});
