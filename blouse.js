// Liora Blouse, a real 3D garment. Every measurement comes from the reference photo:
// 1 unit = 500 photo pixels, y = 0 is where the shirred waist begins.
window.blouse3D=(()=>{
'use strict';
const PI=Math.PI,TAU=PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const ease=(v,a,b)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
const add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],sub=(a,b)=>add(a,b,-1);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l];};
const HEM=-1.48,CROWN=1.04;
// height, half width, half depth
const body=[[-1.48,.97,.68],[-1.26,.89,.6],[-.95,.79,.51],[-.62,.675,.405],[-.3,.655,.385],[0,.685,.415],[.22,.77,.52],[.46,.8,.545],[.68,.775,.485],[.84,.725,.425],[1.04,.69,.39]];
function size(y){let i=1;while(i<body.length-1&&body[i][0]<y)i++;const a=body[i-1],b=body[i],p=body[Math.max(0,i-2)],n=body[Math.min(body.length-1,i+1)],t=clamp((y-a[0])/(b[0]-a[0]));
  return [1,2].map(k=>{const m1=(b[k]-p[k])/(b[0]-p[0])*(b[0]-a[0]),m2=(n[k]-a[k])/(n[0]-a[0])*(b[0]-a[0]),q=t*t,c=q*t;return (2*c-3*q+1)*a[k]+(c-2*q+t)*m1+(3*q-2*c)*b[k]+(c-q)*m2;});}
const rim=t=>{const a=Math.abs(t);return a<.92?.8+.13*ease(a,.3,.92):a<1.12?.93:a<1.42?mix(.93,.5,ease(a,1.12,1.42)):a<1.8?.5:a<2.26?mix(.5,1,ease(a,1.8,2.26)):1-.05*ease(a,2.3,3.1);};
const folds=(t,f)=>Math.sin(f*t+1.7*Math.sin(t*3)+.8*Math.sin(t*7+1));
function torso(t,y){
  const [a,b]=size(y),flare=ease(-y,.6,1.48),hem=ease(-y,1.24,1.48),bust=ease(y,.02,.3)*(1-ease(y,.62,.84));
  const r=1+flare*(.05*Math.sin(9*t+.6)+.03*Math.sin(15*t+2)+.012*folds(t,31))+hem*.03*folds(t,44)+.012*bust*folds(t,17)+.006*ease(y,.55,.8)*folds(t,40);
  return [a*r*Math.sin(t),y+hem*.018*Math.sin(9*t+1.6),b*r*Math.cos(t)];
}
const corner=(s,back)=>torso(s*(back?2.26:.92),back?1:.93);
function strap(s,q){const f=q*PI,k=Math.sin(f),c=corner(s,q>.5);return [mix(c[0],s*.665,k),mix(c[1],1.33,Math.pow(k,.85)),c[2]*Math.abs(Math.cos(f))];}

