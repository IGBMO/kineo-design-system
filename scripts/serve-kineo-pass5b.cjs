// Loopback-only, allowlisted preview. No directory listing or arbitrary file access.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {inspect}=require('./export-kineo-v1.1.cjs');
const {productionGuard,contrastMatrix}=require('./verify-kineo-pass5.cjs');
const token=crypto.randomBytes(24).toString('hex');
const productionBefore=productionGuard();
const allowed=new Map([
 ['/kineo-v1.1-canvas.html',['kineo-v1.1-canvas.html','text/html; charset=utf-8']],
 ['/kineo-tokens.css',['kineo-tokens.css','text/css; charset=utf-8']],
 ['/lucide.js',['lucide.js','text/javascript; charset=utf-8']],
 ['/pass5za.js',['kineo-pass5za-browser.js','text/javascript; charset=utf-8']],
 ['/axe.min.js',['kineo-pass5b-tools/package/axe.min.js','text/javascript; charset=utf-8']],
]);
const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1');
 if(req.method==='POST'&&['/__save-clearance','/__save-reflow'].includes(url.pathname)&&req.headers['x-kineo-review']===token){
  try{const chunks=[];let length=0;for await(const chunk of req){length+=chunk.length;if(length>2e6)throw Error('Report too large');chunks.push(chunk);}const rows=JSON.parse(Buffer.concat(chunks));const clearance=url.pathname==='/__save-clearance';if(!Array.isArray(rows)||rows.length!==(clearance?66:82))throw Error('Wrong audit count');fs.writeFileSync(path.join(__dirname,clearance?'kineo-pass5f-clearance.json':'kineo-pass5b-reflow.json'),JSON.stringify(rows,null,2)+'\n');res.writeHead(200);return res.end('Saved');}catch(error){res.writeHead(400);return res.end(error.message);}
 }
 if(req.method==='POST'&&url.pathname==='/__save-axe'&&req.headers['x-kineo-review']===token){
  try{
   const chunks=[];let length=0;for await(const chunk of req){length+=chunk.length;if(length>40e6)throw Error('Report too large');chunks.push(chunk);}
   const report=JSON.parse(Buffer.concat(chunks));if(report.results?.length!==492)throw Error('Expected 492 axe audits');
   report.productionAfter=productionGuard();fs.writeFileSync(path.join(__dirname,'kineo-pass5b-axe-results.json'),JSON.stringify(report,null,2)+'\n');res.writeHead(200);return res.end('Saved axe results');
  }catch(error){res.writeHead(400);return res.end(error.message);}
 }
 if(req.method==='POST'&&url.pathname==='/__save-report'&&req.headers['x-kineo-review']===token){
  try{
   const chunks=[];let length=0;for await(const chunk of req){length+=chunk.length;if(length>25e6)throw Error('Report too large');chunks.push(chunk);}
   const report=JSON.parse(Buffer.concat(chunks));
   if(!Array.isArray(report.audits)||report.audits.length!==2952)throw Error('Expected all 2952 audits');
   const sha=name=>crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname,name))).digest('hex');
   Object.assign(report,{sourceSHA256:sha('kineo-v1.1-canvas.html'),stylesheetSHA256:sha('kineo-tokens.css'),productionBefore,productionAfter:productionGuard(),tokenContrast:contrastMatrix()});
   fs.writeFileSync(path.join(__dirname,'kineo-pass5-browser-results.json'),JSON.stringify(report,null,2)+'\n');
   res.writeHead(200);return res.end('Saved 2952 rendered audits');
  }catch(error){res.writeHead(400);return res.end(error.message);}
 }
 if(req.method==='GET'&&url.pathname==='/review.html'){
  const html=fs.readFileSync(path.join(__dirname,'kineo-v1.1-canvas.html'),'utf8');
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
  return res.end(html.replace('</body>','<script src="/axe.min.js"></script><script src="/review.js"></script><script src="/pass5za.js"></script></body>'));
 }
 if(req.method==='GET'&&url.pathname==='/review.js'){
  res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-store'});
  return res.end('const inspect='+inspect.toString()+';\nconst reviewToken='+JSON.stringify(token)+';\n'+fs.readFileSync(path.join(__dirname,'kineo-pass5b-browser.js'),'utf8'));
 }
 const entry=allowed.get(url.pathname);
 if(req.method!=='GET'||!entry){res.writeHead(404);return res.end('Not found');}
 res.writeHead(200,{'Content-Type':entry[1],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
 fs.createReadStream(path.join(__dirname,entry[0])).pipe(res);
});
server.listen(0,'127.0.0.1',()=>console.log('Kineo preview: http://127.0.0.1:'+server.address().port+'/kineo-v1.1-canvas.html?export=true&screen=welcome&appearance=light&__variant=tactile&stress=default'));
