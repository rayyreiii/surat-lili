// Repackage the deployed editor for direct review from a download.
// Only the already sealed manifest is copied. No invitation is needed to build.
import { readFile, writeFile } from 'node:fs/promises';
const read=async file=>(await readFile(new URL(file,import.meta.url),'utf8')).replaceAll('\r\n','\n');
const revision='a669deba9fecd863922f408053df8981fe7a6fce';
const mediaRoot='https://raw.githubusercontent.com/Klosop/surat-lili/'+revision+'/';
const canonical='https://klosop.github.io/surat-lili/';
function replace(text,from,to){
  if(!text.includes(from))throw new Error('Missing review template marker: '+from);
  return text.replace(from,()=>to);
}
const source=await read('editor.js');
const payload=source.match(/const content=Uint8Array\.from\(atob\('([A-Za-z0-9+/=]+)'\)/)?.[1];
if(!payload)throw Error('Missing encrypted manifest');
let boot=await read('src/pages-boot.js');
boot=replace(boot,'__SEALED_PACKAGE__',payload);
boot=replace(boot,'location.hash.slice(1)','invitation');
boot=replace(boot,'kit.assets=mediaStore(kit.files,key);',`for(const meta of Object.values(kit.files)){
    if(!/^media\\/[a-z0-9-]+\\.bin\\?v=[a-f0-9]+$/.test(meta.url))throw Error('Invalid asset reference');
    meta.url='${mediaRoot}'+meta.url;
  }
  kit.assets=mediaStore(kit.files,key);`);
// Keep drafts isolated from the published website, and make draft links
// resolve to the canonical editor instead of a path on the uploader's device.
boot=replace(boot,'location.origin+location.pathname',JSON.stringify(canonical));
boot=replace(boot,"location.pathname.split('/').filter(Boolean)[0] || 'editor'","'repository-review-a669deb'");
let controls=await read('src/editor-controls.js');
controls=replace(controls,'if(!assets){\n        // The offline file',"if(!assets||location.protocol==='file:'){\n        // The offline file");
controls=replace(controls,"new URLSearchParams(location.search).get('preview')","'gifts'");
// The sealed layout holds the gift room from the revision above. Run the room in
// src/site in its place as soon as that one registers, when its art is ready.
// If the new room cannot start, the sealed room stays in use.
const room=await read('src/site/gifts.js'),roomStyle=await read('src/site/gift-lights.css');
const upgrade=`<script>(()=>{
  let room;
  Object.defineProperty(window,'giftRoom',{configurable:true,get:()=>room,set(sealed){
    Object.defineProperty(window,'giftRoom',{configurable:true,writable:true,value:sealed});
    try{
      window.giftClosing=[...String(sealed.mount).matchAll(/<p>([^<$]+)<\\/p>/g)].map(m=>m[1].trim());
      (0,eval)(${JSON.stringify(room)});
      const style=document.createElement('style');style.textContent=${JSON.stringify(roomStyle)};document.head.append(style);
    }catch(error){window.giftRoom=sealed;console.warn('Using the sealed gift room',error.name);}
  }});
})()</script>`;
controls=replace(controls,'function createLetter(',`const roomUpgrade=${JSON.stringify(upgrade).replaceAll('<','\\u003c')};
const withRoom=before=>before.replace(/<head[^>]*>/i,tag=>tag+roomUpgrade);
function createLetter(`);
controls=replace(controls,'new Blob([template.before,','new Blob([withRoom(template.before),');
controls=replace(controls,'frame.srcdoc=template.before+','frame.srcdoc=withRoom(template.before)+');
const form=await read('src/invitation.html');
let page=await read('index.html');
const intro=page.indexOf('  <h1>Membuka suratmu');
const end=page.indexOf('  <noscript>',intro);
if(intro<0||end<0)throw Error('Missing editor shell');
page=page.slice(0,intro)+form+'\n'+page.slice(end);
page=replace(page,'<title>Surat Lili · Editor</title>','<title>Surat Lili · Ruang hadiah</title>');
page=replace(page,'setTimeout(window.openingError,12000);','');
const external=page.match(/<script src="editor\.js[^"]+"[^>]*><\/script>/)?.[0];
if(!external)throw Error('Cannot locate the editor script');
const contents=[
  "async function startReview(invitation){'use strict';",
  await read('src/pages-media.js'), boot, controls,
  "message.remove();q('workspace').hidden=false;performance.mark('editor-ready');",
  '}',
  await read('src/invitation.js')
].join('\n');
if(/<\/script/i.test(contents))throw Error('Unexpected closing script tag');
page=replace(page,external,'<script>\n'+contents+'\n</script>');
await writeFile(new URL('Buka-Hadiah.html',import.meta.url),page);
console.log('Created Buka-Hadiah.html from the encrypted manifest.');