/* textures: red is relief, green is shade, alpha is cut-out lace */
const sheet=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')];};
const tone=(h,s)=>`rgb(${h*255|0},${s*255|0},0)`;
function crochet(g,x,y,w,h,cell,hole){
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
  const n=Math.max(1,Math.round(w/cell)),cw=w/n,ch=cw*1.12,put=(X,Y,a,b,r)=>{g.beginPath();g.ellipse(X,Y,a,b,r,0,TAU);g.fill();};
  for(let j=-1;j<h/ch+1;j++)for(let i=-1;i<=n;i++){
    const X=x+(i+(j%2?1:.5))*cw,Y=y+(j+.5)*ch;hole();
    for(let k=0;k<6;k++){const a=k/6*TAU+PI/6;put(X+Math.cos(a)*cw*.24,Y+Math.sin(a)*cw*.24,cw*.115,cw*.066,a);}
    for(let k=0;k<4;k++){const a=k/4*TAU+PI/4;put(X+Math.cos(a)*cw*.5,Y+Math.sin(a)*cw*.52,cw*.055,cw*.055,0);}
    g.globalCompositeOperation='source-over';g.fillStyle=tone(.86,1);put(X,Y,cw*.09,cw*.09,0);
  }
  g.restore();
}
function relief(w,h,fn){const [c,g]=sheet(w,h),o=g.createImageData(w,h);for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){const v=fn((x+.5)/w,1-(y+.5)/h);o.data[i]=v[0]*255;o.data[i+1]=v[1]*255;o.data[i+3]=255;}g.putImageData(o,0,0);return [c,g];}
function torsoArt(W,H){
  const seam=(y,at,w)=>Math.exp(-Math.pow((y-at)/w,2));
  const [c,g]=relief(W,H,(u,v)=>{
    const t=(u-.5)*TAU,a=Math.abs(t),y=mix(HEM,CROWN,v);let z=.5,s=1;
    if(y>0){const k=Math.max(ease(y,.42,.8),.8*(1-ease(y,0,.24)));z+=k*(.2*folds(t,52)+.1*folds(t,97))+.05*folds(t,13);}
    else if(y>-.6){
      if(a<.98||a>2.06){const p=Math.sin(t*158+.5*Math.sin(t*31)+.35*Math.sin(y*40)),row=Math.pow(Math.abs(Math.cos((y+.6)/.6*PI*11)),14);z+=.3*p-.14*row;s-=.1*(1-p)*.5+.07*row;}
      else z+=.05*folds(t,20);
    }else if(y>-1.26){const k=Math.exp((y+.6)/.2);z+=k*(.26*folds(t,76)+.1*folds(t,150))+.06*folds(t,22);}
    else{const k=Math.exp(-(-1.26-y)/.09);z+=k*.28*folds(t,120)+.08*folds(t,44);}
    const line=seam(y,0,.008)+seam(y,-.6,.008)+seam(y,-1.26,.009)+seam(y,-1.45,.004)*.6;z-=line*.3;s-=line*.22;
    return [clamp(z),clamp(s*(.86+(z-.5)*.62))];
  });
  const X=t=>(t/TAU+.5)*W,Y=y=>(1-(y-HEM)/(CROWN-HEM))*H,hole=()=>{g.fillStyle=tone(.12,.5);};
  const band=(x0,y0,x1,y1,cell)=>{g.fillStyle=tone(.72,.97);g.fillRect(x0,y0,x1-x0,y1-y0);crochet(g,x0,y0,x1-x0,y1-y0,cell,hole);};
  const picot=(x,y0,y1,d)=>{g.fillStyle=tone(.76,.98);for(let y=y0;y<y1;y+=9){g.beginPath();g.arc(x+d,y,4.6,0,TAU);g.fill();}};
  for(const t of [-.5,.53,-1.08,1.1,-2.5,2.5]){const w=.128*W/TAU,y0=Y(.86),y1=Y(.015);band(X(t)-w,y0,X(t)+w,y1,w*.7);picot(X(t)-w,y0,y1,-1);picot(X(t)+w,y0,y1,1);}
  for(const s of [-1,1])for(const y of [-.16,-.44]){const x0=Math.min(X(s*1),X(s*2.04)),x1=Math.max(X(s*1),X(s*2.04));band(x0,Y(y+.075),x1,Y(y-.075),Y(0)-Y(.075));g.fillStyle=tone(.76,.98);for(let x=x0;x<x1;x+=9)for(const e of [.075,-.075]){g.beginPath();g.arc(x,Y(y+e),4.6,0,TAU);g.fill();}}
  // button placket
  const l=X(-.1),r=X(.15);let q=g.createLinearGradient(l,0,r,0);q.addColorStop(0,tone(.74,.74));q.addColorStop(.09,tone(.8,1));q.addColorStop(.92,tone(.78,1));q.addColorStop(1,tone(.5,.72));g.fillStyle=q;g.fillRect(l,Y(.84),r-l,Y(-1.46)-Y(.84));
  g.strokeStyle=tone(.62,.84);g.lineWidth=1.4;g.setLineDash([6,4]);for(const x of [l+9,r-9]){g.beginPath();g.moveTo(x,Y(.84));g.lineTo(x,Y(-1.46));g.stroke();}
  g.setLineDash([]);g.strokeStyle=tone(.45,.72);g.lineWidth=2.5;for(const y of knobs){g.beginPath();g.moveTo(X(.025),Y(y+.062));g.lineTo(X(.025),Y(y-.062));g.stroke();}
  return c;
}
const knobs=[.46,.14,-.13,-.42,-.7,-1.04];
const sleeveArt=(W,H)=>relief(W,H,(u,v)=>{const t=u*TAU,cuff=Math.exp(-Math.pow((v-.84)/.012,2))+.7*Math.exp(-Math.pow((v-.815)/.007,2)),k=Math.max(Math.exp(-v/.13),v<.84?Math.exp((v-.84)/.13):Math.exp(-(v-.84)/.06));
  const z=.5+k*(.24*folds(t,58)+.12*folds(t,101))+.07*folds(t,15)*Math.sin(v*PI)-cuff*.24;return [clamp(z),clamp(.9+(z-.5)*.5-cuff*.12)];})[0];
