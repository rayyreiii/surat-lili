// Parametric cut flowers. Each point has a position, a reflected colour,
// a footprint, a random phase, and a group (paper, ribbon or flower number).
(function(){
'use strict';
const TAU=Math.PI*2, {sin,cos,pow,sqrt,abs}=Math;
const clamp=v=>Math.max(0,Math.min(1,v));
const mix=(a,b,t)=>a+(b-a)*t;
const tint=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const ivory=[255,244,221], pearl=[255,239,246];
function geometry(total, single=false) {
  const centers=[];
  let seed=420917, count=0, points=new Float32Array(9*(single?20000:315000));
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function add(x,y,z,color,light=1,r=1,group=0){
    const i=count*9;
    if(i===points.length){const bigger=new Float32Array(i*2);bigger.set(points);points=bigger;}
    light*=.94+rand()*.11;
    points[i]=x;points[i+1]=y;points[i+2]=z;
    for(let j=0;j<3;j++)points[i+3+j]=Math.min(1,color[j]*light/255);
    points[i+6]=r;points[i+7]=rand();points[i+8]=group;
    count++;
  }
  if(!single){
  // Curve the florist's paper around the stems. Its edge dips at each fold.
  for(let j=0;j<2;j++) {
    const n=j===0?7:6;
    for(let k=0;k<n;k++){
      const turn=(k+.35*j)*TAU/n, tip=rand()*.15;
      for(let i=0;i<80*108;i++){
        const t=1-pow(1-((i%108)+.65*rand())/108,1.26);
        const s=(Math.floor(i/108)+.6*rand())/40-1,a=turn+s*TAU*.64/n;
        const fold=sin(a*n-1.1+t+j)*.45+sin(a*n*2-.4)*.12;
        const lip=.30+j*.16+tip-.39*abs(s)**1.5+.075*cos(a-.7);
        const h=mix(-1.11,lip-.19*Math.max(0,cos(a))**9,t);
        const r=.213+t*(1.10-.07*j)+.036*sin(t*Math.PI)-s*.069*t
          +.06*sin(16*a)*pow(1-t,3)+t*(fold*.16+.04*sin(5*a));
        const rule=(h+.12*s+.053*fold+2)% .132;
        const c=s<-.73&&s>-.79?[218,90,118]:rule<.016?[126,157,190]:[244,240,233];
        const light=.78+.27*fold+.11*cos(a*4+t)+.05*cos(a*10)-.14*pow(1-t,3);
        add(r*sin(a),h,r*cos(a),t>.984||s>.97?ivory:c,t>.984?1:light,1.08);
      }
    }
  }
  for(let i=0;i<9500;i++){
    const a=rand()*TAU,t=rand(),r=.215+t*(.177+.055*sin(12*a)+.028*sin(a*17));
    add(r*sin(a),-1.075-t*(.42+.04*sin(a*4)+.065*sin(a*9)),r*cos(a),t>.97?ivory:[219,219,212],.72+.15*sin(a*12)+t*.18,1.32);
  }
  // Pink ribbon, two rolled loops and cut ends.
  for(let i=0;i<3700;i++){
    const a=rand()*TAU,t=rand(),r=.27+.015*cos(6*t)+.035*sin(3*t);
    add(sin(a)*r,-1.15+.146*t+.025*sin(4*a),cos(a)*r,[255,122,162],.83+.15*sin(5*t+2*a),1.04,-1);
  }
  for(const side of [-1,1]){
    for(let i=0;i<3900;i++){
      const t=rand(),s=rand()-.5,a=TAU*t;
      const r=.264*(1-cos(a)),h=.31*r+.098*sin(a)+.13*s*cos(1.5*a);
      add(side*(r-s*.076*cos(a)),-1.08+h,.38+.108*cos(a)+s*.099,[255,122,162],.87+.13*cos(a+.2)+.07*sin(4*a+s),.88,-1);
    }
    for(let i=0;i<1560;i++){
      const t=rand(),s=rand()-.5;
      add(side*(.28*t+.10*sin(3.1*t)+.145*s),-1.11-(side<0?.46:.37)*t+.13*abs(s)*t**8,.34+.09*cos(t*6+s*2),[255,122,162],.86+.14*cos(7*t+s*3),.96,-1);
    }
  }
  for(let i=0;i<1100;i++){
    const t=TAU*rand(),r=rand()**.5;
    add(.122*r*cos(t),-1.067+.093*r*sin(t),.428+.055*sqrt(1-r*r),[255,122,162],.95+.1*sin(t),.96,-1);
  }
  }
  // Place a flower on an oblate dome. The local z axis is its face normal.
  function mount(a,e,r,group=0){
    const sa=sin(a),ca=cos(a),se=sin(e),ce=cos(e);
    const R=single?0:r*ce, X=R*sa,Y=single?0:.495+.91*r*se,Z=R*ca;
    if(group>0)centers[group-1]={X,Y,Z,a,e};
    return (u,v,w,c,l,s)=>{
      const along=w*ce-v*se;
      add(X+ca*u+sa*along,Y+v*ce+w*se,Z-sa*u+ca*along,c,l,s,group);
    };
  }
  if(!single){
  for(let i=0;i<9000;i++){
    const a=TAU*rand(),e=rand()*1.65-.25;
    mount(a,e,.686+rand()*.14)(0,0,0,[51,83,60],.55+rand()*.42,1.65);
  }
  for(let k=0;k<36;k++){
    const p=mount(k*2.39996,-.23+rand()*1.25,.76), angle=rand()*TAU;
    for(let i=0;i<340;i++){
      const t=rand(),s=rand()*2-1,w=sin(Math.PI*t)*s*.125;
      p(.52*t*sin(angle)+w*cos(angle),.52*t*cos(angle)-w*sin(angle),.32*t+.08*sin(4*t)-.035*s*s,
        abs(s)<.06?[175,181,108]:[81,141,94],.6+.3*t+.16*s,1.1);
    }
  }
  // Slender closed lily buds tucked between the open blooms.
  for(let j=0;j<19;j++){
    const a=j*2.39996,e=.08+.94*(j%6)/5;
    const p=mount(a,e,.77),rot=rand()*TAU,dx=cos(rot),dy=sin(rot);
    const size=.8+.3*rand();
    for(let i=0;i<2350;i++){
      const t=rand(),q=TAU*rand(),v=sin(t*Math.PI)**.76;
      const w=.115*v*(1+.105*cos(6*q+.5*t))*size;
      const bend=.23*t+.038*v;
      const shade=tint([139,172,90],[246,116,161],clamp(3*t));
      const edge=.5+.5*sin(6*q+.5*t);
      p(dx*bend+w*cos(q),dy*bend+w*sin(q),(.39*t+.095*v)*size,tint(shade,pearl,t*t*.64+edge**9*.31),.78+.16*cos(q)+.13*edge,1.22);
    }
  }
  }
  function lily(a,e,scale,id){
    const p=mount(a,e,id===1?1.096:.985,id),rot=.37+rand()*.56;
    for(let j=0;j<6;j++){
      const angle=j*TAU/6+rot+.092*rand(), inner=j%2===0;
      const width=scale*(inner?.184:.133),len=scale*((inner?.516:.477)+.045*rand()),c=cos(angle),s=sin(angle);
      const curve=.15+.06*rand(),bend=.055*(rand()-.5);
      for(let i=0;i<52*54;i++){
        const t=((i%54)+.74*rand())/54,b=(Math.floor(i/54)+.77*rand())/26-1,edge=abs(b);
        const r=len*(t+.13*sin(2.5*t)-.04*t**5);
        const w=width*b*pow(sin(Math.PI*t),1.04)*(.76+.42*t)+bend*t;
        const h=curve*sin(2.62*t)+.046*t-(.121+(!inner?.028:0))*pow(t,5)
          +(inner?.089:.026)*sin(Math.PI*t)+.043*b*b*sin(4*t)
          +.013*sin(13*t+2*b)*b*b+.013*Math.exp(-35*b*b);
        const rim=clamp((edge-.46)*1.72+.13*t+.58*t**6);
        let color=tint([204,46,104],pearl,rim);
        if(t<.31)color=tint([247,211,151],color,t/.31);
        if(t>.18&&t<.68&&edge<.61&&rand()<.041)color=[126,16,60];
        if(edge>.932||t>.965)color=[255,232,238];
        const light=.94+.11*sin(angle)*b+.12*sin(3.5*t)-.27*t**7
          +.071*cos(23*b)+.035*cos(44*b+.38*t)+.19*Math.exp(-190*b*b);
        p(r*c-w*s,r*s+w*c,h*scale,color,light,.93);
      }
    }
    for(let j=0;j<7;j++){
      const angle=j*TAU/6+rot,c=cos(angle),s=sin(angle);
      const height=scale*(j===6?.41:.29+rand()*.09),reach=scale*(j===6?.021:.103+rand()*.044);
      for(let i=0;i<102;i++){
        const t=rand(),r=reach*t*t;
        p(r*c+.011*(rand()-.5),r*s+.011*(rand()-.5),height*t,tint([165,190,90],ivory,t),1,.87);
      }
      for(let i=0;i<85;i++){
        const t=rand()-.5,v=rand()*TAU,r=reach+.019*cos(v);
        p(r*c-.084*t*s,r*s+.084*t*c,height+.015*sin(v),j===6?[248,177,178]:[225,114,37],.83+.28*sin(v),.72);
      }
    }
  }
  if(single){
    seed+=total*378291;
    lily(total%2?.53:-.51,.42+.22*sin(total*1.32),1.1,1);
    return points.subarray(0,count*9);
  }
  const n=Math.max(1,total-1);
  for(let i=0;i<n;i++){
    const a=n===1?-.48:n===2?(i?1:-1)*.68:(i%2?-1:1)*Math.ceil(i/2)*Math.min(1.075,5.21/(n-1));
    lily(a,i===0?.245:.34+.153*sin(i*1.78),n>=7?.84:i===0?1.05:.948,i+1);
  }
  lily(.16,1.13,1,total);
  return {points:points.slice(0,count*9),centers};
}
const vertex=`
precision highp float;
attribute vec3 pos,colour,meta;
uniform vec4 view;
uniform vec4 motion;
uniform vec4 gesture;
uniform vec4 bud;
varying vec3 pigment;
varying float softness;
void main(){
  vec3 p=pos;
  float seed=meta.y;
  float zoom=view.z;
  float yaw=motion.x, pitch=motion.y;
  float time=motion.z;
  float d=mix(.82,1.13,seed);
  float light=1.;

  softness=0.;
  if(meta.z==bud.w){
    vec3 diff=p-bud.xyz;
    if(meta.x<.9&&motion.w<.54){gl_Position=vec4(3.,3.,1.,1.);gl_PointSize=1.;pigment=colour;return;}
    vec3 normal=vec3(.068,.905,.421);
    vec3 plane=diff-normal*dot(diff,normal);
    float t=clamp(length(plane)/.5,0.,1.);
    vec3 closed=bud.xyz+vec3(.036,.475,.065)*t+normalize(plane+vec3(.0001))*.117*sin(t*3.14159);
    p=mix(closed,p,motion.w);
    light+=.22*(1.-motion.w)*t;
  }
  p.xz=mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw))*p.xz;
  p.yz=mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch))*p.yz;
  light*=.94+.086*p.z+.046*p.y-.058*p.x;
  if(motion.w>0.&&motion.w<1.)light+=.7*sin(motion.w*3.14159)*exp(-6.*abs(p.y-1.68+motion.w*3.1));
  if(time<4.5){
    float start=meta.z<0.?2.11:meta.z>0.?.74+meta.z*.12:(pos.y+1.64)*.33;
    float life=meta.z==0.?smoothstep(0.,.42,time-start-seed*.067):smoothstep(0.,.78,time-start-seed*.39);
    if(life<.001){gl_Position=vec4(3.,3.,1.,1.);gl_PointSize=1.;pigment=colour;return;}
    if(life<1.){
      float v=1.-life;
      float theta=seed*94.+time*3.4;
      if(meta.z==0.){
        float turn=v*.66;
        p.xz=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*p.xz;
        p.y-=.18*v;
      }else p+=vec3(sin(theta),.89*cos(theta*3.),cos(theta))*(.6+seed*.76)*v;
      p.xy=mix(p.xy,gesture.xy,v*gesture.w);
      d*=.5+.5*life;
      light+=.39*v;
      softness=v;
    }
  }
  float perspective=1./(1.-p.z*.049);
  p.y-=gesture.z;
  gl_Position=vec4(p.xy*view.xy*perspective*zoom,-p.z*.26,1.);
  gl_PointSize=clamp(meta.x*view.w*d*perspective*max(1.,zoom*.69),1.,12.);
  pigment=colour*light;
}`;
const fragment=`
precision mediump float;
varying vec3 pigment;
varying float softness;
void main(){
  gl_FragColor=vec4(pigment,1.-.54*softness);
}`;
function graphics(canvas,cloud){
  const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false,powerPreference:'low-power'});
  if(!gl)return null;
  const prog=gl.createProgram();
  const shaders=[vertex,fragment].map((text,i)=>{
    const shader=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);
    gl.shaderSource(shader,text);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(prog,shader);
    return shader;
  });
  gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,cloud,gl.STATIC_DRAW);
  ['pos','colour','meta'].forEach((name,i)=>{
    const attrib=gl.getAttribLocation(prog,name);
    gl.vertexAttribPointer(attrib,3,gl.FLOAT,false,36,i*12);gl.enableVertexAttribArray(attrib);
  });
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  const loc=['view','motion','gesture','bud'].map(name=>gl.getUniformLocation(prog,name));
  return {
    draw(w,h,scale,yaw,pitch,time,bloom,state){
      gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(loc[0],2*scale/w,2*scale/h,state.zoom,Math.max(1.72,.016*scale));
      gl.uniform4f(loc[1],yaw,pitch,time,bloom);
      gl.uniform4f(loc[2],state.x,state.y,state.offset,state.pull);
      gl.uniform4f(loc[3],state.top.X,state.top.Y,state.top.Z,state.total);
      gl.drawArrays(gl.POINTS,0,cloud.length/9);
    },
    destroy(){gl.deleteBuffer(buffer);gl.deleteProgram(prog);shaders.forEach(shader=>gl.deleteShader(shader));}
  };
}
// Software rasterizer uses the same depth-tested points on devices without WebGL.
function software(canvas,cloud){
  const ctx=canvas.getContext('2d',{alpha:true});
  let frame,depth;
  return {cpu:true,draw(w,h,scale,yaw,pitch,time,bloom,state){
    if(frame?.width!==w||frame?.height!==h){
      frame=ctx.createImageData(w,h);depth=new Float32Array(w*h);
    }
    const pixels=frame.data,ca=cos(yaw),sa=sin(yaw),ce=cos(pitch),se=sin(pitch);
    const offset=state.offset;
    depth.fill(-4);pixels.fill(0);
    const dot=Math.max(1,Math.floor(scale*.009*state.zoom));
    for(let i=0;i<cloud.length;i+=9){
      let x=cloud[i],y=cloud[i+1],z=cloud[i+2],type=cloud[i+8];
      if(type===state.total&&bloom<1){
        const {X,Y,Z}=state.top;
        if(cloud[i+6]<.9&&bloom<.54)continue;
        const d=.068*(x-X)+.905*(y-Y)+.421*(z-Z);
        const u=x-X-.068*d,v=y-Y-.905*d,a=z-Z-.421*d;
        const r=Math.max(.00001,Math.hypot(u,v,a)),t=clamp(r/.5),m=.117*sin(Math.PI*t)/r;
        x=mix(X+u*m+.036*t,x,bloom);y=mix(Y+v*m+.475*t,y,bloom);z=mix(Z+a*m+.065*t,z,bloom);
      }
      const u=z*ca-x*sa;x=x*ca+z*sa;z=y*se+u*ce;y=y*ce-u*se;
      const age=time-(type<0?2.11:type>0?.74+type*.12:(cloud[i+1]+1.64)*.33)-cloud[i+7]*(type?.39:.067);
      if(age<=0)continue;
      if(!type&&age<.42){
        const v=1-age/.42,angle=.66*v;
        const x0=x;x=x*cos(angle)+z*sin(angle);z=z*cos(angle)-x0*sin(angle);y-=.18*v;
      }else if(type&&age<.78){
        const theta=cloud[i+7]*94+time*3.4,spread=.83;
        x=mix(x+sin(theta)*spread*(.78-age),state.x,(.78-age)*state.pull);
        y=mix(y+cos(theta*3)*spread*(.78-age),state.y,(.78-age)*state.pull);
      }
      const q=state.zoom*scale/(1-z*.049);
      const sx=(w*.5+x*q)|0,sy=(h*.5-(y-offset)*q)|0;
      if(sx<dot||sx>=w-dot||sy<dot||sy>=h-dot)continue;
      const light=244+z*18+y*11-x*12;
      for(let v=-dot;v<=dot;v++)for(let u=-dot;u<=dot;u++){
        const index=(sy+v)*w+sx+u;
        if(depth[index]>=z)continue;
        depth[index]=z;
        pixels[4*index]=cloud[i+3]*light;pixels[4*index+1]=cloud[i+4]*light;
        pixels[4*index+2]=cloud[i+5]*light;pixels[4*index+3]=255;
      }
    }
    ctx.putImageData(frame,0,0);
  },destroy(){}};
}
const prints=new Map();
// Photo mode uses the same points, veins and six petal surfaces as the
// bouquet on the roof. They illuminate the supplied picture, never replace it.
window.bouquetLights=function(canvas,reduced){
  const ctx=canvas.getContext('2d'),mesh=geometry(1,true);
  const anchors=[[447,767,164],[820,802,148],[595,644,121],[899,670,136],[468,537,99],[807,515,98]];
  canvas.width=1284;canvas.height=1689;
  let raf=0,start=0,last=-100;
  const light=(x,y,r,alpha)=>{
    const gradient=ctx.createRadialGradient(x,y,1,x,y,r);
    gradient.addColorStop(0,'rgba(255,228,141,'+alpha+')');
    gradient.addColorStop(1,'transparent');
    ctx.fillStyle=gradient;ctx.fillRect(x-r,y-r,2*r,2*r);
  };
  function frame(now){
    if(now-last<36){raf=requestAnimationFrame(frame);return}
    last=now;const t=reduced?2:(now-start)/1000;
    ctx.clearRect(0,0,1284,1689);
    for(const [i,[x,y,r]] of anchors.entries()){
      const u=clamp((t-i*.12)/1.05),k=1-(1-u)**3;
      light(x,y,r*.86,k*(.27+.09*sin(t*2+i)));
      ctx.fillStyle='#fff5d2';
      for(let j=0;j<mesh.length;j+=9*21){
        const phase=mesh[j+7],h=sin(phase*24+t*2.8);
        ctx.globalAlpha=k*(.24+h*.23)*(1-.72*clamp(t-1.5));
        const size=1.8+phase*2;
        ctx.fillRect(x+r*k*mesh[j]*1.47,y-r*k*mesh[j+1]*1.45,size,size);
      }
      ctx.globalAlpha=1;
    }
    if(reduced)return;
    for(let i=0;i<13;i++){
      const age=(t*.18+i*.377)%1;
      const x=74+(i*457)%1140+sin(i+age*7)*46;
      ctx.save();ctx.translate(x,195+age*1450);ctx.rotate(age*6+i);
      ctx.scale(70,70*cos(age*5));ctx.globalAlpha=.8*sin(Math.PI*age)*clamp(t);
      const offset=(i%6)*52*54*9;
      for(let j=offset;j<offset+52*54*9;j+=9*7){
        ctx.fillStyle=mesh[j+4]>.56?'#fffbec':'#ff99b6';
        ctx.fillRect(mesh[j],mesh[j+1],.047,.047);
      }
      ctx.restore();
    }
    raf=requestAnimationFrame(frame);
  }
  return {bloom(){cancelAnimationFrame(raf);start=performance.now();last=-100;frame(start)},destroy(){cancelAnimationFrame(raf)}};
};
window.paintLily=function(canvas,index=0){
  canvas.width=canvas.height=320;
  if(!prints.has(index)){
    const print=document.createElement('canvas');
    print.width=print.height=320;
    const painter=software(print,geometry(index,true));
    painter.draw(320,320,244,0,.02,6,1,{offset:0,zoom:1,total:-1});
    prints.set(index,print);
  }
  canvas.getContext('2d').drawImage(prints.get(index),0,0);
};
let cache,cacheN;
function prepare(total){
  if(total!==cacheN){cache=geometry(total);cacheN=total;}
  return cache;
}
window.prepareFlorist=prepare;
window.mountFlorist=function(canvas,{total,opened,onTap,onSelect=()=>{},reduced,instant}){
  const {points,centers}=prepare(total);
  let renderer;
  try{renderer=graphics(canvas,points);}catch(err){
    console.warn(err.message);
    const fallback=canvas.cloneNode();canvas.replaceWith(fallback);canvas=fallback;
  }
  if(!renderer)renderer=software(canvas,points);
  canvas.dataset.renderer=renderer.cpu?'canvas':'webgl';
  let yaw=0,turn=0,pitch=.265,tilt=.265,target=1,selected=-1;
  let raf=0,prev=0,clock=opened||reduced||instant?5:0,alive=true;
  let blooming=opened?1:0,started=null,lastTap=-1000,drag=0,separation;
  const contacts=new Map(),state={total,top:centers[total-1],x:0,y:0,offset:0,pull:0,zoom:1};
  const bound=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
  let w,h,scale;
  function resize(){
    const d=Math.min(renderer.cpu?.77:1.33,window.devicePixelRatio||1,740/Math.max(1,canvas.clientWidth));
    w=Math.max(1,Math.round(canvas.clientWidth*d));h=Math.max(1,Math.round(canvas.clientHeight*d));
    canvas.width=w;canvas.height=h;scale=Math.min(w/3.05,h/3.56);
    run();
  }
  function point(e){
    const r=canvas.getBoundingClientRect();
    return {x:((e.clientX-r.left)/r.width-.5)*w/scale,y:(.5-(e.clientY-r.top)/r.height)*h/scale};
  }
  function distance(){const [a,b]=contacts.values();return Math.max(.01,Math.hypot(b.x-a.x,b.y-a.y));}
  function run(){if(!raf&&alive)raf=requestAnimationFrame(step);}
  function step(t){
    raf=0;
    if(!alive||!canvas.isConnected||document.hidden)return;
    if(t-prev<(renderer.cpu?65:32)&&!reduced&&prev>0){run();return;}
    const dt=prev?(t-prev)/1000:.016;prev=t;
    clock+=dt;
    if(started!==null){
      const age=clock-started;
      blooming=reduced?1:clamp(age/1.4);
      if(!reduced)target=1+.48*clamp(age/1.45)*clamp((4.1-age)/1.5);
      if(age>4.1)started=null;
    }
    const ease=reduced?1:1-Math.exp(-dt*(contacts.size?22:7));
    const drift=reduced||contacts.size||selected>=0?0:.07*sin(clock*TAU/9);
    yaw=mix(yaw,turn+drift,ease);
    pitch=mix(pitch,tilt,ease);
    state.zoom=mix(state.zoom,target,ease);
    state.offset=mix(state.offset,selected>=0?0:.603*clamp((target-1)*1.9),ease);
    if(!contacts.size)state.pull*=1-ease;
    renderer.draw(w,h,scale,yaw,pitch,clock,blooming*blooming*(3-2*blooming),state);
    if(!reduced&&(selected<0||Math.abs(yaw-turn)+Math.abs(pitch-tilt)+Math.abs(target-state.zoom)+state.offset>.001))run();
  }
  function select(i){
    selected=i;started=null;blooming=1;
    const center=centers[i];
    turn=center?-center.a:0;
    tilt=center?Math.atan2(center.Y,Math.hypot(center.X,center.Z)):.265;
    target=center?1.85:1;
    onSelect(i);run();
  }
  function tap(e){
    if(!opened)return onTap();
    const now=performance.now();
    if(selected>=0||now-lastTap<335){lastTap=-1000;return select(-1);}
    lastTap=now;
    const pt=point(e);
    let candidate=-1,nearest=Infinity;
    centers.forEach(({X,Y,Z},i)=>{
      const x=X*cos(yaw)+Z*sin(yaw),u=Z*cos(yaw)-X*sin(yaw);
      const y=Y*cos(pitch)-u*sin(pitch),z=Y*sin(pitch)+u*cos(pitch);
      if(z<-.08)return;
      const q=state.zoom/(1-z*.049);
      const dist=Math.hypot(pt.x-x*q,pt.y-(y-state.offset)*q)/q;
      if(dist<.57&&dist<nearest){candidate=i;nearest=dist;}
    });
    if(candidate>=0)select(candidate);
    else if(target>1)select(-1);
  }
  function adjust(dx,dy,factor){
    if(selected>=0){selected=-1;onSelect(-1);}
    if(opened){started=null;blooming=1;}
    turn=bound(turn+dx,-1.31,1.31);
    tilt=bound(tilt+dy,-.14,.524);
    target=bound(target*factor,1,3.2);run();
  }
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    contacts.set(e.pointerId,point(e));drag=0;
    if(contacts.size===2){separation=distance();drag=10;}
  };
  canvas.onpointermove=e=>{
    const old=contacts.get(e.pointerId);if(!old)return;
    const p=point(e);contacts.set(e.pointerId,p);
    const dx=p.x-old.x,dy=old.y-p.y;
    drag+=Math.hypot(dx,dy);
    state.x=p.x;state.y=p.y;state.pull=1;
    if(contacts.size===2){
      const dist=distance();
      adjust(0,0,dist/separation);separation=dist;
    }else if(drag>.05)adjust(dx*1.25,dy*.59,1);
  };
  canvas.onpointerup=e=>{
    contacts.delete(e.pointerId);
    if(!contacts.size&&drag<.061)tap(e);
    else drag=10;
    run();
  };
  canvas.onlostpointercapture=canvas.onpointercancel=e=>contacts.delete(e.pointerId);
  canvas.onkeydown=e=>{
    const dir={ArrowLeft:[-.31,0,1],ArrowRight:[.31,0,1],ArrowUp:[0,-.15,1],ArrowDown:[0,.15,1],'+':[0,0,1.25],'=':[0,0,1.25],'-':[0,0,.8]};
    if(dir[e.key])adjust(...dir[e.key]);
    else if(e.key==='Escape'||e.key==='0'){if(opened)select(-1);}
    else if(e.key==='Enter'||e.key===' '){if(!opened)onTap();else select(selected===total-1?-1:selected+1);}
    else return;
    e.preventDefault();
  };
  const observer=new ResizeObserver(resize);observer.observe(canvas);
  const resume=()=>{prev=0;run();};
  document.addEventListener('visibilitychange',resume);resize();
  return {
    bloom(){
      opened=true;turn=0;tilt=.265;clock=Math.max(clock,4.5);started=clock;run();
    },
    destroy(){
      alive=false;cancelAnimationFrame(raf);observer.disconnect();
      document.removeEventListener('visibilitychange',resume);renderer.destroy();
    }
  };
};
})();
