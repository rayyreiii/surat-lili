// The ring setting, ink case and satin ribbon share one SVG coordinate system.
// The ring itself is a stack of .ly layers. --z is how far each one sits from the band,
// and ringDepth() slides them apart as the light or the pointer moves.
window.promiseBox = function promiseBox() {
  const mirror=shape=>shape+'<g transform="translate(480 0) scale(-1 1)">'+shape+'</g>';
  // Everything below is drawn in the coordinates of the product photo (S925 Angel Heart ring), then scaled into the box.
  const ly=(z,body)=>`<g class="ly" style="--z:${(z*2.2).toFixed(2)}">${body}</g>`;
  const at=(dx,dy,body)=>`<g transform="translate(${dx} ${dy})">${body}</g>`;
  const soft=(d,dy,o)=>`<path d="${d}" transform="translate(0 ${dy})" fill="#3f0e2a" opacity="${o}" filter="url(#rb-soft)"/>`;
  const sparkle=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r/16})"><path fill="#fffef6" d="M0 -22 Q1 -2 16 0 Q1 2 0 22 Q-1 2 -16 0 Q-1 -2 0 -22"/></g>`;
  const poly=(pts,fill,o=1)=>`<path d="M${pts.map(p=>p.map(n=>n.toFixed(1)).join(' ')).join('L')}Z" fill="${fill}" opacity="${o}"/>`;
  const face='M631 422C634 350 650 310 712 280C760 257 830 254 880 257C960 261 1050 292 1100 340C1138 378 1150 425 1139 466C1134 484 1124 498 1108 514L1046 482C1085 462 1108 440 1108 415C1108 375 1075 335 1030 308C970 275 900 268 848 272C780 278 720 294 692 322C668 348 676 390 706 424Z';
  const wall='M692 322C720 294 780 278 848 272C900 268 970 275 1030 308C1075 335 1108 375 1108 415C1060 362 970 316 862 315C780 315 710 336 684 386C674 365 676 340 692 322Z';
  const plate='M850 446C820 426 765 424 740 446C710 474 708 520 724 552C742 590 780 626 818 654C870 640 925 608 945 570C966 530 964 478 930 458C905 442 870 440 850 446Z';
  const gem='M832 511C815 488 772 484 755 510C738 542 762 590 820 644C872 622 915 580 912 545C908 508 862 492 832 511Z';
  // Side stones: pear cut, point outwards like a pair of wings.
  const pears=[
    {d:'M589 438C612 419 652 414 678 433C704 453 720 494 713 520C706 541 684 544 664 530C634 510 610 476 589 438Z',c:[668,484],rim:[[589,438],[618,425],[650,421],[678,433],[699,458],[712,490],[713,520],[699,538],[680,538],[658,526],[632,501],[610,472]]},
    {d:'M1124 530C1104 503 1062 488 1022 494C988 500 966 532 966 560C968 588 994 596 1022 591C1062 583 1096 562 1124 530Z',c:[1014,545],rim:[[1124,530],[1097,508],[1062,495],[1024,494],[992,507],[973,533],[966,560],[976,583],[1000,592],[1030,589],[1066,575],[1098,555]]}
  ];
  const ice=['#ffffff','#cfdaf0','#f1f5ff','#9fadcd','#ffffff','#e0e8f8','#b5c1de','#fbfcff'];
  const pear=({d,c,rim})=>{
    const inn=rim.map(([x,y])=>[c[0]+(x-c[0])*.5,c[1]+(y-c[1])*.5]),n=rim.length;
    return `<path d="${d}" fill="url(#rb-ice)" stroke="#8d8aa3" stroke-width="3"/>`+rim.map((p,i)=>{const k=(i+1)%n,m=[(p[0]+rim[k][0])/2,(p[1]+rim[k][1])/2];return poly([p,m,inn[i]],ice[(i*3)%8])+poly([m,rim[k],inn[k]],ice[(i*5+2)%8])+poly([m,inn[k],inn[i]],ice[(i*7+4)%8])+poly([inn[i],inn[k],c],ice[(i*5+3)%8],.9);}).join('')+`<path d="${d}" fill="url(#rb-iceglow)"/>`;
  };
  const claw=(d,x,y,r)=>`<path d="${d}" fill="none" stroke="#4f4a5c" stroke-width="${r*1.5}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#b9b6c4" stroke-width="${r*1.15}" stroke-linecap="round"/><path d="${d}" transform="translate(-1 -${(r*.25).toFixed(1)})" fill="none" stroke="#fff" stroke-width="${r*.35}" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#rb-ball)" stroke="#55505f" stroke-width="1.4"/><circle cx="${x-r*.35}" cy="${y-r*.4}" r="${r*.28}" fill="#fff"/>`;
  // The halo: one brilliant per stone in the photo, larger along the top, smaller towards the point.
  const halo=[[845,466,17],[798,454,20],[757,464,19],[735,503,18],[739,540,14.5],[753,571,12],[771,595,10.5],[789,614,9.5],[888,470,20],[925,493,18.5],[940,530,17],[929,564,15],[907,590,13],[882,609,11.5],[858,624,10]];
  const pinks=['#ffe3f1','#e9a0cb','#ffc4de','#b9689f','#fff4fa','#f2a7c9','#d987b8','#ffd2e4'];
  const pave=halo.map(([x,y,size],i)=>{
    const r=size*1.15,p=(a,k)=>[Math.cos(a)*r*k,Math.sin(a)*r*k],s=Math.PI/4;let f='';
    for(let j=0;j<8;j++){const a=j*s+i*.6;f+=poly([p(a,.94),p(a+s,.94),p(a+s/2,.5)],pinks[(j*3+i)%8])+poly([p(a+s/2,.5),p(a+s,.94),p(a+s*1.5,.5)],pinks[(j*5+i+2)%8]);}
    for(let j=0;j<8;j++){const a=(j+.5)*s+i*.6;f+=poly([[0,0],p(a,.5),p(a+s,.5)],pinks[(j*3+i+5)%8]);}
    return `<g transform="translate(${x} ${y})"><circle r="${r+1.6}" cy="1.4" fill="#7d3b2f"/><circle r="${r}" fill="#f0a2c6" stroke="#ffd9c2" stroke-width="1.3"/>${f}<circle cx="${-r*.3}" cy="${-r*.36}" r="${r*.17}" fill="#fff"/></g>`;
  }).join('');
  const beads=[[776,442],[779,476],[822,444],[823,480],[866,453],[866,486],[909,464],[907,488],[741,482],[724,524],[754,486],[754,524],[731,560],[747,590],[766,614],[786,631],[948,508],[921,512],[950,551],[922,547],[933,584],[908,574],[908,609],[884,627],[858,640],[838,640]].map(([x,y])=>`<circle cx="${x}" cy="${y+1}" r="4" fill="#7a3d2c"/><circle cx="${x}" cy="${y}" r="3.7" fill="url(#rb-bead)"/>`).join('');
  const prong=(x,y,rx,ry)=>`<ellipse cx="${x}" cy="${y+5}" rx="${rx+1}" ry="${ry}" fill="#5f2720" opacity=".5"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#rb-bead)" stroke="#8b4632" stroke-width="1.6"/><ellipse cx="${x+rx*.12}" cy="${y+ry*.3}" rx="${rx*.5}" ry="${ry*.3}" fill="#8a4530" opacity=".4"/><ellipse cx="${x-rx*.3}" cy="${y-ry*.42}" rx="${rx*.34}" ry="${ry*.24}" fill="#fff8ee"/>`;
  const cut=[
    ['#f9b4e6','M768 503C788 487 815 495 831 513L826 524C810 506 790 503 774 514Z'],['#f9b4e6','M835 513C855 498 888 506 903 524L888 528C870 512 850 512 838 523Z'],
    ['#8d3b83','M774 508L800 500 828 541 800 539 770 520Z'],['#c98ad0','M789 502L806 501 799 524Z'],['#6f2160','M800 516L828 542 804 540Z'],['#e05ea6','M806 502L831 517 828 541Z'],
    ['#a964ac','M836 518L864 510 850 528 830 541Z'],['#74276a','M830 542L850 526 890 527 886 541 858 550Z'],['#f3a9e6','M864 511L890 521 857 530Z'],
    ['#f58fb8','M760 541L828 541 902 540 906 553 830 553 764 557Z'],['#ffc3dc','M778 544L828 541 822 549Z'],['#9a5088','M749 522L768 521 775 553 753 550Z'],['#8f4c80','M888 553L911 543 902 568 876 582Z'],
    ['#a566a6','M802 555L824 562 806 577Z'],['#9c5792','M834 560L864 566 857 584 842 580Z'],['#ff9ddb','M826 557L843 583 833 640 812 602 806 577Z'],
    ['#f5719f','M764 558L806 577 812 604 806 632 774 590Z'],['#ffb8d0','M768 566L790 574 801 618Z'],['#f68dbd','M862 568L902 567 880 603 846 629 842 584Z'],['#ffd3d2','M857 584L888 577 862 606Z'],['#e058a5','M846 587L858 602 834 638Z'],
    ['#ffffff','M772 556L799 555 791 575 777 567Z'],['#ffffff','M808 552L829 553 814 559Z'],['#ffffff','M829 553L850 561 844 571Z'],['#fff1fb','M803 609L820 616 838 609 832 627 820 638 809 626Z']
  ].map(([f,d])=>`<path d="${d}" fill="${f}"/>`).join('');
  const setting=`
    ${ly(-7,'<ellipse cx="872" cy="592" rx="262" ry="34" fill="#3d0f29" opacity=".55" filter="url(#rb-soft)"/>')}
    ${ly(-4.4,`<path d="${wall}" fill="url(#rb-inner)" stroke="#5b5168" stroke-width="3"/><path d="M700 344C740 312 800 298 862 296C950 296 1030 330 1086 380" fill="none" stroke="#fff" stroke-width="5" opacity=".45" filter="url(#rb-blur)"/>`)}
    ${[[-3.6,9],[-3,6],[-2.4,3]].map(([z,dy],i)=>ly(z,at(i?2:4,dy,`<path d="${face}" fill="${['#5a5269','#cfcbd9','#8f889e'][i]}" ${i?'':'stroke="#463a50" stroke-width="4"'}/>`))).join('')}
    ${ly(-1.8,`<path d="${face}" fill="url(#rb-silver)" stroke="#55495f" stroke-width="3"/><g clip-path="url(#rb-band)">
      <path d="M656 430C656 350 672 316 728 288C790 262 900 254 980 280C1060 306 1120 356 1126 420C1128 456 1112 480 1080 506" fill="none" stroke="#6f6a7d" stroke-width="13" opacity=".62" filter="url(#rb-blur)"/>
      <path d="M640 430C642 350 658 314 716 284C770 262 860 256 920 262" fill="none" stroke="#fff" stroke-width="7" opacity=".9" filter="url(#rb-blur)"/>
      <path d="M752 290C800 276 850 271 900 272C970 278 1050 312 1086 352" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
      <path d="M1136 400C1144 440 1134 474 1104 508" fill="none" stroke="#fff" stroke-width="7" opacity=".85" filter="url(#rb-blur)"/>
      <path class="band-glint" pathLength="446" d="M650 420C652 340 680 302 740 276C820 252 960 256 1050 306C1130 354 1140 430 1100 500" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-dasharray="46 400" fill="none" opacity=".75" filter="url(#rb-blur)"/></g>`)}
    ${ly(-.4,`<path d="M636 424C690 402 732 416 760 446L742 478 708 462C690 434 664 424 636 424Z" fill="url(#rb-silver)" stroke="#57505f" stroke-width="3"/><path d="M956 486C1000 452 1056 462 1086 498L1064 502C1034 482 994 488 966 526Z" fill="url(#rb-silver)" stroke="#57505f" stroke-width="3"/>`)}
    ${ly(.2,pears.map(p=>soft(p.d,14,.5)).join(''))}
    ${ly(.7,pears.map(p=>at(3,8,`<path d="${p.d}" fill="#6d667b" stroke="#4d4659" stroke-width="3"/>`)).join(''))}
    ${ly(1.2,pears.map(p=>at(1,4,`<path d="${p.d}" fill="#d8d5e1"/>`)).join(''))}
    ${ly(1.8,pears.map(pear).join(''))}
    ${ly(2.6,claw('M646 420Q612 422 594 436',593,440,8)+claw('M742 462L690 482',687,485,9)+claw('M742 536L686 542',681,541,10)+claw('M1078 500Q1108 504 1124 526',1126,534,9)+claw('M956 498L1000 530',1003,535,10)+claw('M954 562L986 590',992,592,11))}
    ${ly(2,soft(plate,20,.6))}
    ${[[2.2,-22],[2.6,-18],[3,-13],[3.4,-8],[3.8,-4]].map(([z,dy],i)=>ly(z,at(4+dy*-.08,dy,`<path d="${plate}" fill="${['#57515f','#c9c6d1','#eceaf2','#b3afbd','#625b69'][i]}" ${i?'':'stroke="#3f3945" stroke-width="3"'}/>`))).join('')}
    ${ly(3.6,at(0,7,`<path d="${plate}" fill="#8a4a38"/>`))}
    ${ly(4.2,`<path d="${plate}" fill="url(#rb-rose)" stroke="#86493a" stroke-width="3"/>`)}
    ${ly(4.7,pave+beads)}
    ${ly(5.1,soft(gem,8,.55))}
    ${ly(5.4,at(0,5,`<path d="${gem}" fill="#8f2a5e" stroke="#74304a" stroke-width="6"/>`))}
    ${ly(6.2,`<use href="#rb-heart" fill="url(#rb-gem)" stroke="#a03c74" stroke-width="4"/>
    <g clip-path="url(#rb-cut)">${cut}<use href="#rb-heart" fill="url(#rb-depth)"/>
      <g transform="translate(830 562) scale(1.75) translate(-240 -210)"><path class="gem-flash" d="M174 148L207 148 148 266 115 266Z" fill="#fff" opacity=".55"/></g></g>`)}
    ${ly(7.4,`<g clip-path="url(#rb-cut)"><path class="table-light" d="M784 512Q806 502 828 526L872 512 884 530 844 562 800 556Z" fill="#fff" opacity=".2"/></g>`)}
    ${ly(7,prong(761,506,12,14)+prong(898,525,14,14)+prong(820,645,17,15))}
    ${ly(9,'<g class="ring-star">'+[[836,506,30],[843,271,30],[1143,390,22],[640,462,17],[1052,536,18],[952,476,16]].map((p,i)=>`<g class="twinkle" style="--i:${i}">${sparkle(...p)}</g>`).join('')+'</g>')}`;
  const loop=mirror(`<path d="M237 157Q188 83 159 97C134 108 138 142 149 154Q169 182 236 168Z" fill="#ff92b0" stroke="#9b3954" stroke-width="2"/>
    <path d="M227 163Q184 129 154 139Q152 168 227 163" fill="#a13459"/>
    <path d="M155 136Q172 121 225 156M152 119Q159 92 177 106" fill="none" stroke="#fff1e3" stroke-width="3" stroke-linecap="round"/>
    <path d="M224 162C175 170 187 210 131 214L155 226 141 246Q190 236 199 206T234 176" fill="#ff92b0" stroke="#ac3957" stroke-width="2"/>
    <path d="M154 236C199 216 182 191 214 175" stroke="#ffdddb" stroke-width="3" fill="none"/>`);
  return `<svg class="jewel" viewBox="0 0 480 454" aria-hidden="true">
  <defs>
    <path id="rb-heart" d="${gem}"/>
    <linearGradient id="rb-silver" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fdfcff"/><stop offset=".22" stop-color="#b9b3c8"/><stop offset=".42" stop-color="#f6f4fb"/><stop offset=".62" stop-color="#958da6"/><stop offset=".82" stop-color="#e4e0ee"/><stop offset="1" stop-color="#857c98"/></linearGradient>
    <linearGradient id="rb-inner" x2="0" y2="1"><stop stop-color="#6d6480"/><stop offset=".55" stop-color="#aaa2ba"/><stop offset="1" stop-color="#e6e2ee"/></linearGradient>
    <linearGradient id="rb-rose" x1=".1" y1="0" x2=".8" y2="1"><stop stop-color="#ffe3cd"/><stop offset=".35" stop-color="#ebb394"/><stop offset=".6" stop-color="#ffd6bb"/><stop offset="1" stop-color="#b06b50"/></linearGradient>
    <radialGradient id="rb-bead" cx=".36" cy=".3" r=".8"><stop stop-color="#fff0e2"/><stop offset=".45" stop-color="#ebb394"/><stop offset="1" stop-color="#a35c44"/></radialGradient>
    <radialGradient id="rb-ball" cx=".36" cy=".3" r=".8"><stop stop-color="#ffffff"/><stop offset=".45" stop-color="#b5b1c0"/><stop offset="1" stop-color="#4f4959"/></radialGradient>
    <linearGradient id="rb-gem" x2="0" y2="1"><stop stop-color="#cf6cbc"/><stop offset=".45" stop-color="#ef76ae"/><stop offset="1" stop-color="#ff8fd2"/></linearGradient>
    <radialGradient id="rb-iceglow" cx=".45" cy=".35" r=".75"><stop stop-color="#fff" stop-opacity=".45"/><stop offset=".6" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#7f8db4" stop-opacity=".4"/></radialGradient>
    <linearGradient id="rb-ice" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffffff"/><stop offset=".5" stop-color="#e3ecfb"/><stop offset="1" stop-color="#ffffff"/></linearGradient>
    <linearGradient id="rb-depth" x2="0" y2="1"><stop stop-color="#ffffff" stop-opacity=".5"/><stop offset=".4" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#8f1457" stop-opacity=".42"/></linearGradient>
    <filter id="rb-soft" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="11"/></filter>
    <filter id="rb-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>
    <clipPath id="rb-band"><path d="${face}"/></clipPath>
    <clipPath id="rb-cut"><use href="#rb-heart"/></clipPath>
  </defs>
  <ellipse cx="240" cy="406" rx="189" ry="25" fill="#080926" opacity=".54"/>
  <g class="inner-lid">
    <path d="M78 229L61 83Q55 25 120 24H360Q425 25 419 83L402 229Z" fill="#802846" stroke="#40142e" stroke-width="5"/>
    <path d="M84 225L69 81Q64 31 121 31H359Q416 31 411 81L396 225Z" fill="#b24865" stroke="#53203a" stroke-width="4"/>
    <path d="M97 228L81 84Q76 44 124 43H356Q404 44 399 84L383 228Z" fill="#421932" stroke="#85183e" stroke-width="3"/>
    <path d="M205 79Q222 78 233 89M275 79Q258 78 247 89M240 92Q226 80 240 65Q254 80 240 92M224 91Q210 90 204 78M276 78Q270 90 256 91" fill="none" stroke="#ff94ac" stroke-width="2" stroke-linecap="round"/>
  </g>
  <path d="M54 289L67 376Q72 406 108 408H372Q408 406 413 376L426 289Z" fill="#802846" stroke="#50132e" stroke-width="5"/>
  <path d="M72 369Q76 391 111 391H369Q404 391 408 369" fill="none" stroke="#f39991" stroke-width="2"/>
  <path d="M82 212Q94 201 120 202H360Q386 201 398 212L431 281Q445 323 395 326H85Q35 323 49 281Z" fill="#b24865" stroke="#321e2c" stroke-width="5"/>
  <path d="M88 218Q94 210 123 210H357Q386 210 392 218L424 282Q436 315 392 317H88Q44 315 56 282Z" fill="none" stroke="#53203a" stroke-width="4"/>
  <path d="M99 224Q105 217 132 217H348Q375 217 381 224L409 278Q420 304 380 305H100Q60 304 71 278Z" fill="#f2d7cf" stroke="#7f2943" stroke-width="3"/>
  <path d="M80 265Q93 249 125 252Q236 261 355 252Q387 249 400 265Q368 255 344 259Q233 271 136 259Q103 256 80 265" fill="#b45b69" opacity=".7"/>
  <ellipse cx="240" cy="264" rx="94" ry="13" fill="#964052" opacity=".30"/>
  <g class="ring-rise"><g class="band-detail" transform="translate(240 196) scale(.5) translate(-866 -459)">
${setting}
  </g></g>
  <g class="box-lid">
    <path d="M45 205L47 281Q50 316 91 317H389Q430 316 433 281L435 205Z" fill="#802846" stroke="#571331" stroke-width="5"/>
    <path d="M51 276Q56 300 95 301H385Q424 300 429 276" fill="none" stroke="#53203a" stroke-width="6"/>
    <path d="M86 111Q93 92 138 92H342Q387 92 394 111L435 200Q446 242 391 245H89Q34 242 45 200Z" fill="#b84464" stroke="#65183d" stroke-width="4"/>
    <g class="bow"><path d="M220 91H260L265 245V304H215V245Z" fill="#ff92b0"/>${loop}
      <path d="M223 148Q239 140 257 149L259 177Q238 186 221 175Z" fill="#ff92b0" stroke="#a13856" stroke-width="2"/>
    </g>
  </g>
  <g transform="translate(240 323)">
    <path d="M0 27C-63 -14 -16 -33 0 -14C16 -33 63 -14 0 27Z" fill="#ebb394" stroke="#812843" stroke-width="3"/>
    <path d="M0 15C-36 -8 -10 -20 0 -4C10 -20 36 -8 0 15Z" fill="#f78fb6" stroke="#ffebbd" stroke-width="2"/>
  </g>
  </svg>`;
};