// Threaded lace for the straps.
function strapArt(){const [c,g]=sheet(1024,128);g.fillStyle=tone(.66,.96);g.fillRect(0,0,1024,128);crochet(g,0,0,1024,40,34,()=>{g.fillStyle=tone(.14,.55);});crochet(g,0,92,1024,36,34,()=>{g.fillStyle=tone(.14,.55);});
  for(let x=0;x<1024;x+=64){g.fillStyle=tone(.2,.6);g.beginPath();g.roundRect(x+6,44,50,40,10);g.fill();const q=g.createLinearGradient(x+8,0,x+54,0);q.addColorStop(0,tone(.4,.76));q.addColorStop(.5,tone(1,1));q.addColorStop(1,tone(.4,.76));g.fillStyle=q;g.fillRect(x+9,48,44,32);}return c;}
// Scalloped edging. Transparent where the thread is open.
function edgeArt(){const [c,g]=sheet(1024,160),n=16,w=1024/n;g.fillStyle=tone(.62,.97);g.fillRect(0,70,1024,90);for(let i=0;i<n;i++){g.beginPath();g.arc((i+.5)*w,72,w*.53,0,TAU);g.fill();for(let k=0;k<7;k++){const a=PI+k/6*PI;g.beginPath();g.arc((i+.5)*w+Math.cos(a)*w*.55,72+Math.sin(a)*w*.6,6.5,0,TAU);g.fill();}}
  const cut=(x,y,a,b,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);g.fill();};g.globalCompositeOperation='destination-out';for(let i=0;i<n;i++){const x=(i+.5)*w;for(let k=0;k<5;k++){const a=PI*1.12+k/4*PI*.76;cut(x+Math.cos(a)*w*.31,78+Math.sin(a)*w*.35,8,4.2,a);}cut(x,86,5,5);cut(x-w/2,96,4.5,8);cut(x-w*.22,106,5,4);cut(x+w*.22,106,5,4);}
  g.globalCompositeOperation='source-over';g.strokeStyle=tone(.92,1);g.lineWidth=4;g.beginPath();for(let i=0;i<n;i++)g.arc((i+.5)*w,72,w*.45,PI,TAU);g.stroke();g.fillStyle=tone(.8,1);g.fillRect(0,126,1024,6);return c;}

