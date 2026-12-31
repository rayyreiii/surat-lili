// Two bags, one pink box and eighteen presents. The products stay as photographed;
// names and messages live in content.js, quantities and layout live here.
(() => {
'use strict';
const art=window.giftArt;
const pic=(name,cls='')=>`<img class="${cls}" src="${art[name]}" alt="" draggable="false">`;
const pinned=(cell,spots,flat)=>({kind:'pin',cell,spots,flat});
// Grid areas read row / column / end row / end column on a 12 by 24 tray.
const things={
  liora:{kind:'dress',art:'top-liora',size:[84,67.7]},
  wony:{kind:'dress',art:'top-wony',size:[80,94.9]},
  palette:{kind:'palette',cell:'1/1/4/16',thumb:'palette-lid'},
  mirror:{kind:'mirror',cell:'1/16/5/25',thumb:'mirror-box',opened:'mirror-stand mirror-back'},
  'pin-snow-lilac':pinned('4/1/5/9',[[15,60,'Kepingan salju kiri'],[33,35,'Kepingan salju atas'],[49,64,'Kepingan salju kanan'],[74,50,'Tulisan Flower Knows']],true),
  'pin-snow-pink':pinned('4/9/5/16',[[15,51,'Kepingan salju kiri'],[33,28,'Kepingan salju atas'],[47,60,'Kepingan salju kanan'],[73,45,'Tulisan Flower Knows']],true),
  'pin-bunny-white':pinned('5/1/7/9',[[32,33,'Kelinci kiri'],[65,28,'Kelinci kanan'],[49,71,'Hati merah muda']]),
  'pin-bunny-pink':pinned('5/9/7/17',[[36,33,'Kelinci kiri'],[74,38,'Kelinci kanan'],[53,64,'Hati biru muda']]),
  blush:{kind:'blush',cell:'5/17/8/25',thumb:'blush-lid'},
  comb:{kind:'comb',cell:'7/1/11/7',thumb:'comb'},
  brush:{kind:'brush',cell:'7/7/11/11',thumb:'brush'},
  liner:{kind:'liner',cell:'7/11/11/14',thumb:'liner'},
  hairfix:{kind:'hairfix',cell:'7/14/11/17'},
  nails:{kind:'nails',cell:'8/17/11/25',thumb:'nail-set'},
  'puff-1':{kind:'puff',cell:'11/1/13/6',thumb:'puff-box',opened:'puff'},
  'puff-2':{kind:'puff',cell:'11/6/13/11',thumb:'puff-box',opened:'puff'},
  'lens-1':{kind:'lens',cell:'11/11/13/18',thumb:'lens-box'},
  'lens-2':{kind:'lens',cell:'11/18/13/25',thumb:'lens-box'}
};
const inBag=['liora','wony'], inBox=Object.keys(things).filter(id=>things[id].cell);
const nails=[[14.62,10.19,12.62],[27.12,7.62,15],[41.31,7.62,16.19],[57,8,13.31],[71.62,6.62,17.62],[9.88,56.69,20.56],[30.5,58.12,14.44],[44.31,57.75,15],[60.19,58.19,14.06],[74.44,58.31,12.94]];
const pans=[[26,31,41,38,'#dfbfb9'],[76.5,31,41,38,'#c79897'],[15.5,72,19,30,'#a89088'],[33.5,72,19,30,'#9c8875'],[50,71,12,40,'#a19186'],[68,72,19,30,'#7d665f'],[86.5,72,19,30,'#5b4f46']];
const heart='M140 4C113 5 87 16 67 29C46 41 26 64 15 81C4 98 2 111 1 131C0 150 3 172 9 197C14 222 23 254 33 281C42 307 44 323 68 355C91 386 143 440 173 470C202 499 224 519 245 532C265 544 279 548 297 547C314 545 327 538 350 525C373 511 405 493 435 466C464 438 501 398 527 361C552 323 573 278 586 243C598 208 604 180 602 151C599 121 586 87 573 66C559 44 538 30 520 20C501 9 482 2 461 1C439 0 415 7 389 14C362 21 329 41 302 43C274 44 252 27 225 21C198 14 166 2 140 4Z';
// What was already opened stays that way while the letter is being read.
let kept;
// The letter remembers opened gifts on this device. Only gift IDs are stored.
const memoryKey='surat-lili-gifts-v1';
function recall(){
  try{return JSON.parse(localStorage.getItem(memoryKey))||{};}catch{return {};}
}
function remember(){
  try{localStorage.setItem(memoryKey,JSON.stringify({seen:[...kept.seen],done:kept.done}));}catch{}
}
function reset(){
  const saved=recall(),seen=new Set(Array.isArray(saved.seen)?saved.seen.filter(id=>Object.hasOwn(things,id)):[]);
  kept={view:'bags',ivory:0,box:0,seen,at:{},done:saved.done===true&&seen.size===Object.keys(things).length};
}
function wrapAgain(){
  try{localStorage.removeItem(memoryKey);}catch{}
  kept={view:'bags',ivory:0,box:0,seen:new Set(),at:{},done:false};
}
reset();

const satin=(id,a,b,c)=>`<linearGradient id="${id}" x1="0" y1="0" x2=".35" y2="1"><stop stop-color="${a}"/><stop offset=".42" stop-color="${b}"/><stop offset=".58" stop-color="${a}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
let serial=0;
function tie(cls='',tones=['#fffaf0','#f3d6cf','#d9a3a4']){
  const g='gift-satin-'+(++serial);
  return `<svg class="tie ${cls}" viewBox="0 0 200 170" aria-hidden="true"><defs>${satin(g,...tones)}</defs>
  <g stroke="#b8707c" stroke-width="1.1" stroke-linejoin="round" fill="url(#${g})">
  <path class="tail l" d="M94 66Q78 108 46 150L66 146 72 164Q100 116 106 70Z"/><path class="tail r" d="M106 66Q122 108 154 150L134 146 128 164Q100 116 94 70Z"/>
  <path class="loop l" d="M98 58C62 12 14 8 11 42C8 78 58 82 98 64Z"/><path class="loop r" d="M102 58C138 12 186 8 189 42C192 78 142 82 102 64Z"/>
  <path class="loop l" d="M94 57Q54 34 22 40M92 64Q56 66 30 60" fill="none" opacity=".55"/><path class="loop r" d="M106 57Q146 34 178 40M108 64Q144 66 170 60" fill="none" opacity=".55"/>
  <rect class="knot" x="87" y="46" width="26" height="28" rx="8"/></g></svg>`;
}
const wall=()=>`<svg viewBox="0 0 400 620" aria-hidden="true"><defs>
  <linearGradient id="gr-dawn" x2="0" y2="1"><stop stop-color="#cdbbe4"/><stop offset=".55" stop-color="#ffd3dc"/><stop offset="1" stop-color="#fff1d8"/></linearGradient>
  <linearGradient id="gr-drape"><stop stop-color="#d9708f"/><stop offset=".18" stop-color="#ffb8c9"/><stop offset=".32" stop-color="#e58aa4"/><stop offset=".52" stop-color="#ffc9d5"/><stop offset=".7" stop-color="#dc7894"/><stop offset=".86" stop-color="#f8adc0"/><stop offset="1" stop-color="#c95f80"/></linearGradient>
  <linearGradient id="gr-swag" x2="0" y2="1"><stop stop-color="#f7a9bd"/><stop offset=".5" stop-color="#ffcfd9"/><stop offset="1" stop-color="#d9708f"/></linearGradient>
  <radialGradient id="gr-glow"><stop stop-color="#fff8ea" stop-opacity=".95"/><stop offset="1" stop-color="#fff0ea" stop-opacity="0"/></radialGradient></defs>
  ${[-584,-484,-384,-284,-184,-84,16,300,400,500,600,700,800,900].map(x=>`<g fill="none" stroke="#fff6ec" stroke-width="2.4" transform="translate(${x})"><path d="M2 196Q14 196 14 184H70Q70 196 82 196V430Q70 430 70 442H14Q14 430 2 430Z"/><path stroke="#d98ea3" stroke-width="1" d="M5 199Q17 197 17 187H67Q69 197 79 199V427Q69 429 67 439H17Q15 429 5 427Z"/></g>`).join('')}
  <path d="M124 452V268Q124 190 200 190T276 268V452Z" fill="#fff6ec" stroke="#d98ea3"/><path d="M133 446V270Q133 199 200 199T267 270V446Z" fill="url(#gr-dawn)"/>
  <g fill="#fff" opacity=".9"><circle cx="162" cy="250" r="1.4"/><circle cx="222" cy="232" r="1.1"/><circle cx="242" cy="276" r="1.5"/><circle cx="184" cy="224" r=".9"/></g>
  <path d="M200 199V446M133 300H267M133 372H267" stroke="#fff6ec" stroke-width="5"/>
  <path d="M106 172H168Q176 300 128 356Q120 410 130 460H100Z" fill="url(#gr-drape)"/><path d="M294 172H232Q224 300 272 356Q280 410 270 460H300Z" fill="url(#gr-drape)"/>
  <g fill="#fff2dc" stroke="#cd8f85" stroke-width=".8"><path d="M104 350Q126 344 142 330L145 337Q128 354 105 359ZM296 350Q274 344 258 330L255 337Q272 354 295 359Z"/></g>
  <path d="M94 160H306V176Q288 214 254 208Q236 206 230 190Q222 216 200 216T170 190Q164 206 146 208Q112 214 94 176Z" fill="url(#gr-swag)" stroke="#c86784" stroke-width=".7"/>
  <path d="M94 180Q112 216 146 211Q164 208 170 194Q178 219 200 219T230 194Q236 208 254 211Q288 216 306 180" fill="none" stroke="#fff4e2" stroke-width="4" stroke-dasharray=".1 5.4" stroke-linecap="round"/>
  <rect x="88" y="152" width="224" height="10" rx="5" fill="#fff3e2" stroke="#d98ea3"/>
  <circle cx="200" cy="330" r="190" fill="url(#gr-glow)" opacity=".55"/></svg>`;

const hairfix=()=>`<span class="hf">${pic('hairfix-cap','hf-cap')}${pic('hairfix-body','hf-body')}</span>`;
const solid=name=>[1,2,3].map(()=>pic(name,'deep')).join('')+pic(name,'front');
const wrap=`<span class="tissue-wrap" aria-hidden="true"><i></i><i></i>${tie('',['#ffe4ea','#f39bb4','#cf5f85'])}</span>`;

// Each kind gets its own object, steps and gestures.
const kinds={
  pin:{steps:['Lepas dari kartunya'],hints:['Jepitnya masih terpasang di kartu.','Geser untuk memutar. Ketuk hiasannya untuk melihat lebih dekat.'],
    html:(t,id)=>`<div class="pin-card"><i></i><i></i>${tie()}</div><div class="turn3d pin ${t.flat?'flat':''}" tabindex="0" role="img"><div class="solid">${solid(id)}${t.spots.map(([x,y,label],i)=>`<button class="spot" data-spot="${i}" style="left:${x}%;top:${y}%" aria-label="${label}"></button>`).join('')}</div></div>`,
    bind(v){v.turn({limit:62,ready:()=>v.at>0});v.on('[data-spot]',(el)=>{if(!v.at)return v.next();const [x,y]=v.thing.spots[el.dataset.spot];v.center();v.sparkle(el);v.zoom(v.zoomed===el.dataset.spot?0:2.1,x,y,el.dataset.spot);});}},
  puff:{steps:['Buka kotaknya','Buka wadah hatinya'],hints:['Masih rapi di kotaknya.','Puff-nya ada di dalam wadah hati.','Tekan puff-nya.'],
    html:()=>`<div class="puff-set"><div class="puff-in"><button class="puff" aria-label="Tekan puff">${pic('puff')}</button></div><svg class="puff-shell" viewBox="-8 -8 621 566" aria-hidden="true"><defs><linearGradient id="gr-shell" x2=".7" y2="1"><stop stop-color="#fff" stop-opacity=".78"/><stop offset=".3" stop-color="#fff" stop-opacity=".12"/><stop offset=".55" stop-color="#fff" stop-opacity=".34"/><stop offset=".7" stop-color="#ffdce4" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity=".5"/></linearGradient></defs><path d="${heart}" fill="url(#gr-shell)" stroke="#fff" stroke-width="7" stroke-opacity=".85"/><path d="M62 118Q80 52 142 42" stroke="#fff" stroke-width="15" stroke-linecap="round" fill="none" opacity=".9"/></svg></div><div class="carton puff-carton">${pic('puff-box')}</div>`,
    bind(v){v.on('.puff',el=>{if(v.at<2)return v.next();v.restart(el,'squish');v.powder(el,'#ffd9d6',18);});}},
  palette:{steps:['Keluarkan paletnya','Buka paletnya'],hints:['Paletnya masih di dalam kotak.','Palet Strawberry Cupid.','Ketuk satu warna untuk mencobanya.'],
    html:()=>`<div class="pal"><div class="palette-base">${pic('palette-pans')}${pans.map(([x,y,w,h,c],i)=>`<button class="pan" data-pan="${i}" style="left:${x-w/2}%;top:${y-h/2}%;width:${w}%;height:${h}%" aria-label="Coba warna ${i+1}"></button>`).join('')}</div><div class="palette-lid"><span>${pic('palette-lid')}</span><i></i></div></div><div class="swatches">${pans.map(p=>`<i style="--c:${p[4]}"></i>`).join('')}</div><div class="carton palette-carton"><i></i></div>`,
    bind(v){v.on('.pan',el=>{if(v.at<2)return v.next();const i=+el.dataset.pan,mark=v.host.querySelectorAll('.swatches i')[i];v.powder(el,pans[i][4],9);v.restart(mark,'worn');});}},
  liner:{wrapped:true,steps:['Buka tutupnya','Coba gambar'],hints:['Tutupnya berujung bintang.','Ini ujung pensilnya.','Gambar apa saja di kertas ini.'],
    html:()=>`<div class="sheet"><canvas width="840" height="700" aria-label="Kertas untuk menggambar"></canvas><button class="wipe" type="button">Hapus</button></div><div class="pencil"><svg class="nib" viewBox="0 0 60 100" aria-hidden="true"><defs><linearGradient id="gr-nib"><stop stop-color="#9f8d8a"/><stop offset=".3" stop-color="#fffaf5"/><stop offset=".6" stop-color="#d5c4c0"/><stop offset="1" stop-color="#8b7774"/></linearGradient><linearGradient id="gr-lead"><stop stop-color="#a94c5d"/><stop offset=".35" stop-color="#e08c97"/><stop offset="1" stop-color="#a5485a"/></linearGradient></defs><path d="M20 42Q21 14 30 4Q39 14 40 42Z" fill="url(#gr-lead)"/><path d="M8 100Q9 58 18 40H42Q51 58 52 100Z" fill="url(#gr-nib)"/></svg><span class="barrel">${pic('liner')}</span><span class="cap">${pic('liner')}</span></div>`,
    bind(v){v.drawing();}},
  mirror:{steps:['Buka kotaknya','Tegakkan cerminnya','Putar ke sisi cermin'],hints:['Kotak ulang tahun ke-9 Flower Knows.','Cerminnya masih terlipat.','Ini sisi belakangnya.','Geser ke samping untuk memutar, naik turun untuk memiringkan.'],
    html:()=>`<div class="turn3d looking" tabindex="0" role="img"><div class="solid">${pic('mirror-stand','stand')}<div class="disc"><span class="face">${pic('mirror-back')}</span><span class="face glass"><i><b></b></i>${pic('mirror-frame')}</span></div></div></div><div class="carton mirror-carton">${pic('mirror-box')}</div>`,
    bind(v){v.turn({full:true,tilt:32,ready:()=>v.at>1});},step(v,n){v.aim(n>2?180:0,0);}},
  blush:{wrapped:true,steps:['Buka compact-nya'],hints:['Compact Angel Chanson.','Geser cahayanya di atas ukiran blush.'],
    html:()=>`<div class="compact">${pic('blush-pan','c-pan')}<span class="c-light"></span><div class="hinge up">${pic('blush-mirror')}</div><div class="hinge down">${pic('blush-lid')}</div></div>`,
    bind(v){const light=v.host.querySelector('.c-light');v.drag=e=>{if(!v.at)return;const r=light.getBoundingClientRect();light.style.setProperty('--x',(e.clientX-r.x)/r.width*100+'%');light.style.setProperty('--y',(e.clientY-r.y)/r.height*100+'%');};}},
  comb:{wrapped:true,steps:[],hints:['Geser untuk memutar. Di baliknya ada sikatnya.'],
    html:()=>`<div class="turn3d comb" tabindex="0" role="img"><div class="solid">${solid('comb')}${pic('comb-back','rear')}</div></div>`,
    bind(v){v.turn({full:true,tilt:40,ready:()=>true});}},
  brush:{steps:['Keluarkan kuasnya'],hints:['Kuasnya masih di kantong satin.','Sapukan kuasnya ke kiri dan kanan. Ketuk gagangnya.'],
    html:()=>`<div class="whisk"><span class="handle">${pic('brush')}<b></b></span><span class="bristle">${pic('brush')}</span></div><div class="pouch"><i></i>${tie('',['#fff8ee','#f7dccf','#d8a69d'])}</div>`,
    bind(v){const w=v.host.querySelector('.whisk');let last=0;v.drag=(e,m)=>{if(!v.at)return;w.style.setProperty('--dx',Math.max(-90,Math.min(90,m.x))+'px');w.style.setProperty('--lean',Math.max(-22,Math.min(22,-m.vx*1.7))+'deg');if(Math.abs(m.vx)>3&&e.timeStamp-last>70){last=e.timeStamp;v.powder(v.host.querySelector('.bristle'),'#f5a8b8',3);}};v.release=()=>{w.style.setProperty('--dx','0px');w.style.setProperty('--lean','0deg');};v.tap=()=>{if(!v.at)return false;v.restart(w,'glint');return true;};}},
  lens:{steps:['Buka kotaknya'],hints:['Dua softlens di dalam satu kotak.','Ketuk tutupnya untuk memutarnya.'],
    html:()=>`<div class="blister"><i></i>${['white','pink'].map((c,i)=>`<div class="well"><b></b><button class="cap-${c}" aria-label="Putar tutup ${i?'merah muda':'putih'}" aria-pressed="false">${pic('lens-cap-'+c)}</button></div>`).join('')}</div><div class="carton lens-carton"><span class="flap"></span>${pic('lens-box')}</div>`,
    bind(v){v.on('.well button',el=>{if(!v.at)return v.next();el.setAttribute('aria-pressed',el.classList.toggle('off'));});}},
  nails:{steps:['Lepas plastiknya'],hints:['Satu set lengkap, sepuluh kuku.','Ketuk satu kuku untuk mengangkatnya.'],
    html:()=>`<div class="nail-card">${pic('nail-card','base')}${nails.map(([x,y,w],i)=>`<button class="nail" data-nail="${i}" style="left:${x}%;top:${y}%;width:${w}%" aria-label="${i<5?'Tangan kiri':'Tangan kanan'}, kuku ${i%5+1}" aria-pressed="false">${pic('nail-'+(i+1))}</button>`).join('')}<span class="sleeve"></span></div>`,
    bind(v){v.on('.nail',el=>{if(!v.at)return v.next();const card=el.parentElement,on=!el.classList.contains('up');card.querySelectorAll('.up').forEach(n=>{n.classList.remove('up');n.setAttribute('aria-pressed','false');});card.classList.toggle('holding',on);if(!on)return;el.style.setProperty('--tx',card.clientWidth/2-el.offsetLeft-el.offsetWidth/2+'px');el.style.setProperty('--ty',card.clientHeight/2-el.offsetTop-el.offsetHeight/2+'px');el.classList.add('up');el.setAttribute('aria-pressed','true');});}},
  hairfix:{wrapped:true,steps:['Buka tutupnya'],hints:['Savjana Rani, warna Brown.','Aplikatornya menempel di tutupnya.'],html:hairfix,bind(){}},
  dress:{steps:['Buka lipatannya'],hints:['Masih terlipat rapi.','Geser bajunya biar berayun.'],
    html:t=>{const [w,h]=t.size;return `<div class="wardrobe" style="--w:${w};--h:${h}"><svg class="hanger" viewBox="0 0 200 74" aria-hidden="true"><path d="M100 46V30Q100 23 107 21Q117 17 114 9Q109 0 98 4Q91 7 92 14" fill="none" stroke="#c79a5d" stroke-width="4" stroke-linecap="round"/><path d="M12 62Q56 42 100 44T188 62Q192 72 180 71Q140 58 100 58T20 71Q8 72 12 62Z" fill="#ffe9e4" stroke="#d99aa8"/></svg><div class="cloth">${['t','b'].map(r=>`<div class="half ${r}">${['l','m','r'].map(s=>`<span class="panel ${s}">${pic(t.art)}</span>`).join('')}</div>`).join('')}</div><span class="band">${tie('',['#ffe4ea','#f39bb4','#cf5f85'])}</span></div>`;},
    bind(v){const w=v.host.querySelector('.wardrobe');let a=0,s=0,raf,held=false;const swing=()=>{s+=-a*.012-s*.035;a+=s;w.style.setProperty('--sway',a+'deg');if(!held&&(Math.abs(a)>.05||Math.abs(s)>.05))raf=requestAnimationFrame(swing);else if(!held)w.style.setProperty('--sway','0deg');};v.drag=(e,m)=>{if(!v.at)return;held=true;cancelAnimationFrame(raf);a=Math.max(-24,Math.min(24,-m.x*.16));s=0;w.style.setProperty('--sway',a+'deg');};v.release=()=>{if(!held)return;held=false;if(v.still)w.style.setProperty('--sway','0deg');else swing();};v.off=()=>cancelAnimationFrame(raf);}}
};
const packed={pin:0,puff:1,palette:1,mirror:1,lens:0};

// The close-up opens over the table, so the table itself never reloads.
function preview({id,words,txt,icon,reduced,from,onClose}){
  const thing=things[id],kind=kinds[thing.kind];
  const dialog=document.createElement('dialog');dialog.className='gift-view';dialog.setAttribute('aria-labelledby','gift-name');
  dialog.innerHTML=`<div class="gv-top"><button type="button" class="gv-undo" hidden>Tutup lagi</button><button type="button" class="gv-zoom" aria-pressed="false">${icon('expand')}<span>Lihat dekat</span></button></div>
    <h2 id="gift-name">${txt(words.name)}</h2>
    <div class="gv-stage"><div class="gv-lens"><div class="thing ${thing.kind} ${id}">${kind.html(thing,id)}</div></div></div>
    <p class="gv-hint" aria-live="polite"></p><p class="gv-note">${txt(words.note)}</p>
    <div class="actions"><button type="button" class="back" aria-label="Kembali ke meja">${icon('back')}</button><button type="button" class="primary"></button></div>`;
  document.body.append(dialog);
  const q=s=>dialog.querySelector(s),stage=q('.gv-stage'),lens=q('.gv-lens'),host=q('.thing');
  const listeners=[],timers=[];let z=1,px=0,py=0,closing=false;
  const v={id,thing,host,at:Math.min(kept.at[id]||0,kind.steps.length),still:reduced,zoomed:null,
    on(sel,fn){listeners.push([sel,fn]);},
    restart(el,cls){el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);},
    sparkle(el){if(reduced)return;const r=el.getBoundingClientRect();for(let i=0;i<7;i++)mote(r.x+r.width/2,r.y+r.height/2,i/7*6.28,34,'star');},
    powder(el,color,n){if(reduced)return;const r=el.getBoundingClientRect();for(let i=0;i<n;i++)mote(r.x+r.width*(.3+Math.random()*.4),r.y+r.height*(.3+Math.random()*.4),Math.random()*6.28,30+Math.random()*60,'dust',color);},
    zoom(scale,x=50,y=50,key=null){
      const on=scale>1;v.zoomed=on?key??'whole':null;z=on?scale:1;px=py=0;
      if(on&&key!==null){const r=host.querySelector('.solid').getBoundingClientRect(),s=stage.getBoundingClientRect();px=(s.x+s.width/2-(r.x+r.width*x/100))*z;py=(s.y+s.height/2-(r.y+r.height*y/100))*z;}
      place();dialog.classList.toggle('near',on);q('.gv-zoom').setAttribute('aria-pressed',on);q('.gv-zoom span').textContent=on?'Lihat utuh':'Lihat dekat';
    },
    next(){if(v.at<kind.steps.length)go(v.at+1);},
    turn,center(){},aim(){},drawing
  };
  function mote(x,y,angle,dist,cls,color){
    const el=document.createElement('i');el.className='mote '+cls;el.style.cssText=`left:${x}px;top:${y}px;${color?'--c:'+color:''}`;dialog.append(el);
    el.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:.95},{transform:`translate(${Math.cos(angle)*dist-4}px,${Math.sin(angle)*dist+(cls==='dust'?22:0)}px) scale(${cls==='dust'?1.7:1})`,opacity:0}],{duration:700+Math.random()*450,easing:'cubic-bezier(.15,.7,.4,1)'}).onfinish=()=>el.remove();
  }
  function place(){lens.style.transform=`translate(${px}px,${py}px) scale(${z})`;}
  function go(n,quiet){
    const max=kind.steps.length;v.at=Math.max(0,Math.min(max,n));kept.at[id]=v.at;
    for(let i=1;i<=3;i++)host.classList.toggle('s'+i,v.at>=i);
    if(z!==1&&!quiet)v.zoom(1);
    kind.step?.(v,v.at);
    q('.gv-hint').textContent=kind.hints[v.at];q('.primary').textContent=v.at<max?kind.steps[v.at]:'Kembali ke meja';
    q('.gv-undo').hidden=!v.at;
    host.querySelectorAll('.solid,.turn3d').forEach(el=>el.classList.contains('turn3d')&&el.setAttribute('aria-label',words.name+'. '+kind.hints[v.at]));
  }
  // Drag turns an object; arrow keys do the same.
  function turn({limit=62,full=false,tilt=38,ready}){
    const el=host.querySelector('.turn3d');let x=0,y=0,vx=0,raf;
    const bound=()=>{if(!full)y=Math.max(-limit,Math.min(limit,y));x=Math.max(-tilt,Math.min(tilt,x));};
    const paint=()=>{el.style.setProperty('--ry',y+'deg');el.style.setProperty('--rx',x+'deg');el.style.setProperty('--glare',50-y*1.1+'%');};
    v.drag=(e,m)=>{if(!ready())return;cancelAnimationFrame(raf);el.classList.add('held');vx=m.vx*.55;y+=vx;x-=m.vy*.4;bound();paint();};
    v.release=()=>{vx=Math.max(-6,Math.min(6,vx));const glide=()=>{vx*=.92;y+=vx;bound();paint();if(Math.abs(vx)>.05)raf=requestAnimationFrame(glide);else el.classList.remove('held');};if(reduced)el.classList.remove('held');else glide();};
    v.center=()=>{cancelAnimationFrame(raf);el.classList.remove('held');x=y=vx=0;paint();};
    v.aim=(to,up)=>{cancelAnimationFrame(raf);el.classList.remove('held');vx=0;y=to;x=up;paint();};
    v.off=()=>cancelAnimationFrame(raf);
    el.addEventListener('keydown',e=>{const d={ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,10],ArrowDown:[0,-10]}[e.key];if(!d||!ready())return;e.preventDefault();y+=d[0];x+=d[1];bound();paint();});
  }
  function drawing(){
    const sheet=q('.sheet canvas'),pen=q('.pencil'),ink=sheet.getContext('2d');let last;
    ink.lineCap=ink.lineJoin='round';
    const spot=e=>{const r=sheet.getBoundingClientRect();return [(e.clientX-r.x)/r.width*sheet.width,(e.clientY-r.y)/r.height*sheet.height,r];};
    const follow=e=>{const [x,y,r]=spot(e);const cx=Math.max(0,Math.min(sheet.width,x)),cy=Math.max(0,Math.min(sheet.height,y));pen.style.setProperty('--nx',(cx/sheet.width-.5)*r.width+'px');pen.style.setProperty('--ny',(cy/sheet.height-.5)*r.height+'px');return [cx,cy];};
    v.press=e=>{if(v.at<2||!e.target.closest('canvas'))return;pen.classList.add('writing');last=follow(e);stroke(last);};
    v.drag=e=>{if(!last)return;stroke(follow(e));};
    v.release=()=>{last=null;pen.classList.remove('writing');};
    function stroke(p){
      const gap=Math.hypot(p[0]-last[0],p[1]-last[1]);ink.strokeStyle='#c25f70';ink.globalAlpha=.8;ink.lineWidth=Math.max(9,17-gap*.12);ink.beginPath();ink.moveTo(...last);ink.lineTo(p[0]+.01,p[1]);ink.stroke();
      ink.globalAlpha=.35;ink.fillStyle='#f3b3b6';for(let i=0;i<gap/7;i++){const t=Math.random();ink.fillRect(last[0]+(p[0]-last[0])*t+(Math.random()-.5)*13,last[1]+(p[1]-last[1])*t+(Math.random()-.5)*13,2,2);}
      last=p;
    }
    q('.wipe').onclick=()=>ink.clearRect(0,0,sheet.width,sheet.height);
  }
  kind.bind(v);
  let hold=null,moved=0;
  stage.addEventListener('pointerdown',e=>{if(hold||e.button)return;hold={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,target:e.target};moved=0;if(z===1)v.press?.(e);});
  stage.addEventListener('pointermove',e=>{
    if(!hold||e.pointerId!==hold.id)return;
    const vx=e.clientX-hold.x,vy=e.clientY-hold.y;hold.x=e.clientX;hold.y=e.clientY;
    moved=Math.max(moved,Math.hypot(e.clientX-hold.sx,e.clientY-hold.sy));
    if(moved<6)return;
    if(!stage.hasPointerCapture(e.pointerId))stage.setPointerCapture(e.pointerId);
    if(z>1){const r=stage.getBoundingClientRect();px=Math.max(-r.width*z*.5,Math.min(r.width*z*.5,px+vx));py=Math.max(-r.height*z*.5,Math.min(r.height*z*.5,py+vy));lens.classList.add('held');place();}
    else v.drag?.(e,{x:e.clientX-hold.sx,y:e.clientY-hold.sy,vx,vy});
  });
  const drop=e=>{
    if(!hold||e.pointerId!==hold.id)return;
    const target=hold.target;hold=null;lens.classList.remove('held');v.release?.();
    if(e.type==='pointerup'&&moved<6&&!target.closest('button,canvas')&&!v.tap?.(target))v.next();
  };
  stage.addEventListener('pointerup',drop);stage.addEventListener('pointercancel',drop);
  stage.addEventListener('click',e=>{if(moved>=6&&e.detail){moved=0;return;}for(const [sel,fn] of listeners){const el=e.target.closest(sel);if(el){fn(el);return;}}});
  q('.gv-zoom').onclick=()=>v.zoom(z>1?1:2);
  q('.gv-undo').onclick=()=>go(v.at-1);
  q('.primary').onclick=()=>v.at<kind.steps.length?go(v.at+1):shut();
  q('.back').onclick=()=>shut();
  dialog.addEventListener('cancel',e=>{e.preventDefault();shut();});
  dialog.addEventListener('close',()=>{if(!closing)finish();});
  const flight=()=>{const a=from.getBoundingClientRect(),b=stage.getBoundingClientRect(),s=Math.max(.12,Math.min(a.width/b.width,a.height/b.height)*1.3);return `translate(${a.x+a.width/2-b.x-b.width/2}px,${a.y+a.height/2-b.y-b.height/2}px) scale(${s})`;};
  function finish(){v.off?.();timers.forEach(clearTimeout);dialog.remove();onClose(id);}
  function shut(now){
    if(closing)return;closing=true;
    if(now||reduced){dialog.close();finish();return;}
    if(z!==1)v.zoom(1);
    dialog.classList.add('leaving');
    stage.animate([{transform:'none'},{transform:flight(),opacity:.9}],{duration:360,easing:'cubic-bezier(.5,0,.7,.6)',fill:'forwards'});
    timers.push(setTimeout(()=>{dialog.close();finish();},350));
  }
  go(v.at,true);
  if(kind.wrapped&&!kept.seen.has(id)&&!reduced)host.insertAdjacentHTML('beforeend',wrap);
  dialog.showModal();q('.primary').focus({preventScroll:true});
  if(!reduced)stage.animate([{transform:flight()},{transform:'none'}],{duration:520,easing:'cubic-bezier(.2,.8,.25,1)'});
  return {close:shut};
}

const order=[...inBag,...inBox];
const number=id=>order.indexOf(id)+1;
const places=[['Tas kecil',inBag],['Tas besar',inBox]];
// One light for each gift, in number order. A light turns on when its gift is opened.
function garland(){
  const swags=3,per=order.length/swags,width=430/swags;
  const at=(k,t)=>[5+width*(k+t),7+4*17*t*(1-t)];
  const wire=Array.from({length:swags},(_,k)=>`M${at(k,0)}Q${5+width*(k+.5)} 41 ${at(k,1)}`).join('');
  return `<svg class="garland" viewBox="0 0 440 42" aria-hidden="true"><path d="${wire}"/>${order.map((id,i)=>{
    const [x,y]=at(Math.floor(i/per),(i%per+.5)/per);
    return `<g data-light="${id}" class="hue-${i%4}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle class="halo" r="10"/><path class="bulb" d="M0 1C5 6 5.4 14 0 14S-5 6 0 1Z"/><rect x="-2" y="-1.5" width="4" height="4" rx="1"/></g>`;
  }).join('')}</svg>`;
}
const thumb=id=>{const t=things[id];return t.kind==='hairfix'?hairfix():(kept.seen.has(id)&&(kept.at[id]||0)>=packed[t.kind]&&t.opened||t.thumb||id).split(' ').map(n=>pic(n)).join('');};

function render(txt,c){
  const word=id=>c.gifts.items.find(i=>i.id===id)||{name:id,note:''};
  return `<div class="gift-wall" aria-hidden="true">${wall()}</div><div class="gift-table" aria-hidden="true"><i></i></div>
  <div class="gift-head"><h1>${txt(c.gifts.title)}</h1><p class="gift-hint" aria-live="polite"></p><button type="button" class="parcel-meter" aria-haspopup="dialog">${garland()}<small></small></button></div>
  <div class="gift-room">
    <div class="paper-bag ivory"><i class="ground"></i>${inBag.map(id=>`<button type="button" class="garment ${id}" data-gift="${id}" aria-label="${txt(word(id).name)}">${pic(things[id].art)}</button>`).join('')}<button type="button" class="bag-face" data-bag="ivory" aria-label="Tas kecil putih gading dengan pita">${pic('bag-ivory')}<span class="bag-tag" aria-hidden="true"></span></button></div>
    <div class="paper-bag pink rear"><i class="ground"></i>${pic('bag-pink-back')}</div>
    <div class="gift-slot"><div class="gift-box">
      <div class="box-wall"><i></i></div>
      <div class="tray"><div class="cells">${inBox.map((id,i)=>`<button type="button" class="cell ${things[id].kind} ${id}${kept.seen.has(id)?' seen':''}" data-gift="${id}" style="grid-area:${things[id].cell};--i:${i}" aria-label="${txt(word(id).name)}"><span>${thumb(id)}</span></button>`).join('')}</div>
        <button type="button" class="trims" aria-label="Mutiara dan pita kecil di dalam kotak">${[[0,0],[62.5,0],[100,0],[0,35],[66.6,35],[0,51.2],[100,59.3],[33.3,51.2],[66.6,83.7],[0,83.7],[41.6,83.7],[100,83.7],[0,100],[100,100]].map(([x,y],i)=>`<i style="left:${x}%;top:${y}%;--i:${i}"></i>`).join('')}</button>${tie('small a')}${tie('small b')}</div>
      <div class="tissue"><i class="l"></i><i class="r"></i><i class="t"></i><i class="b"></i><b></b></div>
      <div class="box-lid"><span class="skirt"><i></i></span><i class="bd n"></i><i class="bd s"></i><i class="bd w"></i><i class="bd e"></i><em>${txt('{name}')}</em>${tie('big')}</div>
      <button type="button" class="box-hit"></button>
    </div></div>
    <button type="button" class="paper-bag pink face" data-bag="pink" aria-label="Tas besar merah muda dengan pita satin kuning">${pic('bag-pink-front')}${pic('bag-pink-bow','bag-bow')}<span class="bag-tag" aria-hidden="true"></span></button>
  </div>`;
}

function mount(el,{c,txt,icon,reduced,onNext,announce}){
  const room=el.querySelector('.gift-room'),hint=el.querySelector('.gift-hint'),action=el.querySelector('.actions .primary'),skip=el.querySelector('.skip');
  const word=id=>c.gifts.items.find(i=>i.id===id)||{name:id,note:''};
  const boxHit=room.querySelector('.box-hit'),lid=room.querySelector('.box-lid'),timers=[];let open=null,latest=null,busy=false,plan;
  const later=(fn,ms)=>timers.push(setTimeout(fn,reduced?0:ms));
  const left=list=>list.filter(id=>!kept.seen.has(id));
  const boxSteps=[['Buka pita kuningnya','Pitanya mengikat tas besar ini.'],['Angkat kotaknya','Ada kotak besar di dalamnya. Tarik ke atas.'],['Lepas pitanya','Kotaknya sudah di meja. Pitanya dulu, ya.'],['Angkat tutupnya','Geser tutupnya ke atas.'],['Buka kertas tisunya','Masih ada satu lapis lagi.']];
  function sync(){
    const {view,box,ivory}=kept;
    room.dataset.view=view;room.dataset.ivory=ivory;room.classList.toggle('pullable',view==='pink'&&(box===1||box===3));el.dataset.box=view==='pink'?box:box>1?2:box;
    for(let i=1;i<=5;i++)el.classList.toggle('b'+i,box>=i);
    el.classList.toggle('on-table',view==='pink'&&box>1);el.classList.toggle('tray-open',view==='pink'&&box===5);
    const bigLabel=box>1?'Lihat kotaknya':'Buka tas besar';let text,label;
    if(view==='bags'){
      const small=left(inBag).length,big=left(inBox).length;
      text=!small&&!big?c.gifts.done:kept.seen.size||box?small?'Tas kecilnya masih menunggu.':box>1?'Kotaknya masih menunggu.':'Sekarang yang besar.':c.gifts.hint;
      label=small?'Buka tas kecil':big?bigLabel:'Baca janjiku';plan=small?()=>show('ivory'):big?()=>show('pink'):onNext;
    }else if(view==='ivory'){
      const next=left(inBag)[0];
      text=!ivory?'Dua baju ada di dalamnya.':next?'Ketuk bajunya untuk membuka lipatannya.':'Dua-duanya sudah dibuka.';
      label=!ivory?'Buka tasnya':next?'Buka lipatannya':left(inBox).length?bigLabel:'Kembali ke meja';
      plan=!ivory?()=>{kept.ivory=1;sync();}:next?()=>look(next):()=>show(left(inBox).length?'pink':'bags');
    }else if(box<5){[label,text]=boxSteps[box];plan=stepBox;}
    else{
      const n=inBox.length-left(inBox).length,all=!left(Object.keys(things)).length;
      text=all?c.gifts.done:n===inBox.length?'Tinggal tas kecil di sebelahnya.':n?n+' dari '+inBox.length+' sudah kamu buka.':'Ketuk hadiahnya satu-satu.';
      const next=left(inBox)[0],bags=!next&&left(inBag).length;
      label=next?'Buka hadiah '+number(next):bags?'Buka tas kecil':'Baca janjiku';plan=next?()=>look(next):bags?()=>show('ivory'):onNext;
    }
    hint.innerHTML=txt(text);
    const meter=el.querySelector('.parcel-meter');
    meter.querySelector('small').innerHTML=kept.seen.size+' / '+order.length+' dibuka'+icon('next');
    meter.setAttribute('aria-label',kept.seen.size+' dari '+order.length+' hadiah sudah dibuka. Lihat daftar hadiah');
    for(const light of meter.querySelectorAll('[data-light]')){
      light.classList.toggle('lit',kept.seen.has(light.dataset.light));
      light.classList.toggle('latest',light.dataset.light===latest);
    }
    for(const [sel,list,name] of [['.ivory .bag-face',inBag,'Tas kecil putih gading dengan pita'],['.pink.face',inBox,'Tas besar merah muda dengan pita satin kuning']]){
      const bag=room.querySelector(sel),n=left(list).length;
      bag.querySelector('.bag-tag').textContent=n?n+' hadiah':'✓ Selesai';
      bag.setAttribute('aria-label',name+(n?' · '+n+' hadiah belum dibuka':' · semua sudah dibuka'));
    }
    for(const g of room.querySelectorAll('[data-gift]'))g.classList.toggle('seen',kept.seen.has(g.dataset.gift));
    action.textContent=label;if(skip)skip.hidden=view!=='bags';
    const tray=view==='pink'&&box===5;
    room.querySelectorAll('.cell,.trims').forEach(b=>b.tabIndex=tray?0:-1);room.querySelector('.cells').inert=!tray;
    room.querySelectorAll('.garment').forEach(b=>{b.tabIndex=view==='ivory'&&ivory?0:-1;});
    room.querySelector('.ivory .bag-face').inert=view==='pink';room.querySelector('.pink.face').inert=view==='ivory'||box>1&&view==='pink';
    boxHit.hidden=tray||view==='ivory'||(view==='bags'?box<2:!box);boxHit.setAttribute('aria-label',view==='pink'&&box<5?boxSteps[box][0]:'Kotak hadiah merah muda');
  }
  function show(view){kept.view=view;sync();announce(hint.textContent);window.scrollTo({top:0,behavior:reduced?'instant':'smooth'});}
  function stepBox(){
    if(busy)return;
    if(kept.box===1){
      busy=true;el.classList.add('lifting');
      later(()=>{el.classList.remove('lifting');kept.box=2;busy=false;sync();},900);return;
    }
    kept.box=Math.min(5,kept.box+1);sync();announce(hint.textContent);
  }
  function look(id){
    if(open||busy)return;
    const from=room.querySelector(`[data-gift="${id}"]`);from.classList.add('taken');
    open=preview({id,words:word(id),txt,icon,reduced,from,onClose(){
      open=null;kept.seen.add(id);latest=id;
      const finale=!left(order).length&&!kept.done;if(finale)kept.done=true;
      remember();from.classList.remove('taken');
      if(!el.isConnected)return;
      if(things[id].cell)from.firstElementChild.innerHTML=thumb(id);
      sync();from.focus({preventScroll:true});
      if(finale)petals();else announce(kept.seen.size+' dari '+order.length+' hadiah sudah dibuka');
    }});
  }
  // Every gift in one list, to look at one again or find those still wrapped.
  function listGifts(){
    if(open||busy)return;
    const list=document.createElement('dialog');
    list.className='gift-list';list.setAttribute('aria-labelledby','gift-list-title');
    list.innerHTML=`<div class="menu-head"><h2 id="gift-list-title">Daftar hadiah</h2><button type="button" class="plain" data-close aria-label="Tutup">${icon('cross')}</button></div>
      ${places.map(([title,ids])=>`<section><h3>${title}<small>${ids.length-left(ids).length} / ${ids.length}</small></h3>${ids.map(id=>{
        const seen=kept.seen.has(id);
        return `<button type="button" data-find="${id}" class="${seen?'seen':''}"><b>${String(number(id)).padStart(2,'0')}</b><span>${seen?txt(word(id).name):'Belum dibuka'}</span>${icon(seen?'heart':'next')}</button>`;
      }).join('')}</section>`).join('')}
      ${kept.seen.size?'<button type="button" class="wrap-again">Bungkus lagi semuanya</button>':''}`;
    document.body.append(list);
    let then=null;
    open={close(){list.close();}};
    list.addEventListener('close',()=>{list.remove();open=null;if(!el.isConnected)return;if(then)then();else el.querySelector('.parcel-meter').focus({preventScroll:true});},{once:true});
    list.addEventListener('click',e=>{
      const btn=e.target.closest('button');
      if(!btn){if(e.target===list){const r=list.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)list.close();}return;}
      if(btn.classList.contains('wrap-again')){
        // The first tap asks. Only the second one clears the opened gifts.
        if(!btn.classList.contains('sure')){btn.classList.add('sure');btn.textContent='Yakin? Ketuk sekali lagi';return;}
        then=()=>{wrapAgain();latest=null;for(const g of inBox)room.querySelector(`[data-gift="${g}"]`).firstElementChild.innerHTML=thumb(g);show('bags');};
      }else if(btn.dataset.find)then=()=>find(btn.dataset.find);
      list.close();
    });
    list.showModal();
  }
  function find(id){
    const seen=kept.seen.has(id),view=inBag.includes(id)?'ivory':'pink';
    // Opened gifts were saved after a reload, so their bag may be closed again.
    if(seen){if(view==='ivory')kept.ivory=1;if(view==='pink')kept.box=5;}
    if(kept.view!==view||seen)show(view);
    if(view==='ivory'&&kept.ivory||view==='pink'&&kept.box===5)look(id);
  }
  function petals(){
    announce(c.gifts.done);if(reduced)return;
    for(let i=0;i<26;i++){const p=document.createElement('i');p.className='gift-petal';p.style.cssText=`left:${Math.random()*100}%;--d:${Math.random()*1.6}s;--r:${Math.random()*360}deg;--x:${Math.random()*80-40}px`;el.append(p);setTimeout(()=>p.remove(),5200);}
  }
  function back(){
    if(open){open.close();return true;}
    if(kept.view!=='bags'){show('bags');return true;}
    return false;
  }
  // The box and its lid can also be pulled up by hand.
  let pull=null,dragged=false;
  room.addEventListener('pointerdown',e=>{if(room.classList.contains('pullable')&&!busy&&!e.button)pull={id:e.pointerId,y:e.clientY,d:0};dragged=false;});
  room.addEventListener('pointermove',e=>{
    if(!pull||e.pointerId!==pull.id||(!dragged&&pull.y-e.clientY<7))return;
    if(!dragged){dragged=true;room.setPointerCapture(e.pointerId);room.classList.add('pulling');}
    pull.d=Math.max(0,Math.min(1,(pull.y-e.clientY)/150));room.style.setProperty('--pull',pull.d);
  });
  const letGo=e=>{if(!pull||e.pointerId!==pull.id)return;const d=pull.d;pull=null;room.classList.remove('pulling');room.style.setProperty('--pull',0);if(d>.3&&e.type==='pointerup')stepBox();};
  room.addEventListener('pointerup',letGo);room.addEventListener('pointercancel',letGo);
  room.addEventListener('click',e=>{
    if(dragged){dragged=false;return;}
    if(e.target.closest('.box-hit'))return kept.view==='bags'?show('pink'):stepBox();
    const gift=e.target.closest('[data-gift]'),bag=e.target.closest('[data-bag]');
    if(gift){if(gift.classList.contains('garment')&&kept.view!=='ivory')return show('ivory');return look(gift.dataset.gift);}
    if(e.target.closest('.trims')){const t=e.target.closest('.trims');t.parentElement.classList.remove('shimmer');void t.offsetWidth;t.parentElement.classList.add('shimmer');return;}
    if(!bag)return;
    const which=bag.dataset.bag;
    if(kept.view!==which)return show(which);
    if(which==='ivory'){kept.ivory=kept.ivory?0:1;sync();}else if(kept.box<2)stepBox();
  });
  el.querySelector('.parcel-meter').onclick=listGifts;
  sync();
  return {advance:()=>plan(),back,destroy(){timers.forEach(clearTimeout);if(open){open.close(true);}}};
}
window.giftRoom={render,mount,reset,ids:Object.keys(things)};
})();
