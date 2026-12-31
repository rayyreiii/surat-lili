// Plays part of a YouTube video through the official player and behaves like an <audio> element.
// There is one player for the whole visit. It is mounted once, outside the pages, and never rebuilt,
// so the music carries on while the pages change. A finished part starts again from its beginning.
// Each track is {youtube, from, to}, with the times in seconds.
'use strict';
window.songPlayer=(()=>{
const bus=new EventTarget(),emit=name=>bus.dispatchEvent(new Event(name));
let api,player=null,frame=null,ready=false,connecting=false,track=null,loaded=null;
let wanted=false,state=-1,at=0,fresh=false,late=0,poll,guard,patience;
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
  if(frame)return;
  frame=document.createElement('iframe');
  const q=new URLSearchParams({enablejsapi:1,playsinline:1,rel:0,start:track.from});
  if(/^http/.test(location.origin))q.set('origin',location.origin);
  frame.title='Video lagu dari YouTube';frame.allow='autoplay; encrypted-media; picture-in-picture';
  // YouTube refuses to play when it cannot see which site it is on.
  frame.referrerPolicy='strict-origin-when-cross-origin';
  frame.src='https://www.youtube-nocookie.com/embed/'+track.youtube+'?'+q;
  place.prepend(frame);
  connect();
}
function connect(){
  if(connecting||ready)return;
  connecting=true;
  getApi().then(YT=>{
    player=player||new YT.Player(frame,{events:{
      onReady(){ready=true;connecting=false;clearTimeout(patience);if(wanted)start();},
      onStateChange(e){changed(e.data);},
      onAutoplayBlocked(){if(wanted){clearTimeout(guard);emit('blocked');}},
      onError(){if(wanted)failed();}
    }});
  }).catch(()=>{connecting=false;if(wanted)failed();});
}
function failed(){clearTimeout(guard);clearTimeout(patience);clearInterval(poll);wanted=false;state=-1;loaded=null;emit('error');}
function start(){
  if(loaded!==track){
    loaded=track;fresh=true;late=0;
    player.loadVideoById({videoId:track.youtube,startSeconds:track.from+at});
  }else player.playVideo();
  // Usually an advert from YouTube, which comes before the song.
  clearTimeout(guard);guard=setTimeout(()=>{if(wanted&&state!==1)emit('slow');},3500);
}
function changed(next){
  if(fresh&&(next===0||next===2))return;
  if(next===1){fresh=false;wanted=true;clearTimeout(guard);clearInterval(poll);poll=setInterval(tick,250);}
  if(next===2){wanted=false;clearInterval(poll);}
  if(next===0)return again();
  state=next;
  emit(next===1?'play':'pause');
}
function tick(){
  if(!ready||fresh||player.getVideoData?.().video_id!==track.youtube)return;
  const now=player.getCurrentTime();
  if(now<track.from-1.5)return player.seekTo(track.from,true);
  // Two readings in a row, because the first one can still belong to the song before.
  late=now>=track.to-.2?late+1:0;
  if(late>1)return again();
  if(!late){at=Math.max(0,now-track.from);emit('timeupdate');}
}
function again(){late=0;at=0;player.seekTo(track.from,true);player.playVideo();emit('timeupdate');}

return {
  addEventListener:(...a)=>bus.addEventListener(...a),mount,
  get paused(){return !(state===1||state===3&&wanted&&!fresh);},
  get waiting(){return wanted&&state!==1;},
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
  play(){
    wanted=true;emit('play');
    if(ready)return start();
    connect();clearTimeout(patience);patience=setTimeout(()=>{if(wanted&&!ready)failed();},20000);
  },
  pause(){wanted=false;clearTimeout(guard);clearTimeout(patience);if(ready)player.pauseVideo();emit('pause');}
};
})();
