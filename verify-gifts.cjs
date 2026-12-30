// Run from the project root with Playwright and Chromium available.
const browserType=process.env.BROWSER==='webkit'?'webkit':'chromium';
const engine=require('playwright')[browserType];
const fs=require('node:fs'),url=require('node:url'),assert=require('node:assert/strict');
fs.mkdirSync('.private/unboxing',{recursive:true});
const local=p=>url.pathToFileURL(process.cwd()+'/'+p).href;
(async()=>{const browser=await engine.launch(browserType==='webkit'?{}:{args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']});
try{
const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1});
const page=await context.newPage();page.setDefaultTimeout(6500);const errors=[];
page.on('pageerror',err=>{console.error('ERROR',err.stack);errors.push(err.message)});
const js=(fn,arg)=>page.evaluate(fn,arg);
const wait=t=>page.waitForTimeout(t);
const shoot=async(name,ms=140)=>{await wait(ms);await page.screenshot({path:'.private/unboxing/'+browserType+'-'+name+'.png'})};
const go=async(i=7)=>js(i=>{document.getElementById('chapters').click();document.querySelector('[data-page="'+i+'"]').click()},i);
const click=s=>js(s=>document.querySelector(s).click(),s);
const tap=s=>page.locator(s).first().tap();
const start=async (reduce=true,path='index.html')=>{await page.emulateMedia({reducedMotion:reduce?'reduce':'no-preference'});await page.goto(local(path));await page.waitForSelector('.cover');if(!reduce)await tap('.op-skip');await js(()=>document.fonts.ready);await wait(230);await go();};
await start(true,process.argv[2]||'index.html');
const count=async()=>js(()=>+document.querySelector('.parcel-meter progress').value);
const final=async()=>page.locator('dialog.parcel-final[open]').count();
const drag=async()=>{await page.mouse.move(145,380);await page.mouse.down();await page.mouse.move(223,393,{steps:8});await page.mouse.up()};
const sel=id=>'[data-gift="'+id+'"]';
let n=await count();
const seen=new Set();
const single=async id=>{
 console.log(id);
 await tap(sel(id));await page.waitForSelector('dialog.presented');assert.equal(await count(),n);
 const steps=page.locator('dialog .primary');
 for(let i=0;i<4 && !(await steps.innerText()).includes('Sudah')&&!(await steps.innerText()).includes('Kembali');i++)await steps.tap();
 assert.ok((await steps.innerText()).match(/Sudah|Kembali/));
 assert.equal(await final(),0);
 if(id==='capy-1'||id==='capy-5'){
    assert.equal(await page.locator('.sealed-carton img').count(),1);
    assert.equal(await page.locator('.toy-photo,.blouse-switch').count(),0);
    await shoot(id+'-sealed');
    await tap('.sealed-carton');await page.waitForSelector('dialog.near');await tap('.gv-zoom');
 }else if(id==='nails'){
   for(let i=0;i<10;i++){
    let s='[data-nail="'+i+'"]';await tap(s);assert.equal(await page.locator(s).getAttribute('aria-pressed'),'true');await tap(s);
   }
 }else if(id.startsWith("lens-")){
    for(let s of ['.cap-white','.cap-pink']){await tap(s);assert.equal(await page.locator(s).getAttribute('aria-pressed'),'true');}
 }else if(id==='liora'){
    assert.ok(await js(()=>document.querySelector('.liora-mesh').dataset.vertices>50000));await tap('.blouse-switch');await page.waitForSelector('.blouse-photo');await tap('.blouse-switch');
 }else if(id==='lily-gift'){await tap('.true-bouquet');await page.waitForSelector('.true-bouquet.sway');}
 else if(id==='pink-ribbon'){await tap('.bow-jewel');await page.waitForSelector('dialog.near');await tap('.gv-zoom')}
 else if(id==='palette'){for(const el of await page.locator('.pan').all())await el.tap();assert.equal(await page.locator('.swatches .worn').count(),await page.locator('.pan').count())}
 else if(id.startsWith('puff-')){await tap('button.puff');await page.waitForSelector('.puff.squish')}
 else if(id.startsWith('pin-')){for(const el of await page.locator('.spot').all()){await el.tap();await tap('.gv-zoom')}}
 else if(id==='heart-ring'){await tap('.gv-undo');await shoot('closed-jewel');await tap('dialog .primary');}
 await drag();
 if(id==='liner'){assert.ok(await js(()=>document.querySelector('.sheet canvas').getContext('2d').getImageData(0,0,840,700).data.some(v=>v)));await tap('.wipe')}
 if(id==='hairfix'||id==='contact-b'||id==='capy-4')await shoot(id+'-turned');
 await tap('.gv-zoom');await page.waitForSelector('dialog.near');await tap('.gv-zoom');await steps.tap();await page.waitForSelector('dialog.gift-view',{state:'detached'});
 if(!seen.has(id))n++;seen.add(id);assert.equal(await count(),n);assert.equal(await final(),Number(n===27));assert.deepEqual(errors,[]);
};
console.log('packets',await page.locator('.packet').count());
assert.equal(await page.locator('.capy-shelf .packet').count(),5);
assert.equal(await page.locator('.packet[aria-disabled=true]').count(),0);
for(const i of ['capy-1','capy-5','capy-2','capy-2','capy-3','capy-4','lily-gift','heart-ring'])await single(i);
await tap('[data-bag=ivory]');await tap('[data-action=gift-step]');await single('liora');await single('wony');await tap('.page [data-action=back]');await tap('[data-bag=pink]');
for(let i=0;i<5;i++)await tap('[data-action=gift-step]');
await page.waitForSelector('.tray-open');
for(let id of await js(()=>Array.from(document.querySelectorAll('.cell[data-gift]'),el=>el.dataset.gift)))await single(id);
await shoot('end-'+n);console.log('checked',seen.size,n,errors);
assert.equal(n,27);assert.equal(seen.size,27);
const expected=await js(()=>{
  const {recipient,sender,gifts}=window.letter;
  return [gifts.delivery,gifts.wish,gifts.done].map(line=>line.replaceAll('{name}',recipient).replaceAll('{from}',sender));
});
assert.deepEqual(await page.locator('.closing-letter p').allTextContents(),expected);
await tap('.parcel-final .primary');await wait(120);await tap('.page .actions .primary');await tap('.page .skip');await page.waitForSelector('.parcel-final');console.log('Final and replay passed');

}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
