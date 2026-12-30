// Tiny squares of light stay on the roof after each launch.
(() => {
  const tau=2*Math.PI, {sin,cos}=Math;
  function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);}
  function lily(canvas){window.paintLily(canvas,Number(canvas.dataset.lily)||0);}
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function launch(x,y,small=false,instant=false){
    if(reduce.matches)return;
    const canvas=document.createElement('canvas');
    canvas.className='fire-trail';
    const width=canvas.width=innerWidth,height=canvas.height=innerHeight;
    document.body.append(canvas);
    const g=canvas.getContext('2d'),seed=random(12093),start=performance.now();
    const lines=Array.from({length:small?22:116},(_,i)=>({
      a:tau*seed(),d:seed()*(small?45:Math.min(width*.24,166)),speed:.68+.44*seed(),
      col:['#ffd6af','#ff6484','#fff7c9','#ffafcf'][i%4]
    }));
    const lift=instant?0:small?230:450;
    function plot(time){
      if(!canvas.isConnected)return;
      const t=time-start;
      g.clearRect(0,0,width,height);
      if(t<lift){
        g.beginPath();g.moveTo(x,height-60);
        for(let i=0;i<=t;i+=6){
          const u=i/lift;
          g.lineTo(x+sin(u*Math.PI)*12,y+(height-60-y)*(1-u));
        }
        g.strokeStyle='#779676aa';g.lineWidth=.75;g.stroke();
        for(let i=0;i<36;i++){
          const s=Math.max(0,(t-i*3)/lift);
          g.globalAlpha=1-i/36;
          g.fillStyle=i%2?'#fff7d7':'#ffc578';
          g.fillRect(x+sin(s*Math.PI)*12+seed()*3,y+(height-60-y)*(1-s),i===0?4:1.5,3);
        }
      }else{
        const v=(t-lift)/(small?510:1000);
        for(const ray of lines){
          const p=Math.min(1,v/ray.speed);
          const r=ray.d*(1-(1-p)**3);
          g.globalAlpha=1-p;
          g.fillStyle=ray.col;
          g.fillRect(x+r*cos(ray.a),y+r*sin(ray.a)+p*p*34,1.75,1.75);
        }
      }
      if(t<lift+(small?520:1080))requestAnimationFrame(plot);else canvas.remove();
    }
    requestAnimationFrame(plot);
    return canvas;
  }
  function trail(page){
    let prev=0;
    page.addEventListener('pointermove',e=>{
      if(reduce.matches||performance.now()-prev<35)return;
      prev=performance.now();
      for(let j=0;j<3;j++){
        const el=document.createElement('i');el.className='tracing';
        el.style.left=e.clientX+'px';el.style.top=e.clientY+'px';page.append(el);
        const x=Math.random()*48-24,y=Math.random()*43+4;
        el.animate([{opacity:1},{opacity:0,transform:'translate('+x+'px,'+y+'px)'}],{duration:1200}).onfinish=()=>el.remove();
      }
    });
  }
  function year(span){
    const r=span.getBoundingClientRect(),field=document.createElement('canvas');
    field.className='fire-trail';field.width=innerWidth;field.height=innerHeight;
    document.body.append(field);
    const g=field.getContext('2d'),start=performance.now();
    function paint(t){
      if(!field.isConnected)return;
      const u=(t-start)/1100;
      g.clearRect(0,0,field.width,field.height);
      for(let i=0;i<40;i++){
        const v=u-i*.007;
        if(v<0||v>1)continue;
        g.fillStyle=i%2?'#ffcc98':'#fff2d2';
        g.globalAlpha=1-i/40;
        g.fillRect(r.left+v*r.width+Math.random()*6,r.top+r.height*.58+sin(v*21)*5+(Math.random()-.5)*i,1.6,1.6);
      }
      if(u<1.35)requestAnimationFrame(paint);else field.remove();
    }
    requestAnimationFrame(paint);
  }
  window.rooftopLight={lily,launch,trail,year};
})();
