#!/usr/bin/env node
'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),port=Number(process.env.PORT||8000);
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.json':'application/json','.pdf':'application/pdf','.md':'text/plain; charset=utf-8'};
const server=http.createServer((req,res)=>{
 if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end();}
 let relative;try{relative=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);}catch{res.writeHead(400);return res.end();}
 if(relative==='/')relative='/canvas/kineo-v1.1-canvas.html';
 const segments=relative.split('/').filter(Boolean);
 if(segments.some(part=>part.startsWith('.')||part==='node_modules')){res.writeHead(404);return res.end();}
 const file=path.resolve(root,'.'+relative);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}
 if(!types[path.extname(file)]){res.writeHead(404);return res.end();}
 res.writeHead(200,{'Content-Type':types[path.extname(file)],'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'});
 if(req.method==='HEAD')return res.end();fs.createReadStream(file).pipe(res);
});
server.listen(port,'127.0.0.1',()=>console.log(`Kineo canvas: http://127.0.0.1:${server.address().port}\nResearch: http://127.0.0.1:${server.address().port}/research/index.html`));
