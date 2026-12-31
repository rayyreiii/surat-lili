// Plays part of a YouTube video through the official player and behaves like an <audio> element,
// so the song list, the headset button and the string between the cats can all share it.
// Each track is {youtube, from, to}, with the times in seconds.
'use strict';
window.songPlayer=(()=>{
const bus=new EventTarget(),emit=name=>bus.dispatchEvent(new Event(name));
let api,player=null,frame=null,slot=null,ready=false,track=null,loaded=null;
let wanted=false,state=-1,at=0,fresh=false,late=0,poll,guard;
const length=()=>track?track.to-track.from:0;

function getApi(){
  return api||(api=new Promise((done,fail)=>{
    if(window.YT?.Player)return done(window.YT);
    window.onYouTubeIframeAPIReady=()=>done(window.YT);
    const script=document.createElement('script');
    script.src='https://www.youtube.com/iframe_api';
    script.onerror=()=>{api=null;script.remove();fail(new Error('YouTube'));};
    document.head.append(script);
  }));
}
function mount(place){
  unmount();slot=place;
  const mine=frame=document.createElement('iframe');
  const q=new URLSearchParams({enablejsapi:1,playsinline:1,rel:0,start:track.from,end:track.to});
  if(/^http/.test(location.origin))q.set('origin',location.origin);
  mine.title='Video lagu dari YouTube';mine.allow='autoplay; encrypted-media; picture-in-picture';
  // YouTube refuses to play when it cannot see which site it is on.
  mine.referrerPolicy='strict-origin-when-cross-origin';
  mine.src='https://www.youtube-nocookie.com/embed/'+track.youtube+'?'+q;
  slot.prepend(mine);
  getApi().then(YT=>{
    if(frame!==mine)return;
    player=new YT.Player(mine,{events:{
      onReady(){if(frame!==mine)return;ready=true;if(wanted)start();},
      onStateChange(e){if(frame===mine)changed(e.data);},
      onAutoplayBlocked(){if(frame===mine&&wanted){clearTimeout(guard);emit('blocked');}},
      onError(){if(frame===mine&&wanted)failed();}
    }});
  }).catch(()=>{if(frame===mine&&wanted)failed();});
}
function unmount(){
  clearInterval(poll);clearTimeout(guard);
  const old=player;player=null;ready=false;loaded=null;wanted=false;fresh=false;state=-1;
  try{old?.destroy();}catch{}
  frame?.remove();frame=slot=null;
}
function failed(){clearTimeout(guard);wanted=false;state=-1;loaded=null;emit('error');}
function start(){
  if(loaded!==track){
    loaded=track;fresh=true;late=0;
    player.loadVideoById({videoId:track.youtube,startSeconds:track.from+at,endSeconds:track.to});
  }else player.playVideo();
  // Usually an advert from YouTube, which comes before the song.
  clearTimeout(guard);guard=setTimeout(()=>{if(wanted&&state!==1)emit('slow');},3500);
}
function changed(next){
  if(fresh&&(next===0||next===2))return;
  if(next===1){fresh=false;wanted=true;clearTimeout(guard);clearInterval(poll);poll=setInterval(tick,250);}
  if(next===2){wanted=false;clearInterval(poll);}
  state=next;
  if(next===0)return finish();
  emit(next===1?'play':'pause');
}
function tick(){
  if(!ready||fresh||player.getVideoData?.().video_id!==track.youtube)return;
  const now=player.getCurrentTime();
  if(now<track.from-1.5)return player.seekTo(track.from,true);
  // Two readings in a row, because the first one can still belong to the song before.
  late=now>=track.to-.2?late+1:0;
  if(late>1)return finish();
  if(!late){at=Math.max(0,now-track.from);emit('timeupdate');}
}
function finish(){clearInterval(poll);fresh=true;loaded=null;at=0;state=0;emit('ended');}

return {
  addEventListener:(...a)=>bus.addEventListener(...a),mount,unmount,
  get paused(){return !(state===1||state===3&&wanted&&!fresh);},
  get waiting(){return wanted&&state!==1;},
  get ended(){return state===0;},
  get duration(){return length();},
  get currentTime(){return at;},
  set currentTime(v){
    at=Math.max(0,Math.min(length()-1,v));
    if(ready&&loaded===track&&(state===1||state===2||state===3))player.seekTo(track.from+at,true);
    else loaded=null;
  },
  load(next){
    track=next;at=0;late=0;clearInterval(poll);
    if(state===1||state===3)player?.pauseVideo?.();
    state=-1;fresh=true;
  },
  play(){wanted=true;emit('play');if(ready)start();},
  pause(){wanted=false;clearTimeout(guard);if(ready)player.pauseVideo();emit('pause');}
};
})();
