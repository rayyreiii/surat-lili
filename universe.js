// A ring of portraits and six petals typeset with the sender's own words.
window.mountUniverse=function mountUniverse(panel,letter,open){
'use strict';
const $=s=>panel.querySelector(s), can=$('canvas'),g=can.getContext('2d');
const {sin,cos,PI,pow,sqrt,abs,min,max}=Math, TAU=PI*2;
const clamp=x=>max(0,min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x)),mix=(a,b,t)=>a+(b-a)*t;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');

const memories=letter.portraits,names=letter.sky.names.map(p=>p.title),lines=letter.sky.names.map(p=>p.text);
let destroyed=false;
const images=memories.map(m=>{
  const img=new Image();
  if(m.photo)img.src=m.photo;
  img.onload=()=>{if(!destroyed&&reduce.matches)draw(0)};
  return img
});
let seed=321;
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const lights=Array.from({length:1450},()=>[rnd(),rnd(),rnd(),rnd()]);
const specks=Array.from({length:560},()=>[rnd(),rnd(),rnd()]);
let W,H,base,ox,oy,far,near,ratio;
function resize(){
  W=can.clientWidth;H=can.clientHeight;
  const d=min(devicePixelRatio||1,2.5);
  can.width=W*d;can.height=H*d;
  g.setTransform(d,0,0,d,0,0);
  ox=W*.5;oy=H*.49;
  base=min(W,H*1.25);far=min(.222*base,.28*H);near=min(.47*W,.425*H);
  ratio=min(.435, .36*H/base);
}
const sizeObserver=new ResizeObserver(()=>{resize();draw(last)});sizeObserver.observe(can);resize();
function color(a,b,t){return 'rgb('+a.map((c,i)=>Math.round(mix(c,b[i],clamp(t)))).join(',')+')'}
function makePetal(index) {
  const el=document.createElement('canvas');el.width=900;el.height=760;
  const ctx=el.getContext('2d');ctx.translate(450,708);
  const side=index%2?-1:1,K=index%2?181:226;
  const name=names[index];
  const xy=(t,b)=>{
    const s=sin(PI*t);
    const w=K*pow(max(0,s),.86)*(.64+.58*t)*(1+.052*sin(t*12+index));
    const x=side*(30*s-51*t**5)+w*b;
    const y=-620*(t+.057*sin(PI*t))+(b*b*31+5*sin(b*17+t*13)*b*b)*s+8*sin(t*11)*b;
    return [x,y]
  };
  ctx.beginPath();
  for(let a=0;a<=100;a++)ctx.lineTo(...xy(a/100,-1));
  for(let a=100;a>=0;a--)ctx.lineTo(...xy(a/100,1));
  ctx.closePath();
  const blush=ctx.createLinearGradient(-K,0,K,0);
  for(const [at,col] of [[0,'#ffdeb7b8'],[.18,'#ff9ba696'],[.43,'#da165ab0'],[.5,'#ff83aa99'],[.65,'#b80f4199'],[.92,'#ffabb796'],[1,'#ffdeb7b8']])blush.addColorStop(at,col);
  ctx.fillStyle=blush;ctx.fill();
  // The letters follow the vein, with shorter rows towards both pointed ends.
  for(let j=-18;j<=18;j++){
    const b=j/18,edge=abs(b);
    let t=.03+rnd()*.13;
    while(t<.99){
      const [x,y]=xy(t,b),[xx,yy]=xy(min(1,t+.012),b);
      const font=(8+6*sin(PI*t))*(.86+rnd()*.28);
      ctx.font=font+'px Georgia';
      const length=ctx.measureText(name).width;
      ctx.save();ctx.translate(x,y);
      ctx.rotate(Math.atan2(yy-y,xx-x)+PI*(index>=3?1:0));
      const stripe=abs(sin(15*b+6*t))*.2+abs(b)**2*.9+.37*t**5;
      let c=color(index%2?[197,37,99]:[240,61,127],[255,232,226],stripe+rnd()*.23);
      if(t<.2)c=color([255,191,91],[232,88,125],t/.2);
      ctx.fillStyle=c;ctx.globalAlpha=.65+.35*rnd();
      ctx.textAlign='center';ctx.fillText(name,0,0);ctx.restore();
      t+=(length+2)/625;
    }
  }
  for(let i=0;i<8400;i++){
    const b=2*rnd()-1,t=rnd(),e=abs(b),[x,y]=xy(t,b);
    ctx.globalAlpha=.24+rnd()*.62;
    ctx.fillStyle=t<.22?color([255,210,117],[253,87,114],t*4.55):color([202,28,93],[255,232,216],e**3+.20*rnd()+.09*sin(27*b)+.34*t**6);
    const r=.7+1.9*rnd();ctx.fillRect(x,y,r,r)
  }
  for(let k of [-1,1])for(let i=0;i<790;i++){
    const [x,y]=xy(rnd(),k*(1-.067*rnd()**2));ctx.fillStyle='#ffe8cd';
    ctx.globalAlpha=.35+rnd()*.65;ctx.fillRect(x+rnd()*5,y+rnd()*5,1+rnd()*3,1+rnd()*3)
  }
  for(let i=0;i<56;i++){
    const b=(.17+.5*rnd())*(i%2?-1:1),[x,y]=xy(.21+.38*rnd(),b);
    ctx.fillStyle='#9a103d';ctx.globalAlpha=.8;ctx.beginPath();ctx.ellipse(x,y,1+rnd()*2,2+rnd()*4,b,0,TAU);ctx.fill();
  }
  return el
}
const petals=names.map((_,i)=>makePetal(i));
let target=0,zoom=0,chosen=0,focus=0,angle=.1,drag,hit=[],time=0,last=0,speed=0;
const gap=TAU/6;
function glow(x,y,r,shade){
  const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,shade);a.addColorStop(1,'transparent');
  g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r);
}
function star(x,y,r){
  g.fillStyle='#fff1cc';
  g.beginPath();g.moveTo(x,y-r*1.35);
  for(let j=0;j<4;j++){
    const a=(j-1)*PI/2;
    g.quadraticCurveTo(x,y,x+cos(a+PI/2)*r,y+sin(a+PI/2)*r*1.35);
  }g.fill();
}
function lily(z){
  g.save();g.translate(ox,oy);
  const radius=mix(far,near,z);
  g.rotate(mix(.20+angle*.18+sin(time*.43)*.13,PI-focus*gap,z));
  glow(0,0,radius*1.36,'#ff65805c');
  for(const i of [1,3,5,0,2,4]){
    const active=1-clamp(abs(Math.atan2(sin((i-focus)*gap),cos((i-focus)*gap)))/gap);
    const len=radius*((i%2?.96:1)+.024*sin(i+time*.71)+z*.09*active);
    g.save();g.rotate(i*gap);g.scale(len/620,len/620);
    g.globalAlpha=1-.2*z*(1-active);
    g.drawImage(petals[i],-450,-708);
    if(z>.05){
      g.globalAlpha=z;g.translate(0,-367);g.rotate(sin(i*gap+PI-chosen*gap)<-.01?PI/2:-PI/2);
      g.font='72px Hand';g.textAlign='center';g.textBaseline='middle';
      const name=names[i], w=g.measureText(name).width;
      const s=min(1,310/w);g.scale(s,s);
      g.strokeStyle='#841333';g.lineWidth=8;g.lineJoin='round';
      g.shadowColor='#77112a';g.shadowBlur=6;
      g.strokeText(name,0,0);
      g.fillStyle='#fff8de';g.fillText(name,0,0);
    }
    g.restore()
  }
  g.scale(radius/200,radius/200);
  glow(0,0,58,'#ffdb8d');
  for(let k=0;k<6;k++){
    g.rotate(gap);
    const x=8+4*sin(k*2.5),y=-35-8*sin(k*4);
    g.lineWidth=1.9;g.strokeStyle='#fff0c8';g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-1,-29,x,y);g.stroke();
    g.fillStyle='#ffb137';g.strokeStyle='#ffdc7d';g.beginPath();g.ellipse(x,y,7,2.5,.7,0,TAU);g.fill();g.stroke()
  }
  g.restore();
}
function card(m,z) {
  const {x,y,r,a,d,i}=m,img=images[i];
  if(!img.naturalWidth){
    g.save();g.translate(x,y);g.globalAlpha=1-z;
    glow(0,0,r,'#f74f9e');star(0,0,r*.34);g.restore();return;
  }
  g.save();g.translate(x,y);g.rotate(a);g.globalAlpha=(.72+d*.28)*(1-z);
  g.shadowColor='#100619';g.shadowBlur=10;
  g.fillStyle='#fff3e2';g.fillRect(-r*.52,-r*.59,r*1.04,r*1.17);
  g.shadowBlur=0;g.beginPath();g.rect(-r*.493,-r*.56,r*.986,r*1.04);g.clip();
  const [px,py,s]=memories[i].frame||[50,50,100],f=max(r/img.width,r*1.05/img.height)*s/100;
  g.drawImage(img,-r*.5+(r-img.width*f)*px/100,-r*.56+(r*1.05-img.height*f)*py/100,img.width*f,img.height*f);
  if(memories[i].video){
    g.translate(0,-.04*r);
    g.fillStyle='#3b0d25aa';g.beginPath();g.arc(0,0,.21*r,0,TAU);g.fill();
    g.fillStyle='#fff9e9';g.beginPath();g.moveTo(-.06*r,-.11*r);
    g.lineTo(.11*r,0);g.lineTo(-.06*r,.11*r);g.fill();
  }
  g.restore()
}
function space(z){
  hit=[];
  const track=(a,u,b)=>{
    const x=base*.385*u*cos(a), y=base*ratio*.94*u*sin(a)+b;
    return [ox+x*.967+y*.254,oy+y*.967-x*.254]
  };
  const close=smooth(z*1.75);
  const arrival=reduce.matches||drag?1:smooth(time/1.25);
  g.save();
  for(const [p,u,b,q] of lights){
    const a=p*TAU+angle+time*.009*(b-.5),d=sin(a)*.5+.5;
    const [x,y]=track(a,(.48+.52*arrival)*(.64+.74*u)*(.96+q*.08)+close*1.32,(b-.5)*base*.116);
    g.globalAlpha=(1-close)*(.12+q*.8)*(.24+d*.68);
    const r=(.45+d*1.4)*(.4+q);
    g.fillStyle=(q>.58?'#ffbbca':q>.21?'#fff3d3':'#e8b1ff');g.fillRect(x,y,r,r)
  }
  g.restore();
  if(close<1)for(let i=0;i<memories.length;i++){
    const a=angle+i*TAU/memories.length+PI*.5,d=sin(a)*.5+.5;
    const [x,y]=track(a,.54+arrival*.46+close*1.75,base*.024*sin(time*.62+i*1.7));
    const r=base*(.092+.097*d)*(.052+.948*arrival)*min(1,10/memories.length);
    hit.push({x,y,r,a:-.15+.17*sin(i*4+time*.26),d,i})
  }
  hit.sort((a,b)=>a.d-b.d);
  for(const m of hit)if(m.d<.48)card(m,close);
  lily(z);
  for(const m of hit)if(m.d>=.48)card(m,close);
}
function draw(stamp){
  const dt=min(.05,(stamp-last)/1000);last=stamp;
  if(!reduce.matches&&!document.querySelector('dialog[open]')){
    time+=dt;
    if(!drag&&!target&&time>1.3){angle+=dt*(.072+speed);speed*=Math.exp(-dt*3.2)}
    zoom+=Math.sign(target-zoom)*min(dt*1.05,abs(target-zoom));
    focus+=(chosen-focus)*(1-Math.exp(-dt*6.8))
  }else if(reduce.matches){zoom=target;focus=chosen}
  g.clearRect(0,0,W,H);
  for(const [a,b,c] of specks){
    const x=a*W,y=b*H;g.globalAlpha=c*.58*(.77+.23*sin(time*.73+x));
    g.fillStyle='#ffe3c5';g.fillRect(x,y,c*1.65,c*1.65);
    if(c>.983&&b>.17&&b<.79)star(x,y,2.5+3*a)
  }
  g.globalAlpha=1;space(smooth(zoom));
}
let raf=0;
function animate(t){
  if(destroyed)return;
  if(!last||t-last>29)draw(t);
  if(!reduce.matches)raf=requestAnimationFrame(animate)
}
const note=$('.petal-note'),hint=$('.orbit-help'), switcher=$('[data-orbit]');
function paint(){if(reduce.matches)draw(last)}
function select(i){
  chosen=i;const id=(i%6+6)%6;
  $('h2').textContent=names[id];$('.petal-note p').textContent=lines[id];paint();
}
function toggle(){
  target=1-target;speed=0;
  hint.hidden=!!target;note.hidden=!target;
  switcher.textContent=target?'Lihat fotomu lagi':'Dekati lilinya';
  select(chosen);
}
function choose(x,y){
  if(target){
    const d=Math.hypot(x-ox,y-oy);
    if(d<near*.19)return toggle();
    if(d>near*1.2)return;
    select(Math.round((Math.atan2(y-oy,x-ox)-PI/2)/gap+focus));return
  }
  const card=hit.slice().reverse().find(m=>abs(x-m.x)<max(22,m.r*.6)&&abs(y-m.y)<max(22,m.r*.62));
  if(card)open(card.i);
  else if(Math.hypot(x-ox,y-oy)<far*1.3)toggle()
}
const fingers=new Map();
function spread(){
  const [a,b]=[...fingers.values()];
  return Math.hypot(a.x-b.x,a.y-b.y)
}
let pinch;
can.onpointerdown=e=>{
  time=max(time,1.25);
  can.setPointerCapture(e.pointerId);fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(fingers.size===2){pinch=spread();drag=null;return}
  drag={x:e.clientX,y:e.clientY,angle,at:e.timeStamp};speed=0;
};
can.onpointermove=e=>{
  if(!fingers.has(e.pointerId))return;
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(fingers.size===2){
    if(pinch&&((spread()>pinch+30&&!target)||(spread()<pinch-30&&target))){toggle();pinch=0}
    return
  }
  if(!drag||!e.isPrimary||target)return;
  const a=drag.angle-(e.clientX-drag.x)*5/base;
  speed=max(-3,min(3,(a-angle)*1000/max(14,e.timeStamp-drag.at)));
  drag.at=e.timeStamp;angle=a;paint()
};
can.onpointerup=e=>{
  fingers.delete(e.pointerId);
  if(!drag||!e.isPrimary)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;
  const rect=can.getBoundingClientRect();
  if(Math.hypot(dx,dy)<10)choose(e.clientX-rect.left,e.clientY-rect.top);
  else if(target&&abs(dx)>24)select(chosen+Math.sign(dx));
};
can.onpointercancel=e=>{fingers.delete(e.pointerId);drag=null};
switcher.onclick=toggle;
$('.petal-note button').onclick=()=>select(chosen-1);
$('.petal-note button:last-child').onclick=()=>select(chosen+1);
can.onkeydown=e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    const step=e.key==='ArrowLeft'?-1:1;
    if(target)select(chosen+step);else{angle+=gap*step;paint()}
  }
};
document.fonts.ready.then(()=>{if(!destroyed)animate(0)});
return {destroy(){destroyed=true;cancelAnimationFrame(raf);sizeObserver.disconnect()}};
};
