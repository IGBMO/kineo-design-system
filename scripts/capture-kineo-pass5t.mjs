// Supported IAB screenshot API; page-space clips include the current scroll offset.
export function createCapture({tab,fs,sharp,outDir,manifest}) {
 return async function captureOne(index) {
  const option=await tab.playwright.locator('#review-capture-job option').nth(index).textContent();
  const [kind,direction,number,theme]=option.split(' ');
  const item=manifest.find(p=>p.kind===kind&&p.direction===direction&&p.index===Number(number)&&p.theme===theme);
  if(!item)throw Error('Missing manifest entry '+option);
  await tab.playwright.locator('#review-capture-job').selectOption(String(index));
  await tab.playwright.locator('.ks-bar b').click();
  await tab.playwright.getByText(option+' · ready',{exact:true}).waitFor({state:'visible'});
  await tab.playwright.locator('.screen-'+item.id).waitFor({state:'visible'});
  const geometry=await tab.playwright.evaluate(()=>{
   const phone=document.querySelector('.phone'),r=phone.getBoundingClientRect();
   return {box:{x:r.x,y:r.y,width:r.width,height:r.height},scrollX,scrollY,dpr:devicePixelRatio,mode:document.querySelector('#kineo-studio').dataset.appearance};
  });
  if(geometry.mode!==theme)throw Error('Wrong appearance '+option);
  const clip={x:(geometry.box.x+geometry.scrollX)*geometry.dpr,y:(geometry.box.y+geometry.scrollY)*geometry.dpr,width:geometry.box.width*geometry.dpr,height:geometry.box.height*geometry.dpr};
  let last=null,accepted=null,attempts=0;
  for(;attempts<10;attempts++){
   const b=Buffer.from(await tab.screenshot({clip})),meta=await sharp(b).metadata();
   if(meta.width!==804||meta.height!==1748)throw Error('Wrong native screenshot size '+option+': '+meta.width+'×'+meta.height);
   if(last?.equals(b)){accepted=b;break;}last=b;
  }
  if(!accepted)throw Error('Unstable capture '+option);
  await fs.writeFile(item.jpegPath,accepted);
  Object.assign(item,{box:geometry.box,clip,scrollX:geometry.scrollX,scrollY:geometry.scrollY,dpr:geometry.dpr,devicePixelRatio:geometry.dpr,pass:'5T',capturedAt:new Date().toISOString(),stable:true,attempts:attempts+1});
  await fs.writeFile(outDir+'/kineo-pass5-variant-proofs/native-jpeg/manifest.json',JSON.stringify(manifest,null,2)+'\n');
  return option;
 };
}
