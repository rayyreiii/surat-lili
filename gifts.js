// Two bags, one pink box, seventeen presents and five sealed boxes. The products stay as photographed;
// names and messages live in content.js, quantities and layout live here.
(() => {
'use strict';
const art=window.giftArt;
const pic=(name,cls='')=>`<img class="${cls}" src="${art[name]}" alt="" draggable="false">`;
const pinned=(cell,spots,flat)=>({kind:'pin',cell,spots,flat});
// Grid areas read row / column / end row / end column on a 12 by 24 tray.
const things={
  liora:{kind:'blouse',art:'top-liora',size:[104,107.2]},
  wony:{kind:'dress',art:'top-wony',size:[80,94.9]},
  palette:{kind:'palette',cell:'1/1/4/16',thumb:'palette-lid'},
  mirror:{kind:'mirror',cell:'1/16/5/25',thumb:'mirror-box',opened:'mirror-stand mirror-back'},
  'pin-ribbon':pinned('4/1/5/9',[[24,46,'Lipatan pita kiri'],[51,40,'Simpul satin'],[54,76,'Liontin hati'],[77,42,'Lipatan pita kanan']],true),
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
  lens:{kind:'lens',cell:'11/11/13/25',thumb:'lens-box lens-case',opened:'lens-blister lens-case'}
};
// Packaging only: width, height and depth of each sealed box.
const boxes={
  'capy-flower':{kind:'parcel',art:'flower',size:[62,82.5,36]},
  'capy-lion':{kind:'parcel',art:'lion',size:[58,84.7,33.6]},
  'capy-piggy':{kind:'parcel',art:'piggy',size:[58,83.5,21.5]},
  'capy-ocean':{kind:'parcel',art:'ocean',size:[66,80.5,45.5]},
  'capy-card':{kind:'parcel',art:'card',size:[62,82.5,15.5]}
};
const carton=t=>`<div class="solid carton3d" style="--w:${t.size[0]};--h:${t.size[1]};--d:${t.size[2]}">${['front','side','top'].map(f=>`<i class="${f}">${pic(`box-${t.art}-${f}`)}</i>`).join('')}</div>`;
const inBag=['liora','wony'], inBox=Object.keys(things).filter(id=>things[id].cell);
const nails=[[8.1,7.33,23.91],[31.02,12.98,16.38],[47.18,12.98,18.71],[65.66,16.3,16.16],[82.71,20.62,11.18],[6.22,51.06,24.46],[30.46,54.04,16.38],[46.62,55.37,18.26],[64.67,57.36,15.61],[80.05,60.57,13.28]];
const pans=[[26,31,41,38,'#dfbfb9'],[76.5,31,41,38,'#c79897'],[15.5,72,19,30,'#a89088'],[33.5,72,19,30,'#9c8875'],[50,71,12,40,'#a19186'],[68,72,19,30,'#7d665f'],[86.5,72,19,30,'#5b4f46']];
const heart='M140 4C113 5 87 16 67 29C46 41 26 64 15 81C4 98 2 111 1 131C0 150 3 172 9 197C14 222 23 254 33 281C42 307 44 323 68 355C91 386 143 440 173 470C202 499 224 519 245 532C265 544 279 548 297 547C314 545 327 538 350 525C373 511 405 493 435 466C464 438 501 398 527 361C552 323 573 278 586 243C598 208 604 180 602 151C599 121 586 87 573 66C559 44 538 30 520 20C501 9 482 2 461 1C439 0 415 7 389 14C362 21 329 41 302 43C274 44 252 27 225 21C198 14 166 2 140 4Z';
// What was already opened stays that way while the letter is being read.
let kept;
const reset=()=>{kept={view:'bags',ivory:0,box:0,seen:new Set(),at:{},done:false};};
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
  lens:{steps:['Buka kotaknya'],hints:['Ada dua barang MilkCreek di sini.','Yang satu softlens-nya, yang satu buat merawatnya. Ketuk salah satu.'],
    html:()=>`<div class="duo"><button class="lens-real" data-look="a" aria-label="Lihat softlens-nya">${pic('lens-blister')}</button><div class="care" data-look="b"><div class="blister"><i></i>${['white','pink'].map((c,i)=>`<div class="well"><b></b><button class="cap-${c}" aria-label="Putar tutup ${i?'merah muda':'putih'}" aria-pressed="false">${pic('lens-cap-'+c)}</button></div>`).join('')}</div></div><div class="duo-tabs"><button data-look="a" aria-pressed="false">Softlens</button><button data-look="b" aria-pressed="false">Perawatan lensa</button></div></div><div class="carton lens-carton"><span class="flap"></span>${pic('lens-box')}</div>`,
    bind(v){
      const look=k=>{v.look=v.look===k?null:k;for(const n of ['a','b']){v.host.classList.toggle('look-'+n,v.look===n);v.host.querySelector('.duo-tabs [data-look='+n+']').setAttribute('aria-pressed',v.look===n);}v.say({a:'Softlens Kitty Pink, masih tersegel di blisternya.',b:'Tempat perawatan lensanya. Ketuk tutupnya untuk memutarnya.'}[v.look]||kinds.lens.hints[1]);};
      v.clear=()=>{if(v.look)look(v.look);};
      v.on('.well button',el=>{if(!v.at)return v.next();if(v.look!=='b')return look('b');el.setAttribute('aria-pressed',el.classList.toggle('off'));});
      v.on('.duo-tabs button',el=>look(el.dataset.look));
      v.on('[data-look]',el=>{if(!v.at)return v.next();if(v.look!==el.dataset.look)look(el.dataset.look);});},
    step(v,n){if(!n)v.clear?.();v.host.querySelectorAll('.duo button').forEach(b=>b.tabIndex=n?0:-1);}},
  nails:{steps:['Lepas plastiknya'],hints:['Satu set lengkap, sepuluh kuku.','Ketuk satu kuku untuk mengangkatnya.'],
    html:()=>`<div class="nail-card">${pic('nail-card','base')}${nails.map(([x,y,w],i)=>`<button class="nail" data-nail="${i}" style="left:${x}%;top:${y}%;width:${w}%" aria-label="${i<5?'Tangan kiri':'Tangan kanan'}, kuku ${i%5+1}" aria-pressed="false">${pic('nail-'+(i+1))}</button>`).join('')}<span class="sleeve"></span></div>`,
    bind(v){v.on('.nail',el=>{if(!v.at)return v.next();const card=el.parentElement,on=!el.classList.contains('up');card.querySelectorAll('.up').forEach(n=>{n.classList.remove('up');n.setAttribute('aria-pressed','false');});card.classList.toggle('holding',on);if(!on)return;el.style.setProperty('--tx',card.clientWidth/2-el.offsetLeft-el.offsetWidth/2+'px');el.style.setProperty('--ty',card.clientHeight/2-el.offsetTop-el.offsetHeight/2+'px');el.classList.add('up');el.setAttribute('aria-pressed','true');});}},
  hairfix:{wrapped:true,steps:['Buka tutupnya'],hints:['Savjana Rani, warna Brown.','Aplikatornya menempel di tutupnya.'],html:hairfix,bind(){}},
  dress:{steps:['Buka lipatannya'],hints:['Masih terlipat rapi.','Geser bajunya biar berayun.'],
    html:t=>{const [w,h]=t.size;return `<div class="wardrobe" style="--w:${w};--h:${h}"><svg class="hanger" viewBox="0 0 200 74" aria-hidden="true"><path d="M100 46V30Q100 23 107 21Q117 17 114 9Q109 0 98 4Q91 7 92 14" fill="none" stroke="#c79a5d" stroke-width="4" stroke-linecap="round"/><path d="M12 62Q56 42 100 44T188 62Q192 72 180 71Q140 58 100 58T20 71Q8 72 12 62Z" fill="#ffe9e4" stroke="#d99aa8"/></svg><div class="cloth">${['t','b'].map(r=>`<div class="half ${r}">${['l','m','r'].map(s=>`<span class="panel ${s}">${pic(t.art)}</span>`).join('')}</div>`).join('')}</div><span class="band">${tie('',['#ffe4ea','#f39bb4','#cf5f85'])}</span></div>`;},
    bind(v){const w=v.host.querySelector('.wardrobe');let a=0,s=0,raf,held=false;const swing=()=>{s+=-a*.012-s*.035;a+=s;w.style.setProperty('--sway',a+'deg');if(!held&&(Math.abs(a)>.05||Math.abs(s)>.05))raf=requestAnimationFrame(swing);else if(!held)w.style.setProperty('--sway','0deg');};v.drag=(e,m)=>{if(!v.at)return;held=true;cancelAnimationFrame(raf);a=Math.max(-24,Math.min(24,-m.x*.16));s=0;w.style.setProperty('--sway',a+'deg');};v.release=()=>{if(!held)return;held=false;if(v.still)w.style.setProperty('--sway','0deg');else swing();};v.off=()=>cancelAnimationFrame(raf);}},
  // The blouse unfolds like the other top, then the real 3D model takes over.
  blouse:{steps:['Buka lipatannya'],hints:['Masih terlipat rapi.','Geser untuk memutar bajunya, sampai ke belakang.'],
    html:t=>kinds.dress.html(t).replace('<span class="band">','<canvas class="turn3d model" tabindex="0" role="img"></canvas><span class="band">'),
    bind(v){
      const canvas=v.host.querySelector('.model');let model,raf,timer,y=0,x=0;
      v.turn({full:true,tilt:34,ready:()=>v.at>0});const stop=v.off;
      const frame=()=>{const s=canvas.style,Y=parseFloat(s.getPropertyValue('--ry'))||0,X=parseFloat(s.getPropertyValue('--rx'))||0,k=v.still?1:.16;if(Math.abs(Y-y)+Math.abs(X-x)>.02){y+=(Y-y)*k;x+=(X-x)*k;model.draw(y,-x);}raf=requestAnimationFrame(frame);};
      v.live=on=>{
        clearTimeout(timer);cancelAnimationFrame(raf);v.host.classList.remove('live');
        if(!on)return;
        timer=setTimeout(()=>{
          if(!model){const w=Math.min(1500,Math.round(canvas.clientWidth*Math.min(3,(window.devicePixelRatio||1)*1.8)));canvas.width=w;canvas.height=Math.round(w*canvas.clientHeight/canvas.clientWidth);try{model=window.blouse3D?.mount(canvas);}catch(err){console.warn('blouse',err);}}
          if(!model)return;
          y=x=0;v.aim(0,0);model.draw(0,0);v.host.classList.add('live');frame();
          timer=setTimeout(()=>v.aim(-28,-5),v.still?0:420);
        },v.still?0:1150);
      };
      v.off=()=>{stop();clearTimeout(timer);cancelAnimationFrame(raf);model?.destroy();};},
    step(v,n){v.live?.(n>0);}},
  // Sealed boxes turn, but never open.
  parcel:{steps:[],hints:['Masih tersegel. Geser untuk melihat sisi kotaknya.'],
    html:t=>`<div class="turn3d parcel-box" tabindex="0" role="img">${carton(t)}</div>`,
    bind(v){v.turn({range:[-80,-10],lean:[-36,-11],ready:()=>true});v.aim(-32,-15);v.tap=()=>{const el=v.host.querySelector('.parcel-box');v.restart(el,'hop');v.sparkle(el);return true;};}}
};
const packed={pin:0,puff:1,palette:1,mirror:1,lens:1};

// The close-up opens over the table, so the table itself never reloads.
function preview({id,words,txt,icon,reduced,from,onClose}){
  const thing=things[id]||boxes[id],kind=kinds[thing.kind];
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
    say(text){q('.gv-hint').textContent=text;},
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
    q('.gv-hint').textContent=kind.hints[v.at];kind.step?.(v,v.at);
    q('.primary').textContent=v.at<max?kind.steps[v.at]:'Kembali ke meja';
    q('.gv-undo').hidden=!v.at;
    host.querySelectorAll('.solid,.turn3d').forEach(el=>el.classList.contains('turn3d')&&el.setAttribute('aria-label',words.name+'. '+kind.hints[v.at]));
  }
  // Drag turns an object; arrow keys do the same.
  function turn({limit=62,full=false,tilt=38,range,lean,ready}){
    const el=host.querySelector('.turn3d');let x=0,y=0,vx=0,raf;
    const bound=()=>{if(range){y=Math.max(range[0],Math.min(range[1],y));x=Math.max(lean[0],Math.min(lean[1],x));return;}if(!full)y=Math.max(-limit,Math.min(limit,y));x=Math.max(-tilt,Math.min(tilt,x));};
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

function render(txt,c){
  const word=id=>c.gifts.items.find(i=>i.id===id)||{name:id,note:''};
  const thumb=id=>{const t=things[id];return t.kind==='hairfix'?hairfix():(kept.seen.has(id)&&(kept.at[id]||0)>=packed[t.kind]&&t.opened||t.thumb||id).split(' ').map(n=>pic(n)).join('');};
  return `<div class="gift-wall" aria-hidden="true">${wall()}</div><div class="gift-table" aria-hidden="true"><i></i></div>
  <div class="gift-head"><h1>${txt(c.gifts.title)}</h1><p class="gift-hint" aria-live="polite"></p></div>
  <div class="gift-room">
    <div class="parcels">${Object.entries(boxes).map(([id,t],i)=>`<button type="button" class="sealed ${id}" data-parcel="${id}" style="--i:${i}" aria-label="${txt((c.gifts.boxes?.find(b=>b.id===id)||{name:id}).name)}"><span>${carton(t)}</span></button>`).join('')}</div>
    <div class="paper-bag ivory"><i class="ground"></i>${inBag.map(id=>`<button type="button" class="garment ${id}" data-gift="${id}" aria-label="${txt(word(id).name)}">${pic(things[id].art)}</button>`).join('')}<button type="button" class="bag-face" data-bag="ivory" aria-label="Tas kecil putih gading dengan pita">${pic('bag-ivory')}</button></div>
    <div class="paper-bag pink rear"><i class="ground"></i>${pic('bag-pink-back')}</div>
    <div class="gift-slot"><div class="gift-box">
      <div class="box-wall"><i></i></div>
      <div class="tray"><div class="cells">${inBox.map((id,i)=>`<button type="button" class="cell ${things[id].kind} ${id}${kept.seen.has(id)?' seen':''}" data-gift="${id}" style="grid-area:${things[id].cell};--i:${i}" aria-label="${txt(word(id).name)}"><span>${thumb(id)}</span></button>`).join('')}</div>
        <button type="button" class="trims" aria-label="Mutiara dan pita kecil di dalam kotak">${[[0,0],[62.5,0],[100,0],[0,35],[66.6,35],[0,51.2],[100,59.3],[33.3,51.2],[66.6,83.7],[0,83.7],[41.6,83.7],[100,83.7],[0,100],[100,100]].map(([x,y],i)=>`<i style="left:${x}%;top:${y}%;--i:${i}"></i>`).join('')}</button>${tie('small a')}${tie('small b')}</div>
      <div class="tissue"><i class="l"></i><i class="r"></i><i class="t"></i><i class="b"></i><b></b></div>
      <div class="box-lid"><span class="skirt"><i></i></span><i class="bd n"></i><i class="bd s"></i><i class="bd w"></i><i class="bd e"></i><em>${txt('{name}')}</em>${tie('big')}</div>
      <button type="button" class="box-hit"></button>
    </div></div>
    <button type="button" class="paper-bag pink face" data-bag="pink" aria-label="Tas besar merah muda dengan pita satin kuning">${pic('bag-pink-front')}${pic('bag-pink-bow','bag-bow')}</button>
  </div>`;
}

function mount(el,{c,txt,icon,reduced,onNext,announce}){
  const room=el.querySelector('.gift-room'),hint=el.querySelector('.gift-hint'),action=el.querySelector('.actions .primary'),skip=el.querySelector('.skip');
  const word=id=>[...c.gifts.items,...(c.gifts.boxes||[])].find(i=>i.id===id)||{name:id,note:''};
  const boxHit=room.querySelector('.box-hit'),lid=room.querySelector('.box-lid'),timers=[];let open=null,busy=false,plan,ending=null;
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
      const bags=n===inBox.length&&left(inBag).length;label=bags?'Buka tas kecil':'Baca janjiku';plan=bags?()=>show('ivory'):onNext;
    }
    hint.innerHTML=txt(text);room.querySelector('.parcels').inert=view!=='bags';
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
      open=null;const t=things[id];kept.seen.add(id);from.classList.remove('taken');from.classList.add('seen');
      if(t.opened&&(kept.at[id]||0)>=packed[t.kind]){from.firstElementChild.innerHTML=t.opened.split(' ').map(n=>pic(n)).join('');}
      sync();if(el.isConnected)from.focus({preventScroll:true});
      if(!kept.done&&!left(Object.keys(things)).length){kept.done=true;petals();later(finale,650);}
    }});
  }
  // Sealed boxes use the same close-up, without counting as opened gifts.
  function peek(id){
    if(open||busy)return;
    const from=room.querySelector(`[data-parcel="${id}"]`);from.classList.add('taken');
    open=preview({id,words:word(id),txt,icon,reduced,from,onClose(){open=null;from.classList.remove('taken');if(el.isConnected)from.focus({preventScroll:true});}});
  }
  function finale(){
    if(!el.isConnected||ending||open||kept.told||!c.gifts.finale?.length)return;
    const box=ending=document.createElement('dialog');box.className='gift-finale';box.setAttribute('aria-label',c.gifts.finale.join(' '));
    const bits=(n,cls)=>Array.from({length:n},(_,i)=>`<i class="${cls}" style="left:${(i*37+11)%97}%;--d:${(i*.53%4).toFixed(2)}s;--s:${(.6+i*.37%.8).toFixed(2)};--y:${(i*29+8)%84}%;--x:${(i*47%60)-30}px"></i>`).join('');
    box.innerHTML=`<div class="finale-sky" aria-hidden="true">${bits(16,'heart')}${bits(18,'spark')}</div><div class="finale-card"><button type="button" class="finale-cat" aria-label="Elus anak kucingnya">${window.inkKitten?.('yes')||''}</button>${c.gifts.finale.map((line,i)=>`<p style="--i:${i}">${txt(line)}</p>`).join('')}<button type="button" class="finale-close">Kembali ke meja</button></div>`;
    document.body.append(box);
    const cat=box.querySelector('.finale-cat');
    cat.onclick=()=>{cat.classList.remove('hug');void cat.offsetWidth;cat.classList.add('hug');if(reduced)return;for(let i=0;i<8;i++){const h=document.createElement('i');h.className='love';h.style.cssText=`--a:${i/8*360}deg;--d:${i%2?74:100}px`;cat.append(h);setTimeout(()=>h.remove(),1100);}};
    box.querySelector('.finale-close').onclick=()=>box.close();
    box.onclose=()=>{kept.told=true;box.remove();ending=null;};
    box.showModal();box.querySelector('.finale-close').focus({preventScroll:true});announce(c.gifts.finale.map(l=>l).join(' '));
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
    const sealed=e.target.closest('[data-parcel]');if(sealed)return peek(sealed.dataset.parcel);
    const gift=e.target.closest('[data-gift]'),bag=e.target.closest('[data-bag]');
    if(gift){if(gift.classList.contains('garment')&&kept.view!=='ivory')return show('ivory');return look(gift.dataset.gift);}
    if(e.target.closest('.trims')){const t=e.target.closest('.trims');t.parentElement.classList.remove('shimmer');void t.offsetWidth;t.parentElement.classList.add('shimmer');return;}
    if(!bag)return;
    const which=bag.dataset.bag;
    if(kept.view!==which)return show(which);
    if(which==='ivory'){kept.ivory=kept.ivory?0:1;sync();}else if(kept.box<2)stepBox();
  });
  sync();
  // If the page changed before the last message was read, it is still waiting here.
  if(kept.done&&!kept.told)later(finale,650);
  // Build the blouse while nothing else is happening, so it is ready when the bag opens.
  if(!kept.seen.has('liora'))timers.push(setTimeout(()=>(window.requestIdleCallback||setTimeout)(()=>{if(el.isConnected)window.blouse3D?.warm();}),1600));
  return {advance:()=>plan(),back,destroy(){timers.forEach(clearTimeout);if(open){open.close(true);}if(ending){ending.onclose=null;ending.close();ending.remove();ending=null;}}};
}
window.giftRoom={render,mount,reset,ids:Object.keys(things),boxes:Object.keys(boxes)};
})();
