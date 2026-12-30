// Liora. All of the visible fabric is a mesh. +Z faces the viewer.
// One unit is approximately the length from neckline to hem divided by 1.7.
window.lioraMesh=function(canvas){
'use strict';
const {cos,sin,PI,abs,pow,max,min,hypot}=Math,TAU=PI*2;
const clamp=x=>min(1,max(0,x));
const fade=x=>clamp(x)**2*(3-2*clamp(x));
const mix=(a,b,x)=>a+(b-a)*x;
const norm=p=>{let n=hypot(...p)||1;return p.map(x=>x/n)};
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const minus=(a,b)=>a.map((x,i)=>x-b[i]);
const coords=[],idx=[];
function panel(n,m,fn,style=0,nu=1,nv=1){
  const start=coords.length/10;
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    let u=i/n,v=j/m,p=fn(u,v),du=minus(fn(min(1,u+.001),v),fn(max(0,u-.001),v)),
    dv=minus(fn(u,min(1,v+.001)),fn(u,max(0,v-.001))),normal=norm(cross(du,dv));
    coords.push(...p.slice(0,3),...normal,u*nu,v*nv,style,p[3]??1);
    if(i<n&&j<m){const a=start+j*(n+1)+i;idx.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}
  }
}
const bell=(x,w)=>Math.exp(-((x/w)**2));
function torso(a,t,extra=0){
  const c=cos(a),s=sin(a),front=max(0,c),back=max(0,-c),skirt=fade((t-.65)/.35);
  const shirred=fade((t-.38)*45)*fade((.67-t)*44);
  let x=.497+.083*bell(t-.195,.161)-.045*bell(t-.54,.19)+.258*skirt,
      z=.283+.128*bell(t-.204,.14)-.028*bell(t-.57,.17)+.158*skirt;
  const gather=.62+.38*cos(30*a+.52*sin(23*a));
  let fold=.017*sin(21*a+1.8*sin(6*t+4*a))+(.007+.018*skirt)*sin(32*a+sin(4*t+a));
  fold+=.011*cos(54*a+t*5)*fade((.3-t)*5)+.014*gather*skirt;
  fold=mix(fold,.009*sin(88*a+sin(t*58)*.53)+.004*cos(24*a+3*t),shirred);
  fold+=.009*sin(t*116)*shirred+.008*t*cos(a*7);
  const scoop=(.434*front**.57+.196*back**.67)*(1-fade(t/.35));
  const y=1.04-2.09*t-scoop+.03*skirt*sin(9*a+.8)+.01*sin(32*a)*fade((.23-t)*6);
  return [(x+fold+extra)*s,y,(z+fold+extra)*c,1-.095*shirred-.055*bell(t-.38,.03)-.08*bell(t-.65,.03)-.08*bell(t,.04)];
}
// Open neck, smocked waist and flared peplum with a double sewn hem.
panel(256,95,(u,v)=>torso((u-.5)*TAU,v),0,93,45);
for(const t of [.38,.661,.927,.99])panel(162,4,(u,v)=>torso((u-.5)*TAU,t+v*.009,.005+.003*sin(PI*v)),2,120,1);
panel(212,12,(u,v)=>{
  const p=torso((u-.5)*TAU,.94+v*.06,.014+.01*sin(u*TAU*50)*v);
  p[1]-=v*(.048+.012*sin(u*TAU*50));return p;
},1,86,2);
for(const side of [-1,1]){
  // Dropped shoulder, puff, gathered cuff and scalloped sleeve edge.
  const sleeve=(u,v,offset=0)=>{
    const a=TAU*u,t=PI*v, f=sin(t)**.63, pleat=sin(18*a+.7*sin(6*v+3*a));
    const r=.117+.111*f+.023*pleat*(.35+.65*abs(cos(t)))+.013*sin(a*7+2*v)+offset;
    const cx=.598+.238*v;
    return [side*(cx+r*.94*sin(a)),1.035-.706*v+.11*f+.049*sin(a)*v,
      (r+.04)*cos(a)-.026*v,.96-.15*v**5];
  };
  panel(92,41,(u,v)=>sleeve(u,v));
  panel(104,13,(u,v)=>{
    let p=sleeve(u,.963+.037*v,.006+.026*v+.014*v*sin(34*TAU*u));
    p[1]-=.09*v+.012*sin(31*TAU*u)*v;return p
  },1,34,2);
  panel(92,4,(u,v)=>sleeve(u,.945+.042*v,.014+.009*sin(PI*v)),2,52,1);
  for(const [pos,width] of [[.50,.095],[.995,.067]]){
    panel(12,66,(u,v)=>{
      let a=side*(pos+(u-.5)*width*2+.012*sin(32*PI*v)*cos(u*PI));
      return torso(a,v*.399,.021+.007*cos(u*PI*4)+.006*sin(26*PI*v));
    },1,3,15);
  }
  // Shoulder bridge, from the gathered front to the back of the blouse.
  panel(14,40,(u,v)=>{
    const a=v*PI;
    return [side*(.48+.115*u+.008*sin(48*a)),.664+.392*sin(a)+.09*v,.303*cos(a),1];
  },1,4,26);
}
// Pleated lace along the square scoop. Slender satin thread through its eyelets.
panel(230,11,(u,v)=>{
  const a=(u-.5)*TAU,flute=cos(46*a),p=torso(a,.036*(1-v),.016+.016*flute*v);
  p[1]+=v*(.041+.02*flute);return p;
},1,84,3);
panel(186,5,(u,v)=>torso((u-.5)*TAU,.012+.017*v,.022+.016*cos(44*TAU*u)),2);
panel(8,84,(u,v)=>torso((u-.5)*.133,v,.025+.008*sin(u*PI)),2,1,52);
for(let k=0;k<7;k++){
  const p=torso(0,.119+.128*k,.044);
  panel(16,9,(u,v)=>[p[0]+.022*sin(TAU*u)*sin(v*PI),p[1]+.022*cos(PI*v),p[2]+.014*cos(TAU*u)*sin(PI*v)],3);
}
const knot=torso(0,.012,.082);
for(const side of [-1,1]){
  panel(56,6,(u,v)=>{
    const a=u*TAU;
    return [side*(.148*(1-cos(a))+.012*sin(a)),knot[1]+.069*sin(a)+.015*cos(2*a)+.041*(v-.5)*cos(a*.5),
    knot[2]+.067*sin(a)+.05*(1-cos(a))+.018*(v-.5)*sin(a*.5)];
  },2);
  panel(10,58,(u,v)=>{
    const p=torso(0,.011+v*(side===1?.45:.392),.074);
    return [side*(.048+.038*sin(6*v)+.036*v)+.031*(u-.5),p[1]-.04*v,p[2]+.034*v+.019*sin(12*v+side)+.009*cos(PI*u)];
  },2);
}
panel(22,10,(u,v)=>[.045*cos(TAU*u)*sin(v*PI),knot[1]+.034*cos(PI*v),knot[2]+.018+.047*sin(TAU*u)*sin(v*PI)],2);
canvas.dataset.vertices=coords.length/10;canvas.dataset.triangles=idx.length/3;

