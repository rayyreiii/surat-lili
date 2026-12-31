// Original rooftop illustration. The cats, apartment windows and skyline share
// one coordinate system so the touch targets follow the camera on any screen.
window.mountRooftop = function mountRooftop(panel, words, reduced) {
  'use strict';
  const $ = selector => panel.querySelector(selector);
  const stage=$('.roof-stage'), canvas=$('canvas');
  let g=canvas.getContext('2d');
  const prompt=$('.roof-prompt'), name=$('.roof-name'), targets=$('.roof-targets');
  const options=$('.options'), skip=$('.roof-skip');
  const {PI,sin,cos,min,max,abs,hypot}=Math, tau=PI*2;
  const clamp=x=>max(0,min(1,x)), ease=x=>clamp(x)**2*(3-2*clamp(x));
  const mix=(a,b,k)=>a+(b-a)*k;
  let seed=2027;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  let w,h,scale,dpr,backdrop,sky,cacheKey,grain,frameId,dead=false;
  let act='',started=0,now=0,previous=0,travel=0,launchFrom=0,hold=0;
  let pointer=null,autoHold=false,lastPoint,step=0;
  const lights=new Map(), traced=new Set(), bursts=[];
  const panes=[-117,-39,39,117];
  const camera={x:-66,y:.57,z:1.36};
  const wide={x:0,y:.38,z:.85}, near={x:0,y:.55,z:1.68}, high={x:0,y:.565,z:.84};
  const first={...camera};
  const pen=(color,width=1)=>{g.lineWidth=width;g.strokeStyle=color;g.stroke()};
  function paint(color){g.fillStyle=color;g.fill()}
  function path(d,color,edge,width=1){
    const p=new Path2D(d);
    if(color){g.fillStyle=color;g.fill(p)}
    if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke(p)}
  }
  function oval(x,y,rx,ry,color,angle=0){
    g.beginPath();g.ellipse(x,y,rx,ry,angle,0,tau);paint(color);
  }
  function box(x,y,a,b,color){g.fillStyle=color;g.fillRect(x,y,a,b)}
  function shade(y,b,...colors){
    const grad=g.createLinearGradient(0,y,0,b);
    colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));return grad;
  }
  function glow(x,y,r,color){
    const f=g.createRadialGradient(x,y,0,x,y,r);
    f.addColorStop(0,color);f.addColorStop(1,color.slice(0,7)+'00');
    box(x-r,y-r,r*2,r*2,f);
  }
  function star(x,y,r,c){
    g.save();g.translate(x,y);g.scale(r,r);
    path('M0 -1 Q.08 -.08 .77 0 Q.08 .08 0 1 Q-.08 .08 -.77 0 Q-.08 -.08 0 -1',c);
    g.restore();
  }
  function love(x,y,r,c){
    g.save();g.translate(x,y);g.scale(r,r);
    path('M0 .8 C-2 -.55 -.48 -1.35 0 -.58 C.48 -1.35 2 -.55 0 .8',c);
    g.restore();
  }
  function texture(){
    const tile=document.createElement('canvas');tile.width=tile.height=170;
    const ctx=tile.getContext('2d'), data=ctx.createImageData(170,170);
    for(let i=0;i<data.data.length;i+=4){
      data.data[i]=data.data[i+1]=data.data[i+2]=rand()<.5?255:0;
      data.data[i+3]=rand()*14;
    }
    ctx.putImageData(data,0,0);return g.createPattern(tile,'repeat');
  }
  function sceneLayer(draw){
    const layer=document.createElement('canvas');
    layer.width=canvas.width;layer.height=canvas.height;
    const original=g;g=layer.getContext('2d');
    g.scale(dpr,dpr);g.lineJoin=g.lineCap='round';
    draw();g=original;return layer;
  }
  function skyline(){
    seed=763;
    box(0,0,w,h,shade(0,h*.8,'#080e2d','#182957','#404e83','#ae819e','#e6a69c'));
    glow(w*.68,h*.52,w*.48,'#fd9fbb25');
    for(let i=0;i<w*h/950;i++){
      let x=rand()*w,y=rand()*h*.7;
      oval(x,y,.32+rand()*.59,.32+rand()*.55,'#f8ebf9'+(rand()>.4?'84':'40'));
    }
    for(let i=0;i<42;i++){
      const x=rand()*w,y=(.14+rand()*.5)*h;
      oval(x,y,(.038+.089*rand())*w,rand()*6,'#f7def70a',-.05);
    }
    for(let j=0;j<3;j++){
      for(let x=-12;x<w;){
        const a=(33+rand()*77)*scale, y=h*(.54+.07*j+rand()*.16);
        const tint=['#65537c','#424572','#252e57'][j];
        box(x,y,a,h,tint);
        box(x+a*.14,y-17*scale,a*.7,19*scale,tint);
        box(x+a*.23,y-30*scale,6*scale,20*scale,tint);
        for(let i=0;i<3;i++)for(let k=0;k<6;k++)if(rand()>.41){
          box(x+a*(.16+i*.28),y+scale*(12+k*26),a*.09,scale*12,rand()>.37?'#fbb97b82':'#251b4644');
        }
        x+=a-1;
      }
    }
  }
  // Slate roofs, snow-capped brick chimneys and cast iron balconies.
  function chimney(x,y,a,b){
    g.save();g.translate(x,y);
    box(-a/2,0,a,b,'#171d38');box(-a/2,0,a*.23,b,'#2e355a');
    for(let j=10;j<b-6;j+=8){
      box(-a/2,j,a,1,'#0c143250');
      box(-a/2+rand()*a*.55,j-6,a*.35,5,rand()<.5?'#63548322':'#05102435');
    }
    box(-a/2-2,-5,a+4,8,'#101934');
    box(-a/2-4,-9,a+8,6,'#293458');box(-a/2-4,-10,a+8,1.5,'#8797bd');
    g.restore();
  }
  function windowPane(x,y,a,b,on,rail=true){
    g.save();g.translate(x,y);
    if(on)glow(0,0,a*1.65,'#ff963b55');
    const r=a/2,top=-b/2;
    g.beginPath();g.moveTo(-r,b/2);g.lineTo(-r,top+r);g.arc(0,top+r,r,PI,tau);g.lineTo(r,b/2);g.closePath();
    pen('#41486b',8);pen('#101731',5);
    paint(on?shade(top,b/2,'#ffa454','#ffe1a0','#ffae57'):'#101735');
    box(-1.1,top,2.2,b,'#362439');box(-r,top+r+1,a,2,'#38243a');
    for(let i=-1;i<2;i+=2){
      box(i*(r+4)-1,top+r,2,b-r,'#444568');
      box(i*(r-3)-1.4,top+r,3,b-r,'#621b3844');
    }
    box(-r-6,b/2,a+12,4,'#0d1531');
    box(-r-6,b/2,a+12,1.1,'#797b9b');
    if(rail){
      box(-r-8,b/2-12,a+16,2,'#101633');
      for(let p=-r-6;p<=r+6;p+=5)box(p,b/2-12,1.4,12,'#101632');
    }
    g.restore();
  }
  function block(x,y,a,rows,main=false){
    g.save();g.translate(x,y);
    const columns=Math.round(a/78),pitch=a/columns;
    box(0,0,a,rows*99,shade(0,310,'#303962','#222a4e','#161f3e'));
    box(a-9,0,9,rows*99,'#0a12264f');
    for(let j=0;j<rows;j++){
      box(0,95*j-2,a,3,'#131a32');box(0,95*j-4,a,1,'#414772');
      for(let i=0;i<columns;i++){
        const cx=(i+.5)*pitch;
        const special=main&&!j;
        windowPane(cx,95*j+45, special?32:26,special?55:48,special?lights.has(i):rand()>.46);
      }
    }
    path('M0 0 L17 -69 H'+(a-15)+' L'+a+' 0Z',shade(-69,0,'#293357','#161e3d'),'#111830',2);
    for(let j=1;j<8;j++)box(18-j*2,-71+j*9,a-36+4*j,1,'#7c84ae26');
    for(let i=0;i<columns;i++){
      let cx=(i+.5)*pitch;
      box(cx-15,-44,30,44,'#222b4a');
      path('M'+(cx-20)+' -40l20 -18 20 18Z','#151a37','#6376a1',1.2);
      windowPane(cx,-23,15,24,rand()>.57,false);
    }
    if(!main){
      chimney(a*.22,-93,14,29);
      if(columns>1)chimney(a*.22+18,-101,13,34);
    }
    box(14,-73,a-28,4,'#101630');box(13,-74,a-26,1.6,'#8c92ad');
    box(-3,-2,a+6,7,'#101934');box(-4,-3,a+8,1.7,'#6d7996');
    g.restore();
  }
  function buildings(){
    seed=923;
    for(let i=0;i<2;i++){
      seed=903+i*63;
      let x=i?150:-150;
      while(abs(x)<w/(2*scale*camera.z)+380){
        const a=78*(2+Math.floor(rand()*3));
        block(i?x:x-a,45+rand()*161,a,10);
        x+=i?a-4:4-a;
      }
    }
    seed=67;
    block(-156,110,312,12,true);
    // A projecting gable carries the left chimney down to the eaves.
    path('M-205 114 L-179 46 H-123 L-128 114Z',shade(42,114,'#30375c','#1e2648'),'#5a7197',1.8);
    box(-204,114,64,920,'#202947');
    box(-204,114,75,4,'#11182d');
    for(let j=0;j<10;j++){
      windowPane(-172,155+j*95,21,42,j%3===2);
      box(-204,199+j*95,64,3,'#121932');
    }
    chimney(-151,8,56,104);
    windowPane(-151,76,17,22,true,false);
    chimney(132,18,19,37);
    chimney(0,8,82,104);
    for(const [x,a] of [[-151,66],[0,94]]){
      box(x-a/2,-2,a,4,'#a4aacf');
      for(let j=0;j<a*1.1;j++)oval(x+(rand()-.5)*(a-5),rand()*2-2,rand()*3,.6+rand(),j%3?'#c9cae1':'#e4d9e6');
      box(x-a/2,3,a,2,'#5c678c');
    }
  }
  // Both cats face inwards. Their tails meet at the point of a smaller heart.
  function cat(ginger,x,y,t,together,join,jump){
    const outline=ginger?'#7e3f40':'#101226', coat=ginger?'#ec8948':'#23253e';
    const sun=ginger?'#ffbb69':'#55577c', chest=ginger?'#ffe3b7':'#bbb4ca';
    const stripe=ginger?'#bf5038':'#13172e', edge=ginger?'#ffd288':'#9ba1c9';
    const side=ginger?-1:1;
    g.save();g.translate(x,y);g.scale(side,1);
    if(jump){
      g.rotate(.3*(travel-.5));
      const paws=sin(PI*travel);
      path('M-10 -16 Q-23 -19 -27 -31 Q-33 -48 -45 -41',null,outline,9);
      path('M-10 -16 Q-23 -19 -27 -31 Q-33 -48 -45 -41',null,coat,6);
      g.save();g.translate(-8,-15);g.rotate(.53*paws);
      path('M0 0 Q-13 3 -16 12 Q-14 18 -8 11 L4 6',coat,outline,1.5);g.restore();
      path('M1 -15 Q14 4 24 -4 Q26 -7 22 -9 L12 -20',coat,outline,1.8);
      path('M10 -10 Q25 -6 36 -12 Q40 -15 36 -18 L11 -18',coat,outline,1.8);
      oval(35,-14,3.6,2.6,chest);
      path('M-10 -18 Q-15 -2 -8 -2 L-3 -13',coat,outline,1.2);
      oval(0,-18,22,11,coat);g.translate(15,17);g.scale(.86,.86);
    }else{
      const sway=sin(t*2+(ginger?1:0));
      const tx=(start,end)=>mix(start,end,join);
      const tail='M-9 -9 C-24 -6 -22 '+tx(10,7)+' '+tx(-39,0)+' '+tx(5,13)+
        ' Q'+tx(-50,11)+' '+tx(3,3)+' '+tx(-51,20)+' '+tx(-7+5*sway,16);
      path(tail,null,outline,9);path(tail,null,coat,6.7);path(tail,null,sun,1.2);
      if(join){
        const curl='M20 16 C7 -3 -6 17 7 27 L20 39';
        g.save();g.globalAlpha=join;
        path(curl,null,outline,9);path(curl,null,ginger?'#fcad60':'#575e8d',6.8);
        path(curl,null,ginger?'#ffe690':'#b9c9ff',1.4);g.restore();
      }
      path('M-15 -3 Q-22 -5 -17 -23 L-13 -38 Q-9 -52 6 -48 Q15 -45 16 -27 L19 -31 Q17 -16 14 -9 Q17 -1 10 -1Z',shade(-45,0,sun,coat,stripe),outline,1.3);
      path('M-5 -42 L15 -41 Q17 -17 6 -9 Q-4 -16 -5 -42',chest);
      path('M-16 -30 Q-7 -27 -10 -19 L-18 -23 M-17 -18 Q-5 -16 -10 -12 L-18 -12',stripe);
      for(const dx of [-14,1,11]){
        oval(dx,-4,5.9,3.8,outline);oval(dx,-5,5,3.4,dx<0?coat:chest);
        path('M'+dx+' -4v2',null,outline,.65);
      }
      path('M-12 -43 Q1 -36 15 -41 L15 -36 Q1 -31 -13 -38Z',ginger?'#ca4062':'#b63966');
      love(6,-35,3.2,'#ffda81');
    }
    g.translate(2+together*2,-57+sin(t*1.85+(ginger?0:2))*.7);
    g.rotate(.06*sin(t*1.4)+.17*together);
    g.scale(1-together*.06,1);
    path('M-20 -5 Q-23 -24 -19 -27 L-7 -18 Q0 -20 8 -17 L19 -25 Q21 -25 20 -5 L23 2 L20 2 L23 7 L18 7 Q14 19 0 18 Q-14 18 -19 9 L-23 8 L-20 4 L-24 3 Z',shade(-25,17,sun,coat,coat),outline,1.6);
    path('M-19 -7 Q-21 -25 -19 -26 L-7 -17 Q0 -19 8 -16 L19 -24 L20 -7',null,edge,1.15);
    path('M-17 -11 L-17 -21 L-10 -15 Z M12 -14 L17 -20 L17 -9Z','#ea8e91');
    path('M-8 -15 L-5 -8 L-3 -17 L0 -9 L3 -17 L5 -10 L8 -15 Q0 -18 -8 -15 M-19 -2 L-14 0 L-20 2 M-19 4 L-14 6 L-18 7 M19 -2 L14 0 L20 2 M19 4 L14 6 L18 7',stripe);
    if(!ginger)path('M-3 5 L1 -4 L5 5 L9 9 L6 14 L-5 14 L-9 10Z','#e8dbd0');
    oval(-3,9,6.3,4.7,chest);oval(5,9,6.3,4.7,chest);
    for(const a of [-1,1]){
      const ex=a*9+1;
      if(together>.5||sin(t*2.1+(ginger?1:0))>.988){
        path('M'+(ex-3.4)+' 2 q3 -4 6.8 0',null,ginger?'#512737':'#fff0c7',1.5);
      }else{
        oval(ex,1,4,5.1,'#140f27');oval(ex+.45,1.6,3.2,4,ginger?'#743e2a':'#e0ae55');
        oval(ex+1,.6,2.15,3.7,'#171325');oval(ex,0,1.4,1.45,'#fff7e9');
      }
      oval(a*13,6,3.6,1.8,'#ff7d94a1');
      for(let i=0;i<3;i++)path('M'+a*11+' '+(8+i*1.7)+' l'+a*(14-i*1.6)+' '+(i*3-2),null,'#ffe7cfaf',.65);
    }
    path('M-1 6 Q1 5 3 6 L1 8Z','#a54759');
    path('M-3 9 Q-2 11 1 8 Q3 11 5 9',null,'#6a3841',.8);
    if(ginger){
      path('M-15 -14 Q-30 -25 -25 -10 Q-23 -7 -15 -12 Q-5 -3 -6 -15 Q-6 -22 -15 -14Z','#ff97b1','#9d415e',.85);
      oval(-15,-13,2.9,3,'#fff1bf');
    }
    g.restore();
  }
  function garland(amount){
    for(const a of [-1,1]){
      g.save();g.scale(a,1);
      path('M43 0 C32 30 48 45 34 78 S39 142 28 192',null,'#577977',2);
      for(let i=0;i<10;i++){
        const size=clamp((amount-i*.07)*4);if(!size)continue;
        g.save();g.translate(39+4*sin(i*2),7+12*i);g.scale(size,size);
        oval(i%2?4:-4,1,6,2.2,'#72a391',i%2?-.6:.6);
        if(i%2===0){
          for(let j=0;j<6;j++){
            g.rotate(PI/3);
            path('M0 0 Q-4 -3 0 -8 Q4 -3 0 0',j%2?'#ff9eba':'#ffe1da');
          }
          oval(0,0,1.8,1.8,'#fff19e');
        }
        g.restore();
      }
      g.restore();
    }
  }
  function lantern(x,y,r,t){
    g.save();g.translate(x,y);g.scale(r,r);g.rotate(.065*sin(t*1.6+x));
    glow(0,1,43,'#ff8e345f');
    path('M-10 -13 Q-16 -5 -8 11 Q0 15 8 11 Q16 -5 10 -13 Q0 -17 -10 -13',
      shade(-14,13,'#ec7044','#ffb243','#ffe886'),'#ffe6a9',.8);
    for(let i=-9;i<11;i+=4)path('M-10 '+i+'q10 4 20 0',null,'#b1462f63',.6);
    oval(0,11,7.8,2.1,'#a33f33');oval(0,9,2.1,5,'#fff5b2');glow(0,7,11,'#fff194ce');
    g.restore();
  }
  function fire(x,y,small=false){
    if(reduced)return;
    bursts.push({x:x/w,y:y/h,t:now,c:['#ffcc81','#ffadce','#a6dafa'][bursts.length%3],small});
  }
  function sparkle(t){
    for(let i=bursts.length-1;i>=0;i--){
      const b=bursts[i],u=(now-b.t)/(b.small?700:2100);
      if(u>1){bursts.splice(i,1);continue}
      const x=b.x*w,y=b.y*h,amount=b.small?14:44;
      g.save();g.globalAlpha=(1-u)**1.6;
      for(let j=0;j<amount;j++){
        const angle=tau*j/amount+.2, len=(b.small?38:95)*scale*(1-(1-u)**3)*(.77+.18*sin(j*9.21));
        const dx=cos(angle)*len,dy=sin(angle)*len;
        g.beginPath();g.moveTo(x+dx*.68,y+dy*.68);g.quadraticCurveTo(x+dx*.94,y+dy*.94,x+dx,y+dy+u*u*20);pen(b.c+'a2',1);
        oval(x+dx,y+dy+u*u*20,1.2,1.2,b.c);
      }
      g.restore();
    }
    seed=971;
    for(let i=0;i<min(200,w*.32);i++){
      const speed=rand(),x=(rand()*w+t*6+sin(t*.55+i)*6)%w,y=(rand()*h+t*(4+speed*24))%h;
      g.globalAlpha=.22+speed*.5;
      if(i%14===0)star(x,y,2.3+sin(i+t*3),'#fff9f2');
      else oval(x,y,.4+speed,.4+speed,'#fff5ff');
    }
    g.globalAlpha=1;
  }
  // Eight curved sections can be traced in either direction, starting anywhere.
  const arcs=[
    [0,-.53,.17,-1,.61,-1.16,.9,-.83],
    [.9,-.83,1.05,-.67,1.12,-.38,1,-.11],
    [1,-.11,.93,.1,.7,.36,.54,.51],
    [.54,.51,.31,.74,.11,.89,0,1],
    [0,1,-.11,.89,-.31,.74,-.54,.51],
    [-.54,.51,-.7,.36,-.93,.1,-1,-.11],
    [-1,-.11,-1.12,-.38,-1.05,-.67,-.9,-.83],
    [-.9,-.83,-.61,-1.16,-.17,-1,0,-.53]
  ];
  const focusHeart=()=>act==='ask'?1:act==='wishDone'?ease((now-started)/1250):0;
  const heartRadius=()=>min(.237*w,mix(.146,.121,focusHeart())*h,145);
  const heartY=()=>h*mix(.262,.206,focusHeart());
  function placeName(){
    name.style.top=heartY()+'px';
    name.style.fontSize=min(heartRadius()*.58,heartRadius()*2.7/max(1,name.textContent.length))+'px';
  }
  const anchor=i=>[w/2+arcs[i][0]*heartRadius(),heartY()+arcs[i][1]*heartRadius()];
  function heart(t,alpha){
    const r=heartRadius(),gold=traced.size===8;
    g.save();g.translate(w/2,heartY());g.globalAlpha=alpha;
    for(let i=0;i<8;i++){
      const [x,y,a,b,c,d,u,v]=arcs[i].map(k=>k*r);
      const lit=gold||(traced.has(i)&&traced.has((i+1)%8));
      g.beginPath();g.moveTo(x,y);g.bezierCurveTo(a,b,c,d,u,v);
      if(lit){
        pen('#ff8c343a',9);pen('#ffac467e',4.5);pen('#ffe8a2',2);
        for(let j=0;j<36;j++){
          const m=j/36,n=1-m,blend=(e,f,k,l)=>e*n*n*n+3*f*n*n*m+3*k*n*m*m+l*m*m*m;
          const drift=sin(j*161+i*113+t*3);
          oval(blend(x,a,c,u)+drift*2,blend(y,b,d,v)+sin(j*13+t*2)*2,1,.65,'#ffe4ad');
        }
      }else{
        g.setLineDash([2,3]);pen('#ffedc7ba',1.35);g.setLineDash([]);
      }
    }
    arcs.forEach(([x,y],i)=>{
      const lit=traced.has(i);
      glow(x*r,y*r,lit?20:15,lit?'#ffbc5088':'#fff5b96b');
      star(x*r,y*r,6+sin(t*3+i),lit?'#ffda7f':'#fff8d4');
      if(!lit&&act==='trace'){
        g.beginPath();g.arc(x*r,y*r,10+sin(t*2+i),0,tau);pen('#fff0c464',1);
      }
    });
    g.restore();
  }
  function updateCamera(a,b,k){
    for(const key of ['x','y','z'])camera[key]=mix(a[key],b[key],ease(k));
  }
  const world=(x,y)=>[w*.5+(x-camera.x)*camera.z*scale,h*camera.y+y*camera.z*scale];
  function target(index,x,y,size,height=size){
    const el=targets.children[index];if(!el)return;
    el.style.cssText='left:'+x+'px;top:'+y+'px;width:'+size+'px;height:'+height+'px';
  }
  function text(line,at,detail=''){
    prompt.textContent=line;
    prompt.style.top=at*100+'%';
    if(detail){
      const small=document.createElement('small');small.textContent=detail;prompt.append(small);
    }
  }
  function set(next){
    act=next;stage.dataset.act=act;started=now;step=0;
    prompt.textContent='';targets.replaceChildren();
    options.hidden=act!=='ask';
    name.hidden=act!=='ask'&&act!=='wishDone';
    skip.innerHTML=act==='ask'?'Ulangi ↺':'Ke pertanyaan →';
    function add(label,n=1){
      for(let i=0;i<n;i++){
        const btn=document.createElement('button');btn.type='button';btn.dataset.index=i;
        btn.setAttribute('aria-label',n>1?label+' '+(i+1):label);
        targets.append(btn);
      }
    }
    switch(act){
      case 'jump':
        traced.clear();lights.clear();travel=0;hold=0;autoHold=false;cacheKey=null;
        updateCamera(first,first,0);text(words.cross,.304);add('Dekatkan kedua kucing');break;
      case 'landing':launchFrom=travel;break;
      case 'windows':text(words.windows,.775,'0 / 4');add('Nyalakan jendela',4);break;
      case 'lift':text(words.lift,.775);add('Terbangkan lampion');break;
      case 'wish':text(words.wish,.775);break;
      case 'trace':text(words.trace,.771);add('Sentuh bintang',8);break;
      case 'wishDone':
        text(words.line,.79);fire(w*.16,h*.28);fire(w*.84,h*.27);
        break;
      case 'ask':
        travel=1;for(let i=0;i<4;i++)lights.set(i,now);
        updateCamera(near,near,0);
        traced.clear();for(let i=0;i<8;i++)traced.add(i);
        break;
    }
    if(!name.hidden)placeName();
    // Keep keyboard access on the current interaction when its last button disappears.
    if(stage.matches(':focus-within')||document.activeElement===document.body){
      (targets.firstElementChild||(options.hidden?null:options.firstElementChild))?.focus({preventScroll:true});
    }
  }
  function lightWindow(i){
    if(lights.has(i))return;
    lights.set(i,now);cacheKey=null;
    const node=targets.children[i];node.setAttribute('aria-pressed','true');
    fire(...world(panes[i],155),true);
    text(words.windows,.775,lights.size+' / 4');
    if(lights.size===4)set('lift');
  }
  function touchStar(i){
    if(traced.has(i))return;
    traced.add(i);targets.children[i].setAttribute('aria-pressed','true');
    const [x,y]=anchor(i);fire(x,y,true);
    text(words.trace,.771,traced.size+' / 8');
    if(traced.size===8)set('wishDone');
  }
  function trace(x,y){
    const [ax,ay]=lastPoint||[x,y];lastPoint=[x,y];
    const dx=x-ax,dy=y-ay;
    for(let i=0;i<8&&act==='trace';i++){
      const [sx,sy]=anchor(i);
      const t=clamp(((sx-ax)*dx+(sy-ay)*dy)/(dx*dx+dy*dy||1));
      if(hypot(ax+dx*t-sx,ay+dy*t-sy)<max(22,heartRadius()*.25))touchStar(i);
    }
  }
  const local=e=>{const r=stage.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
  function down(e){
    if(e.button!==0||pointer||e.target.closest('.roof-controls,.roof-question')||!['jump','lift','trace'].includes(act))return;
    const [x,y]=local(e),[cx,cy]=world(-151,-41);
    if(act==='jump'&&hypot(x-cx,y-cy)>max(54,65*scale*camera.z))return;
    e.preventDefault();stage.setPointerCapture(e.pointerId);
    pointer={id:e.pointerId,x,y,act};lastPoint=null;
    if(act==='trace')trace(x,y);
  }
  function move(e){
    if(!pointer||e.pointerId!==pointer.id||pointer.act!==act)return;
    const [x,y]=local(e);
    if(act==='jump'){
      travel=clamp((x-pointer.x)/(131*scale*camera.z));
      if(travel>.06&&!step){step=1;text(words.closer,.304)}
      if(travel>=.94)set('landing');
    }else if(act==='trace')trace(x,y);
  }
  function up(e){
    if(!pointer||pointer.id!==e.pointerId)return;
    const was=pointer;pointer=null;lastPoint=null;
    if(act!==was.act)return;
    const [x,y]=local(e),click=hypot(x-was.x,y-was.y)<8;
    if(act==='jump'){
      if(e.type==='pointerup'&&(travel>=.45||click))set('landing');
      else{travel=0;step=0;text(words.cross,.304)}
    }else if(act==='lift'){
      if(e.type==='pointerup'&&click&&hold<.25)autoHold=true;
      else if(!autoHold)hold=0;
    }
  }
  function action(e){
    const btn=e.target.closest('button');if(!btn)return;
    const i=Number(btn.dataset.index);
    if(act==='windows')lightWindow(i);
    else if(act==='trace')touchStar(i);
    else if(act==='jump')set('landing');
    else if(act==='lift')autoHold=true;
  }
  const listeners={pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,lostpointercapture:up};
  for(const key in listeners)stage.addEventListener(key,listeners[key]);
  targets.addEventListener('click',action);
  skip.onclick=()=>{pointer=null;set(act==='ask'?'jump':'ask')};
  function resize(){
    w=stage.clientWidth;h=stage.clientHeight;
    scale=min(w/400,h/535);dpr=min(2,window.devicePixelRatio||1,2400/max(w,h));
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    g.setTransform(dpr,0,0,dpr,0,0);g.lineJoin=g.lineCap='round';
    near.z=min(1.75,h*.19/(83*scale));
    if(act==='ask')updateCamera(near,near,1);
    grain=texture();sky=sceneLayer(skyline);cacheKey=null;
    if(!name.hidden)placeName();
  }
  function tick(time){
    if(dead)return;
    frameId=requestAnimationFrame(tick);
    if(document.hidden||document.querySelector('#contents[open]')){
      previous=time;return;
    }
    if(reduced&&cacheKey&&['jump','ask','windows','trace'].includes(act)&&!pointer&&lastRender===act+travel+lights.size+traced.size){
      previous=time;return;
    }
    if(time-previous<1000/48)return;
    const delta=min(time-previous,66);previous=time;now+=delta;
    const t=reduced?0:now/1000;
    let elapsed=now-started;
    if(act==='landing'){
      travel=mix(launchFrom,1,ease(elapsed/(reduced?1:440)));
      if(travel>=1){travel=1;fire(...world(0,-80),true);set('cuddle')}
    }else if(act==='cuddle'){
      if(elapsed<1080)updateCamera(first,near,elapsed/900);
      else updateCamera(near,wide,(elapsed-1080)/1240);
      if(elapsed>2320||reduced){updateCamera(near,wide,1);set('windows')}
    }else if(act==='lift'){
      if(autoHold||pointer?.act==='lift')hold=clamp(hold+delta/(reduced?160:980));
      if(hold>=1)set('wish');
    }else if(act==='wish'){
      updateCamera(wide,high,elapsed/1600);
      if(elapsed>2650||reduced){updateCamera(wide,high,1);set('trace')}
    }else if(act==='wishDone'){
      updateCamera(high,near,(elapsed-260)/1300);
      if(elapsed>3170||reduced)set('ask');
    }
    elapsed=now-started;
    g.drawImage(sky,0,0,w,h);
    const moonFade=act==='wish'?1-ease(elapsed/1100):['trace','ask','wishDone'].includes(act)?0:1;
    if(moonFade){
      g.save();g.globalAlpha=moonFade;g.translate(w*.49,h*.146);
      const r=min(24*scale,34);glow(0,0,r*3.8,'#f9dba53b');g.scale(r,r);g.rotate(-.22);
      path('M.16 -1 A1 1 0 1 0 .99 .24 A.82 .82 0 0 1 .16 -1','#fff4cd');
      star(.81,-.7,.21,'#ffe8a7');g.restore();
    }
    const [ox,oy]=world(0,0),z=camera.z*scale;
    const key=[ox,oy,z].join(',');
    const city=()=>{g.save();g.translate(ox,oy);g.scale(z,z);buildings();g.restore()};
    if(act==='cuddle'||act==='wish'||act==='wishDone')city();
    else{
      if(key!==cacheKey){backdrop=sceneLayer(city);cacheKey=key}
      g.drawImage(backdrop,0,0,w,h);
    }
    g.save();g.translate(ox,oy);g.scale(z,z);
    if(act==='jump'){
      g.setLineDash([1,5]);path('M-117 -5 Q-91 -58 -61 -5',null,'#fff3cfa6',1.45);g.setLineDash([]);
      const dx=-92+sin(t*2)*5;
      path('M'+(dx-4)+' -35l6 4 -6 4',null,'#ffe5b1',2);
      target(0,...world(-151,-43),70*z,100*z);
    }
    const close=act==='ask'||act==='wishDone', together=act==='cuddle'?ease(elapsed/500):travel===1?1:0;
    const tails=act==='ask'?1:act==='wishDone'?ease((elapsed-360)/850):0;
    if(tails)garland(tails);
    const leap=travel>0&&travel<1;
    cat(false,mix(-151,-20,travel),-46*sin(PI*travel),t,together,tails,leap);
    cat(true,20,0,t,together,tails,false);
    if(act==='cuddle'){
      const pulse=1+.1*sin(t*4);
      glow(0,-99,23,'#ff719470');love(0,-99,6.3*pulse,'#ff8eaa');
    }
    g.restore();
    if(act==='windows'||act==='lift'||act==='wish'){
      panes.forEach((v,i)=>{
        const [x,y]=world(v,155);
        if(act==='windows'){
          target(i,x,y,59*z,76*z);
          if(!lights.has(i)){
            glow(x,y,24,'#ffc87d63');star(x,y,8+2*sin(t*3+i),'#fff4c7');
          }
        }
        if(lights.has(i)){
          const rise=reduced?1:ease((now-lights.get(i))/580);
          const lift=act==='wish'?ease((elapsed-i*110)/1770):0;
          const size=scale*rise*(1-ease((elapsed-1770)/530)*Number(act==='wish'));
          const startY=y-(80+7*(i%2))*z*rise-hold*26;
          const lx=mix(x,w*.5+v*scale*.56,lift);
          const ly=mix(startY,h*.12,lift);
          if(size>.01)lantern(lx,ly+sin(t*2+i)*3,size,t);
          if(act==='wish'&&elapsed>1730+i*115&&step===i){fire(lx,ly,true);step++}
        }
      });
      if(act==='lift'){
        target(0,w*.5,h*.775,min(w*.94,435),66);
        if(hold){
          const a=min(w*.26,100);box(w/2-a,h*.835,2*a,2,'#fff4d94d');
          box(w/2-a,h*.835,2*a*hold,2,'#ffe1a9');
        }
      }
    }
    if(close){
      if(act==='wishDone')placeName();
      for(let i=0;i<4;i++){
        const u=((t*.064+i*.225)%1);
        lantern(w/2+(i%2?1:-1)*min(w*.384,h*.396),h*(.75-u*.71),scale*.78*sin(PI*u),t);
      }
    }
    if(act==='trace'||close){
      if(act==='trace')for(let i=0;i<8;i++)target(i,...anchor(i),max(44,heartRadius()*.39));
      heart(t,1);
    }
    if(!reduced&&now>nextFire){
      nextFire=now+1750+sin(t*5)*360;fire(w*(cos(t*1.6)>0?.83:.16),h*(.23+.12*sin(t*3)));
    }
    sparkle(t);box(0,0,w,h,grain);
    lastRender=act+travel+lights.size+traced.size;
  }
  let nextFire=1100,lastRender='';
  set('jump');resize();
  const observer=new ResizeObserver(resize);observer.observe(stage);
  frameId=requestAnimationFrame(tick);
  return {destroy(){
    dead=true;cancelAnimationFrame(frameId);observer.disconnect();
    for(const key in listeners)stage.removeEventListener(key,listeners[key]);
    targets.removeEventListener('click',action);skip.onclick=null;
    sky=backdrop=null;
  }};
};
