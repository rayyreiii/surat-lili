// The New Year letter writes itself, line by line, under the shadow of a hand.
// The original text is put back as soon as the writing ends, is skipped or the page changes.
'use strict';
window.writeLetter=(paper,{icon,onDone})=>{
const blocks=[...paper.querySelectorAll('h1,.body-copy,.signature')];
const originals=blocks.map(b=>b.innerHTML);
const perLetter=46,perSpace=34,longest=150000;
let raf,last=0,clock=0,pace=1,paused=false,ended=false,following=true,width=innerWidth,steps=[],lines=[];

const hand=document.createElement('div');
hand.className='ink-hand';hand.setAttribute('aria-hidden','true');
hand.innerHTML=`<svg viewBox="-20 -160 380 340"><path class="pen" d="M0 0 9-13 172-142Q188-146 187-128L28 5Z"/>
<path class="palm" d="M15 6C28-20 66-50 106-48C142-44 148-8 168 20C214 38 292 70 350 118L330 176C286 150 246 122 202 116C150 124 92 118 60 100C30 82 12 48 15 6Z"/></svg>`;
const bar=document.createElement('div');
bar.className='ink-bar';
bar.innerHTML=`<button type="button" class="ink-pause">Jeda</button><button type="button" class="ink-skip">Baca langsung ${icon('next')}</button>`;
paper.classList.add('to-write');
paper.append(hand);paper.after(bar);

// Wrap what the browser already laid out, so line breaks and joined letters stay the same.
function split(block){
  const walker=document.createTreeWalker(block,NodeFilter.SHOW_TEXT),range=document.createRange(),rows=[''];
  const gap=parseFloat(getComputedStyle(block).lineHeight)/2;let top=null,node;
  while(node=walker.nextNode()){
    let i=0;
    for(const ch of node.data){
      if(ch==='\n'){rows.push('');top=null;i++;continue;}
      range.setStart(node,i);i+=ch.length;range.setEnd(node,i);
      const box=range.getClientRects()[0];
      if(box&&box.width&&ch.trim()){
        if(top!==null&&box.top-top>gap)rows.push('');
        top=box.top;
      }
      rows[rows.length-1]+=ch;
    }
  }
  block.replaceChildren(...rows.map(text=>{
    const row=document.createElement('span');row.className='ink-line';row.textContent=text.trim();return row;
  }));
  return [...block.children].filter(row=>row.textContent);
}
function plan(){
  lines=blocks.flatMap(split);
  let t=0,from=null;
  for(const row of lines){
    const text=row.firstChild,range=document.createRange(),all=row.getBoundingClientRect();
    const y=row.offsetTop+row.offsetHeight*.66,x=row.offsetLeft,w=row.offsetWidth;
    const rest=from?(y-from.y>row.offsetHeight*1.5?620:300):0;
    if(rest)steps.push({t,end:t+=rest,from,to:{x,y}});
    let at=0,i=0;
    for(const ch of text.data){
      range.setStart(text,0);range.setEnd(text,i+=ch.length);
      const next=Math.min(1,range.getBoundingClientRect().width/all.width);
      steps.push({t,end:t+=ch===' '?perSpace:perLetter,row,x,y,w,a:at,b:next,ch});
      if(/[.,!?…]/.test(ch))steps.push({t,end:t+=ch===','?130:240,from:{x:x+w*next,y},to:{x:x+w*next,y}});
      at=next;
    }
    from={x:x+w,y};
  }
  // A long letter is written faster, so it never takes more than two and a half minutes.
  pace=Math.max(1,t/longest);
}
function place(x,y){hand.firstElementChild.style.transform=`translate(${x}px,${y}px)`;}
let done=0;
function show(){
  while(done<steps.length&&steps[done].end<=clock){const s=steps[done++];if(s.row)s.row.style.setProperty('--ink',s.b);}
  const s=steps[done];if(!s)return;
  const p=Math.max(0,(clock-s.t)/(s.end-s.t));
  if(s.row){
    const ink=s.a+(s.b-s.a)*p,tall=/[A-Zbdfhklt]/.test(s.ch)?7:/[gjpqy]/.test(s.ch)?-5:3;
    s.row.style.setProperty('--ink',ink);
    place(s.x+s.w*ink,s.y-(s.ch===' '?2:Math.sin(p*Math.PI)*tall));
  }else{
    const e=p*p*(3-2*p);
    place(s.from.x+(s.to.x-s.from.x)*e,s.from.y+(s.to.y-s.from.y)*e);
  }
  follow(s.row?s.y:s.to.y);
}
// Keep the line being written in view until the reader scrolls on their own.
let target=null;
function follow(y){
  if(!following||y===target)return;
  target=y;
  const line=paper.getBoundingClientRect().top+y,floor=innerHeight-210;
  if(line>floor)scrollBy({top:line-innerHeight*.5,behavior:'smooth'});
}
const letGo=()=>{following=false;};
const scrollKeys=e=>{if(/^(Arrow|Page|Home|End)/.test(e.key))letGo();};
function tick(now){
  if(ended)return;
  if(!paused){clock+=Math.min(60,now-last)*pace;show();if(done>=steps.length)return finish();}
  last=now;raf=requestAnimationFrame(tick);
}
function resized(){if(innerWidth!==width)finish();}
function finish(quiet){
  if(ended)return;ended=true;
  cancelAnimationFrame(raf);
  removeEventListener('resize',resized);removeEventListener('wheel',letGo);removeEventListener('touchmove',letGo);removeEventListener('keydown',scrollKeys);
  const focused=bar.contains(document.activeElement);
  blocks.forEach((b,i)=>{b.innerHTML=originals[i];});
  paper.classList.remove('to-write','writing','ink-paused');bar.remove();
  hand.classList.add('away');setTimeout(()=>hand.remove(),500);
  if(quiet)return;
  if(focused)document.getElementById('stage')?.focus({preventScroll:true});
  onDone?.();
}
bar.querySelector('.ink-pause').onclick=e=>{
  paused=!paused;e.currentTarget.textContent=paused?'Lanjut':'Jeda';paper.classList.toggle('ink-paused',paused);
};
bar.querySelector('.ink-skip').onclick=()=>finish();
addEventListener('resize',resized);addEventListener('wheel',letGo,{passive:true});addEventListener('touchmove',letGo,{passive:true});addEventListener('keydown',scrollKeys);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// Measure only with the handwriting font in place, once the sheet has unfolded.
Promise.all([Promise.race([Promise.all([500,600].map(w=>document.fonts.load(w+' 26px Caveat'))).catch(()=>{}),wait(2500)]),wait(850)]).then(()=>{
  if(ended)return;
  plan();paper.classList.add('writing');show();
  last=performance.now();raf=requestAnimationFrame(tick);
});
return {destroy:()=>finish(true)};
};