canvas.width=canvas.height=960;
let yaw=-.15,pitch=.03,frame=0;
const gl=canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true});
let render,release;
if(gl){
  const program=gl.createProgram(),buffers=[];
  function shader(type,src){
    const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);gl.deleteShader(s);
  }
  shader(gl.VERTEX_SHADER,`
    attribute vec3 pos,normal;
    attribute vec4 cloth;
    uniform vec2 turn;
    varying vec3 n;
    varying vec4 fabric;
    vec3 spin(vec3 p){
      vec2 a=cos(turn),b=sin(turn);
      vec3 q=vec3(a.x*p.x+b.x*p.z,p.y,a.x*p.z-b.x*p.x);
      return vec3(q.x,q.y*a.y-q.z*b.y,q.z*a.y+q.y*b.y);
    }
    void main(){
      vec3 p=spin(pos);
      gl_Position=vec4(p.xy*.808,-p.z*.46,1.-p.z*.12);
      n=spin(normal);fabric=cloth;
    }`);
  shader(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying vec3 n;
    varying vec4 fabric;
    void main(){
      vec3 N=normalize(n);
      if(N.z<0.)N=-N;
      float light=dot(N,normalize(vec3(-.42,.61,.73)));
      float gloss=max(0.,dot(N,normalize(vec3(-.28,.23,1.))));
      float value=(.61+.33*light+.035*pow(gloss,8.))*fabric.w;
      vec2 uv=fabric.xy;
      if(fabric.z<.5){
        value+=.013*cos(uv.y*31.4)*sin(uv.x*31.4);
        vec2 cell=fract(uv*.48)-.5;
        float d=length(abs(cell)-.096);
        if(d<.049)discard;
        value+=.05*(1.-smoothstep(.07,.115,d));
      }else if(fabric.z<1.5){
        vec2 q=abs(fract(uv)-.5);
        float d=min(length(q),length(q-.21));
        if(d<.121)discard;
        value+=.057+.08*cos(d*29.);
      }else if(fabric.z<2.5){
        value+=.12*pow(gloss,13.)+.01*cos(uv.x*84.);
      }else{
        value+=.34*pow(gloss,88.)+.14*pow(1.-N.z,2.);
      }
      vec3 pearl=mix(vec3(.44,.282,.345),vec3(1.,.99,.96),clamp(value*1.17-.085,.0,1.));
      gl_FragColor=vec4(pearl,1.);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  function upload(target,data){
    const b=gl.createBuffer();buffers.push(b);gl.bindBuffer(target,b);gl.bufferData(target,data,gl.STATIC_DRAW);
  }
  upload(gl.ARRAY_BUFFER,new Float32Array(coords));
  upload(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx));
  for(const [attr,size,offset] of [['pos',3,0],['normal',3,12],['cloth',4,24]]){
    const loc=gl.getAttribLocation(program,attr);
    gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,40,offset);
  }
  const angle=gl.getUniformLocation(program,'turn');
  gl.enable(gl.DEPTH_TEST);
  render=()=>{
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(angle,yaw,pitch);
    gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0);
  };
  release=()=>{buffers.forEach(b=>gl.deleteBuffer(b));gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext()};
}else{
  // Draw the same garment geometry on devices without WebGL.
  const size=canvas.width=canvas.height=512,ctx=canvas.getContext('2d');
  const pixels=ctx.createImageData(size,size),depth=new Float32Array(size*size);
  const v=new Float32Array(coords.length/10*4);
  render=()=>{
    const a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch);
    depth.fill(-9);pixels.data.fill(0);
    for(let i=0,j=0;i<coords.length;i+=10,j+=4){
      const [x,y,z,X,Y,Z]=coords.slice(i,i+6),q=a*z-b*x,n=a*Z-b*X;
      const h=c*q+d*y,r=size*.404/(1-.12*h);
      v[j]=size*.5+(a*x+b*z)*r;v[j+1]=size*.5-(c*y-d*q)*r;v[j+2]=h;
      v[j+3]=min(1,(.63+.32*Math.sign(c*n+d*Y)*(-.42*(a*X+b*Z)+.61*(c*Y-d*n)+.73*(c*n+d*Y)))*coords[i+9]);
    }
    for(let i=0;i<idx.length;i+=3){
      const u=idx[i]*4,s=idx[i+1]*4,t=idx[i+2]*4;
      const x=v[u],y=v[u+1],ax=v[s]-x,ay=v[s+1]-y,bx=v[t]-x,by=v[t+1]-y,det=ax*by-bx*ay;
      if(abs(det)<.00001)continue;
      for(let j=max(0,Math.ceil(y+min(ay,by,0)));j<=min(size-1,y+max(ay,by,0));j++){
        for(let k=max(0,Math.ceil(x+min(ax,bx,0)));k<=min(size-1,x+max(ax,bx,0));k++){
          const f=((k-x)*by-(j-y)*bx)/det,g=((j-y)*ax-(k-x)*ay)/det,l=1-f-g;
          if(f<0||g<0||l<0)continue;
          const z=l*v[u+2]+f*v[s+2]+g*v[t+2],off=j*size+k;
          if(depth[off]>=z)continue;
          depth[off]=z;
          const val=l*v[u+3]+f*v[s+3]+g*v[t+3];
          pixels.data[4*off]=108+val*157;pixels.data[4*off+1]=69+val*189;
          pixels.data[4*off+2]=79+val*170;pixels.data[4*off+3]=255;
        }
      }
    }
    ctx.putImageData(pixels,0,0);
  };
}
function rotate(dx,dy){
  yaw+=dx;pitch=min(1.28,max(-1.28,pitch+dy));
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;render()});
}
canvas.onkeydown=e=>{
  const dir={ArrowLeft:[-.24,0],ArrowRight:[.24,0],ArrowUp:[0,-.14],ArrowDown:[0,.14]}[e.key];
  if(dir){e.preventDefault();rotate(...dir)}
};
render();
return {rotate,dispose(){cancelAnimationFrame(frame);release?.()}};
};