function build(){
  const parts=[],grid=(tex,nu,nv,fn,opt={})=>{
    const P=[],UV=[],S=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const o=fn(i/nu,j/nv);P.push(o.p);UV.push(...(o.uv||[i/nu,j/nv]));S.push(o.s??1);}
    const w=nu+1,N=P.map(()=>[0,0,0]);
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*w+i,b=a+1,c=a+w,d=c+1;I.push(a,b,d,a,d,c);for(const t of [[a,b,d],[a,d,c]]){const n=cross(sub(P[t[1]],P[t[0]]),sub(P[t[2]],P[t[0]]));for(const k of t)N[k]=add(N[k],n);}}
    if(opt.loop)for(let j=0;j<=nv;j++){const a=j*w,b=a+nu,n=add(N[a],N[b]);N[a]=N[b]=n;}
    parts.push({tex,kind:opt.kind||0,bump:opt.bump??.02,P:P.flat(),N:N.map(unit).flat(),UV,S,I});
  };
  grid('torso',300,150,(u,v)=>{const t=(u-.5)*TAU,top=rim(t),y=mix(HEM,top,v),a=Math.abs(t),arm=Math.exp(-Math.pow((a-1.57)/.4,2))*ease(y,.05,.45);return {p:torso(t,y),uv:[u,(y-HEM)/(CROWN-HEM)],s:1-.34*arm-.08*ease(y,-.2,.02)*(1-ease(y,.02,.2))};},{loop:true,bump:.021});
  for(const s of [-1,1]){
    // puff sleeve swept along a short curved axis
    const A=[[.66,.915],[1.03,.96],[1.09,.4]],at=t=>{const q=1-t;return [0,1].map(k=>q*q*A[0][k]+2*q*t*A[1][k]+t*t*A[2][k]);},ring=(t,list)=>{let i=1;while(i<list.length-1&&list[i][0]<t)i++;return mix(list[i-1][1],list[i][1],ease(t,list[i-1][0],list[i][0]));};
    grid('sleeve',160,64,(u,v)=>{
      const c=at(v),e=at(Math.min(1,v+.01)),b=at(Math.max(0,v-.01)),d=unit([e[0]-b[0],e[1]-b[1],0]),f=u*TAU*s,up=[-d[1],d[0]];
      const rz=ring(v,[[0,.33],[.4,.5],[.7,.47],[.84,.33],[1,.41]]),re=ring(v,[[0,.41],[.38,.5],[.7,.46],[.84,.32],[1,.4]]);
      const k=1+Math.sin(v*PI)*(.03*folds(f*s,9)+.018*folds(f*s,17))+ease(v,.84,1)*.05*folds(f*s,26)+.02*Math.exp(-v/.1)*folds(f*s,30);
      return {p:[s*(c[0]+up[0]*re*k*Math.sin(f*s)),c[1]+up[1]*re*k*Math.sin(f*s)-.03*Math.sin(v*PI),rz*k*Math.cos(f*s)],s:mix(.74,1,ease(v,0,.16))*(1-.12*Math.exp(-Math.pow((v-.84)/.04,2)))};
    },{loop:true,bump:.022});
    grid('strap',90,5,(u,v)=>{const p=strap(s,u),k=Math.sin(u*PI);return {p:add(p,[s*(v-.12)*.135,(.02-(v-.12)*.075)*k+.008,(1-k)*.02*(u<.5?1:-1)+.012*(u<.5?1:-1)]),uv:[u*1.5,v]};},{bump:.012});
  }
  // neckline: front, right strap, back, left strap
  const loop=[],up=[];const push=(p,d)=>{loop.push(p);up.push(d);};
  for(let i=0;i<=90;i++){const t=mix(-.92,.92,i/90);push(torso(t,rim(t)),[0,1,.22]);}
  for(let i=1;i<70;i++)push(strap(1,i/70),[-.95,.42,0]);
  for(let i=0;i<=90;i++){const t=mix(2.26,TAU-2.26,i/90),w=t>PI?t-TAU:t;push(torso(w,rim(w)),[0,1,-.12]);}
  for(let i=1;i<70;i++)push(strap(-1,1-i/70),[.95,.42,0]);
  const n=loop.length,at=i=>loop[(i%n+n)%n];let dirs=up;for(let k=0;k<10;k++)dirs=dirs.map((d,i)=>unit(add(add(d,dirs[(i+1)%n]),dirs[(i+n-1)%n])));
  let len=0;const run=[0];for(let i=0;i<n;i++){len+=Math.hypot(...sub(at(i+1),at(i)));run.push(len);}
  grid('edge',n,4,(u,v)=>{const i=Math.round(u*n),p=at(i),d=dirs[i%n],tan=unit(sub(at(i+1),at(i-1))),out=unit(cross(tan,d)),s=run[i],wave=Math.sin(s/len*TAU*34)*.026+Math.sin(s/len*TAU*13)*.012;return {p:add(add(p,d,(v-.18)*.135),out,-(.014+wave*v)),uv:[s/len*5,v],s:.9+.1*v};},{loop:true,bump:.012});

  // satin ribbon, a flat strip following a line
  const strip=(line,width,side,steps=70)=>grid('plain',steps,3,(u,v)=>{const f=u*(line.length-1),i=Math.min(line.length-2,f|0),q=f-i,g=k=>line[clamp(k,0,line.length-1)],p=[0,1,2].map(k=>{const a=g(i-1)[k],b=g(i)[k],c=g(i+1)[k],d=g(i+2)[k];return .5*(2*b+(c-a)*q+(2*a-5*b+4*c-d)*q*q+(3*b-a-3*c+d)*q*q*q);}),e=sub(g(i+1),g(i)),w=side(u,unit([-e[1],e[0],0]));return {p:add(p,w,(v-.5)*width),s:1-.1*Math.abs(v-.5)};},{kind:1,bump:0});
  const skin=(x,y,lift)=>{const [a]=size(y),t=Math.asin(clamp(x/a,-1,1)),p=torso(t,y);return [x,y,p[2]+lift];};
  for(let k=-9;k<9;k++){const a=k*.098+.018,b=a+.062,f=q=>{const t=mix(a,b,q),p=torso(t,rim(t)-.045);return add(p,[Math.sin(t),0,Math.cos(t)],.012+.022*Math.sin(q*PI));};if(Math.abs((a+b)/2)>.86)continue;strip([f(0),f(.33),f(.66),f(1)],.026,()=>[0,1,0],8);}
  const K=skin(.03,.745,.075),off=(x,y,z)=>[K[0]+x,K[1]+y,K[2]+z];
  strip([off(0,0,0),off(-.09,.045,.05),off(-.2,-.005,.075),off(-.27,-.12,.06),off(-.235,-.17,.045),off(-.13,-.085,.025),off(0,0,-.01)],.056,(u,w)=>unit([w[0],w[1],.45*Math.cos(u*PI)]));
  strip([off(0,0,0),off(.1,.09,.05),off(.26,.06,.075),off(.4,-.04,.06),off(.385,-.115,.045),off(.19,-.045,.025),off(0,0,-.01)],.056,(u,w)=>unit([w[0],w[1],-.45*Math.cos(u*PI)]));
  const hang=pts=>[off(0,-.01,.01),...pts.map(([x,y,z=.03])=>skin(x,y,z))];
  strip(hang([[-.035,.6,.055],[-.055,.38],[.0,.1,.06],[.035,-.15,.075],[.025,-.4,.06],[-.035,-.62,.05],[-.11,-.8,.05]]),.048,u=>unit([1,.1,.32*Math.sin(u*9)]),110);
  strip(hang([[.11,.62,.055],[.19,.42],[.225,.15,.06],[.19,-.15,.085],[.165,-.42,.075],[.175,-.75,.05],[.165,-1.05,.05],[.2,-1.4,.045]]),.05,u=>unit([1,.05,-.34*Math.sin(u*11+1)]),130);
  const dome=(c,rx,ry,rz,kind,nrm=[0,0,1])=>{const a=unit(cross([0,1,0],nrm)),b=cross(nrm,a);grid('plain',22,8,(u,v)=>{const f=u*TAU,q=v*PI/2,r=Math.cos(q);return {p:add(add(add(c,a,Math.cos(f)*r*rx),b,Math.sin(f)*r*ry),nrm,Math.sin(q)*rz),s:v>.45&&v<.7?.8:1};},{loop:true,kind,bump:0});};
  dome(off(.005,.0,.02),.05,.04,.05,1);
  for(const y of knobs){const t=.03,p=torso(t,y);dome(add(p,[0,0,.004]),.046,.046,.02,2,unit([.03,y>.25?.12:-.05,1]));for(const [x,z] of [[-.012,.012],[.012,.012],[-.012,-.012],[.012,-.012]])dome(add(p,[x,z,.0215]),.0055,.0055,.004,3);}
  return parts;
}
const VS=`attribute vec3 p,n;attribute vec2 uv;attribute float s;uniform mat3 R;uniform vec4 V;varying vec3 P,N;varying vec2 T;varying float A;
void main(){P=R*(p-vec3(0.,V.z,0.));N=R*n;T=uv;A=s;float d=V.w-P.z;gl_Position=vec4(P.x*V.x*V.w,P.y*V.y*V.w,(1.-d/14.)*-d+.0,d);gl_Position.z=(d*1.4-9.)*.9;}`;
const FS=`#extension GL_OES_standard_derivatives : enable
precision highp float;varying vec3 P,N;varying vec2 T;varying float A;uniform sampler2D M;uniform float K,B;
void main(){vec4 m=texture2D(M,T);if(m.a<.5)discard;vec3 n=normalize(N);float face=1.;
if(!gl_FrontFacing){n=-n;}
if(dot(n,vec3(0.,0.,1.))<-.35)n=-n;
if(B>0.){vec3 sx=dFdx(P),sy=dFdy(P);vec2 dT=dFdx(T),eT=dFdy(T);float h=m.r,hx=texture2D(M,T+dT).r-h,hy=texture2D(M,T+eT).r-h;vec3 a=cross(sy,n),b=cross(n,sx);float d=dot(sx,a);vec3 g=sign(d)*(hx*a+hy*b);n=normalize(abs(d)*n-B*g);}
vec3 L=normalize(vec3(-.55,.62,.78)),L2=normalize(vec3(.8,.1,.45));
float k=max(dot(n,L),0.),f=max(dot(n,L2),0.),rim=pow(1.-max(n.z,0.),2.5);
float shade=(B>0.?mix(.5,1.,m.g):1.)*A;
vec3 amb=mix(vec3(.47,.425,.445),vec3(.585,.575,.595),n.y*.5+.5);
vec3 c=vec3(1.,.985,.965)*(amb+k*vec3(.445,.44,.43)+f*vec3(.10,.09,.092));
c*=mix(vec3(.60,.555,.585),vec3(1.),shade);c+=rim*vec3(.05,.035,.045);
vec3 H=normalize(L+vec3(0.,0.,1.));float sp=max(dot(n,H),0.);
if(K>.5&&K<1.5)c=c*.95+pow(sp,22.)*.3;
if(K>1.5&&K<2.5)c=mix(c*vec3(.93,.92,.955),vec3(1.),pow(sp,48.)*.9);
if(K>2.5)c=vec3(.72,.67,.73);
if(B>0.)c+=pow(sp,10.)*.03;
gl_FragColor=vec4(min(c*1.01,1.),1.);}`;
let made;const ready=()=>made=made||{parts:build(),art:{torso:torsoArt(2048,1024),sleeve:sleeveArt(1024,512),strap:strapArt(),edge:edgeArt(),plain:(()=>{const [c,g]=sheet(2,2);g.fillStyle='#fff';g.fillRect(0,0,2,2);return c;})()}};
function mount(canvas,{ratio=1}={}){
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:!!canvas.dataset.keep});
  if(!gl||!gl.getExtension('OES_standard_derivatives'))return null;
  const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o;};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
  ready();
  const tex={},fine=gl.getExtension('EXT_texture_filter_anisotropic');gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  for(const [k,c] of Object.entries(made.art)){const wide=k==='edge'||k==='strap';let src=c;if(wide&&(c.height&(c.height-1))){src=document.createElement('canvas');src.width=1024;src.height=128;src.getContext('2d').drawImage(c,0,0,1024,128);}
    tex[k]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex[k]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(fine)gl.texParameterf(gl.TEXTURE_2D,fine.TEXTURE_MAX_ANISOTROPY_EXT,4);gl.generateMipmap(gl.TEXTURE_2D);}
  const loc=['p','n','uv','s'].map(k=>gl.getAttribLocation(pr,k)),U=k=>gl.getUniformLocation(pr,k),u={R:U('R'),V:U('V'),K:U('K'),B:U('B')};
  const buf=(d,t=gl.ARRAY_BUFFER)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b;};
  const list=made.parts.map(o=>({...o,b:[o.P,o.N,o.UV,o.S].map(d=>buf(new Float32Array(d))),i:buf(new Uint16Array(o.I),gl.ELEMENT_ARRAY_BUFFER),count:o.I.length}));
  gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);loc.forEach(l=>gl.enableVertexAttribArray(l));
  const lost=()=>gl.isContextLost();
  return {
    draw(ry,rx){
      if(lost())return;const [a,b]=[ry*PI/180,-rx*PI/180],c=Math.cos(a),s=Math.sin(a),C=Math.cos(b),S=Math.sin(b);
      gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      // columns of Rx * Ry
      gl.uniformMatrix3fv(u.R,false,[c,S*s,-C*s,0,C,S,s,-S*c,C*c]);
      const half=VIEW.w/2;gl.uniform4f(u.V,1/half,1/half*canvas.width/canvas.height,VIEW.y,8.5);
      for(const o of list){o.b.forEach((bf,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.vertexAttribPointer(loc[i],[3,3,2,1][i],gl.FLOAT,false,0,0);});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,o.i);gl.bindTexture(gl.TEXTURE_2D,tex[o.tex]);gl.uniform1f(u.K,o.kind);gl.uniform1f(u.B,o.bump);gl.drawElements(gl.TRIANGLES,o.count,gl.UNSIGNED_SHORT,0);}
    },
    destroy(){gl.getExtension('WEBGL_lose_context')?.loseContext();}
  };
}
// Width, height and middle of the picture, in garment units.
const VIEW={w:3.3,h:3.4,y:-.05};
return {mount,warm:ready,view:VIEW};
})();