// Parallax for the ring layers. A slow drift on its own, and it follows a pointer or a drag.
window.ringDepth=(el,{turn=false}={})=>{
  if(!el||matchMedia('(prefers-reduced-motion: reduce)').matches&&!turn)return;
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let x=0,y=0,tx=0,ty=0,last=-1e4,held=null,start=performance.now();
  const aim=e=>{const b=el.getBoundingClientRect();tx=Math.max(-1,Math.min(1,(e.clientX-b.x)/b.width*2-1));ty=Math.max(-1,Math.min(1,(e.clientY-b.y)/b.height*2-1));last=performance.now();};
  el.addEventListener('pointermove',e=>{
    if(turn&&held){tx=Math.max(-1.5,Math.min(1.5,held.tx+(e.clientX-held.x)/170));ty=Math.max(-1.2,Math.min(1.2,held.ty+(e.clientY-held.y)/170));last=performance.now();if(Math.hypot(e.clientX-held.x,e.clientY-held.y)>6)el.dataset.moved='1';}
    else if(!calm)aim(e);
  });
  if(turn){
    el.addEventListener('pointerdown',e=>{held={x:e.clientX,y:e.clientY,tx,ty};delete el.dataset.moved;});
    for(const n of ['pointerup','pointercancel'])el.addEventListener(n,()=>{held=null;last=performance.now();});
    el.addEventListener('keydown',e=>{const d={ArrowLeft:[-.3,0],ArrowRight:[.3,0],ArrowUp:[0,-.3],ArrowDown:[0,.3]}[e.key];if(!d)return;e.preventDefault();tx=Math.max(-1.5,Math.min(1.5,tx+d[0]));ty=Math.max(-1.2,Math.min(1.2,ty+d[1]));last=performance.now();});
  }
  const frame=now=>{
    if(!el.isConnected&&now-start>500)return;
    if(!held&&!calm&&now-last>1600){tx=Math.sin((now-start)/1700)*.62;ty=Math.sin((now-start)/2300+1)*.4;}
    x+=(tx-x)*.09;y+=(ty-y)*.09;el.style.setProperty('--tx',x.toFixed(3));el.style.setProperty('--ty',y.toFixed(3));
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
};
