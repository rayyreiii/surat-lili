(() => {
  'use strict';
  const c = window.letter;
  const words = c.words;
  const $ = id => document.getElementById(id);
  const stage = $('stage'), menu = $('contents'), audio = window.songPlayer;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const labels = ['Sampul', 'Happy New Year', 'Songs for You ♡', 'Favorite memories', 'Every universe', 'Surat maaf', 'A bouquet for you', 'Little things for you', 'My promise', 'Our Wishes for 2027 ♡', 'One question'];
  const scenes = ['cover', 'newYear', 'playlist', 'memories', 'universe', 'apology', 'bouquet', 'gifts', 'promise', 'wishes', 'choice'];
  let page = 0, memory = 0, song = 0, bloomed = false, transition = false;
  let answer = '', readingAgain = false;
  let ringShown = false, readingPromise = false;
  let portrait=-1, apologyOpen=false, orbitScene, giftScene, inkScene, letterWritten=false, wishesOpened=false;
  const viewed = new Set();
  const icons = {
    headset:'<path d="M3 15v-4a9 9 0 0 1 18 0v4M3 13h4v8H5a2 2 0 0 1-2-2ZM21 13h-4v8h2a2 2 0 0 0 2-2Z"/>',
    back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
    next: '<path d="m9 6 6 6-6 6"/>',
    heart: '<path d="M12 21S2.2 14.8 2.2 8.6c0-5.4 6.9-7.8 9.8-2.4 2.9-5.4 9.8-3 9.8 2.4C21.8 14.8 12 21 12 21Z"/>',
    expand: '<path d="M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6"/>',
    cross: '<path d="m6 6 12 12M6 18 18 6"/>',
    pause: '<path stroke="none" fill="currentColor" d="M6 4h4v16H6zm8 0h4v16h-4z"/>',
    play: '<path stroke="none" fill="currentColor" d="M6.3 4.2q0-1.6 1.5-.8l12.1 7.8q1.2.8 0 1.6L7.8 20.6q-1.5.8-1.5-.8z"/>',
  };
  function icon(id, extra = '') {
    return `<svg class="icon ${extra}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${icons[id]}</svg>`;
  }
  const escape = s => String(s ?? '').replace(/[&<>"']/g, ch =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[ch]));
  const txt = s => escape(String(s ?? '').replaceAll('{name}', () => c.recipient).replaceAll('{from}', () => c.sender));
  const count = n => String(n).padStart(2, '0');
  const heading = s => `<h1>${txt(s)}</h1>`;
  function button(action, text, glyph = '', style = 'primary', a11y = '') {
    return `<button type="button" class="${style}" data-action="${action}" ${a11y ? 'aria-label="'+escape(a11y)+'"' : ''}>${text}${glyph ? icon(glyph) : ''}</button>`;
  }
  const times=['23.59','00.00','00.20','00.45','01.30','02.10','03.30','04.10','04.50','05.20','05.40'];
  const light=window.rooftopLight;
  let flowerScene,skipTimer,cancelIntro;
  function begin(){
    if(reduce.matches||!window.openingArt)return;
    cancelIntro=window.openingArt({stage,done(){cancelIntro=null;}});
  }
  function nav(label, action='next'){
    return `<div class="actions">${button('back','','back','back','Halaman sebelumnya')}${button(action,label)}</div>`;
  }
  const pair=pose=>window.rooftopPair?.(pose)||'';
  function cover(){
    return `<div class="salute">
      <p class="year">${txt(words.greeting)} <span>${txt(c.year)}</span></p>
      <h1>${txt(words.salutation)}<strong style="--length:${Math.max(6,(words.dear||c.recipient).length)}">${txt(words.dear||c.recipient)}</strong></h1>
      <p class="intro">${txt(c.coverNote)}</p>
    </div>
    <div class="rooftop"><div class="friends">${pair('sit')}
      <button type="button" class="fold" data-action="open" aria-label="Buka surat">
        <svg viewBox="0 0 68 48" aria-hidden="true">
        <path fill="#fff7eb" stroke="#271b29" stroke-width="2" d="M2 5L65 3L64 44L3 45Z"/>
        <path stroke="#acbfd7" d="M4 17L63 15M4 27L63 25M4 37L63 35"/>
        <path stroke="#d56475" d="M14 6L15 44"/><path fill="#f4decb" stroke="#7a5f65" d="M65 4L46 21H65Z"/>
        <path d="M20 16q5 -5 8 -1t6 -1l4 1m-18 11q5 -5 8 -1t12 -1l6 1" stroke="#5c4952" fill="none"/></svg>
      </button>
    </div></div>
    <div class="actions">${button('open',txt(words.open))}</div>`;
  }
  function letter(type){
    const note=c[type];
    return `<article class="paper ${note.text.length>900?'long':''}">
      ${heading(note.title)}
      ${type==='newYear'?keepsakes():''}
      <div class="body-copy">${txt(note.text).replace(/(\p{L}+)-\1\b/gu,'$1‑$1')}</div>
      <div class="signature">${note.closing?txt(note.closing):txt(words.signoff)+' '+txt(c.sender)}</div>
      </article>
      ${readingAgain?'<div class="actions">'+button('return','Kembali')+'</div>':
        nav(({newYear:txt(words.playlist),apology:'Bunga buat kamu',promise:'Harapan kita'})[type])}`;
  }
  function wishes(){
    const note=c.wishes,first=!wishesOpened;
    wishesOpened=true;
    // [kind, left %, size, seconds, delay, resting height %]
    const air=[['h',4,15,15,0,12],['p',93,9,18,2,18],['s',12,13,13,5,30],['h',88,12,17,7,42],['p',2,7,14,9,55],['s',96,12,16,4,63],['p',22,8,19,11,8],['h',70,13,16,13,10],['s',50,10,18,8,5],['p',80,7,15,14,74],['h',1,11,18,12,80],['s',35,11,15,1,88]];
    return `<div class="wish-air" aria-hidden="true">${air.map(([k,x,s,t,d,y])=>`<i class="${k}" style="--x:${x}%;--s:${s}px;--t:${t}s;--d:-${d}s;--y:${y}%"></i>`).join('')}</div>
      <div class="wish-head">${heading(note.title)}<p>${txt(note.intro)}</p></div>
      <div class="wish-sheet${first&&!reduce.matches?' unfolding':''}">
        <article class="wish-paper"><span class="pearls" aria-hidden="true"></span>
          <p class="wish-hello">${txt(note.greeting)}</p>
          <div class="wish-body">${note.text.split('\n\n').map(p=>'<p>'+txt(p)+'</p>').join('')}</div>
          <div class="wish-close"><span class="pearls" aria-hidden="true"></span><p>${txt(note.closing)}</p><p class="wish-sign">${txt(note.signature)}</p></div>
        </article><span class="wish-roll" aria-hidden="true"></span>
        ${bow()}${['one','two','three'].map((n,i)=>`<div class="wish-lily ${n}" aria-hidden="true"><canvas data-lily="${i}"></canvas></div>`).join('')}
      </div>
      <div class="wish-cats" aria-hidden="true">${pair('close')}</div>
      <p class="wish-made">${txt(note.made)}</p>
      <div class="actions wish-next">${button('back','','back','back','Halaman sebelumnya')}${button('next','<span>'+txt(note.next)+'</span><span class="heart-step">'+icon('next')+'</span>')}</div>`;
  }
  function renderPlaylist(){
    const link=/^https:\/\//i.test(c.playlistUrl)?`<a class="external" href="${escape(c.playlistUrl)}" target="_blank" rel="noopener noreferrer">Buka playlist ↗</a>`:'';
    return `<div class="songs">${heading(words.playlist)}<p class="intro">${txt(c.playlistNote)}</p>
    <div class="queue ${c.tracks.length>4?'many':''}">${c.tracks.map((track,i)=>`<button data-track="${i}" aria-pressed="${i===song}">
      <span>${txt(track.title)}</span><small>${txt(track.artist)}</small>${icon('play')}</button>`).join('')}</div>${link}</div>
    <div class="duet">${pair('listen')}<input id="seek" type="range" min="0" max="100" value="0" step="0.1" aria-label="Posisi lagu">
    <p><span id="elapsed">0:00</span> <span id="duration">0:00</span></p></div>
    ${nav('Kenangan kita')}`;
  }
  function fireworks(active,sky=false){
    return `<div class="fireworks ${sky?'scattered':''}">${c.memories.map((item,i)=>{
      const lit=sky||viewed.has(i)||i===active,tag=sky?'span':'button';
      const props=sky?'aria-hidden="true"':`data-memory="${i}" aria-current="${i===active}" aria-label="${i+1}. ${txt(item.title)}"`;
      return `<${tag} ${props} style="--height:${[29,63,19,48,10,58,22,53][i]}%;--i:${i}" class="ember ${lit?'lit':''}">
      ${lit?`<canvas data-lily="${i}" aria-hidden="true"></canvas>`:'<i></i>'}</${tag}>`;
    }).join('')}</div>`;
  }
  function bow(){
    const half=`<path d="M74 38Q50 57 37 99L55 90 65 103Q62 74 79 45" fill="#e992ab" stroke="#a94869" stroke-width="1.5"/>
    <path d="M75 38Q60 62 53 83" fill="none" stroke="#fff0e3" stroke-width="4"/>
    <path d="M73 32C50 2 10 -5 7 13C-3 75 49 46 75 44Z" fill="#ffb9c9" stroke="#a94869" stroke-width="1.8"/>
    <path d="M72 40Q12 13 13 36Q22 59 72 40" fill="#ac4669"/>
    <path d="M15 18Q22 1 54 20M19 33Q23 25 53 35" fill="none" stroke="#fff6ea" stroke-width="4" stroke-linecap="round"/>`;
    return `<svg class="ribbon" aria-hidden="true" viewBox="0 0 160 108">${half}<g transform="translate(160 0) scale(-1 1)">${half}</g><path d="M67 28Q79 19 93 28L94 48Q82 54 66 48Z" fill="#ff94b4" stroke="#ad365a" stroke-width="2"/><path d="M72 30Q77 26 84 29" fill="none" stroke="#fff6ea" stroke-width="3"/></svg>`;
  }
  function heartStep(action,label,arrow){
    return button(action,'',arrow,'heart-step',label);
  }
  function keepsakes(){
    return `<div class="year-pair">${c.prints.map((item,i)=>`<button type="button" class="taped" data-print="${i}" aria-label="Perbesar foto ${i+1}">${photo(item)||'<canvas data-lily="'+i+'"></canvas>'}</button>`).join('')}${bow()}</div>`;
  }
  function frameFor(item){
    return item.video?`<div class="movie-frame${item.portrait?' portrait':item.landscape?' wide':''}">
      <button type="button" class="print movie-card" data-action="watch" aria-label="${item.silent?'Perbesar video':'Perbesar video dan nyalakan suara'}">
        <span class="photo video-still" style="--ratio:${item.portrait?'4/5':item.landscape?'2/1':'1/1'}"></span>
        <span class="expand-movie">${icon('expand')}</span>
      </button>
      ${button('inline-play','','pause','movie-play','Jeda video')}
    </div>`:
    `<button class="print${item.landscape?' postcard':''}" data-action="enlarge" aria-label="Perbesar foto" ${item.photo?'':'disabled'}>
      ${item.photo?photo(item):'<canvas class="missing" data-lily="'+memory+'"></canvas>'}
      ${item.photo?'<span class="expand-movie">'+icon('expand')+'</span>':''}
    </button>`;
  }
  function displayPhoto(item){
    if(!item?.photo)return;
    const modal=document.createElement('dialog');
    modal.className='print-view';
    modal.setAttribute('aria-label','Foto');
    modal.innerHTML=photo(item)+button('close','','cross','plain','Tutup foto');
    document.body.append(modal);
    modal.onclose=()=>modal.remove();modal.onclick=()=>modal.close();modal.showModal();
  }
  function memories(){
    const item=c.memories[memory],n=c.memories.length;
    return `<div class="album-title">${heading(words.memories)}</div>
      <div class="entry scrapbook">
        <div class="mounted">${frameFor(item)}${bow()}
          <div class="scrap-lily"><canvas data-lily="${memory}"></canvas></div>
          <small>${count(memory+1)} / ${count(n)}</small>
        </div>
        ${c.showCaptions&&item.caption?'<p class="caption">'+txt(item.caption)+'</p>':''}
      </div>
      <div class="album-tabs">
        ${c.memories.map((m,i)=>`<button data-memory="${i}" aria-current="${i===memory}" aria-label="Kenangan ${i+1}">${icon('heart')}</button>`).join('')}
      </div>
      ${memory+1<n?button('next','Langsung ke duniamu','','skip'):''}
      ${memory+1<n?nav('Kenangan berikutnya','next-memory'):nav('Dunia kecilmu')}`;
  }
  function universe(){
    const focus=portrait>=0?c.portraits[portrait]:null;
    if(focus)return `<div class="portrait-focus">
      ${button('orbit','Kembali ke langit','','text-action')}
      <div class="portrait-mount">${frameFor(focus)}${bow()}</div>
      <div class="portrait-turn">${heartStep('portrait-prev','Sebelumnya','back')}<span>${count(portrait+1)} / ${count(c.portraits.length)}</span>${heartStep('portrait-next','Berikutnya','next')}</div>
      </div><h1 class="sr-only">${txt(c.sky.title)}</h1>${nav('Baca suratku')}`;
    return `<div class="orbit-head">${heading(c.sky.title)}<p>${txt(c.sky.text)}</p></div>
      <canvas class="orbit-sky" tabindex="0" aria-label="Geser untuk memutar foto atau ketuk lili untuk membaca panggilan"></canvas>
      <div class="orbit-foot">
        <div class="orbit-help"><p>Geser langitnya, ketuk foto atau lilinya.</p>
          <button data-action="see-portraits">${icon('play')} Foto &amp; video</button>
        </div>
        <div class="petal-note" hidden><button aria-label="Sebelumnya">${icon('back')}</button><div aria-live="polite"><h2></h2><p></p></div><button aria-label="Berikutnya">${icon('next')}</button></div>
        <button class="text-action" data-orbit>Dekati lilinya</button>
      </div>${nav('Baca suratku')}`;
  }
  function apology(){
    if(apologyOpen)return `<div class="opened-note">${bow()}${letter('apology')}</div>`;
    return `<div class="private-note">${heading(c.apology.title)}
      <div class="envelope-scene">
        ${cat('choice')}
        <button type="button" class="sealed-note" data-action="unseal" aria-label="Buka surat maaf">
        <span class="address">Untuk ${txt(c.recipient)}</span><span class="flap"></span>
        <span class="seal">${icon('heart')}</span></button>
      </div>
      <p>Ketuk segel hati kalau kamu siap baca.</p></div>${nav('Buka pelan-pelan','unseal')}`;
  }
  function choosePortrait(i){
    portrait=i<0?-1:i%c.portraits.length;draw();
  }
  function bouquet(){
    return `<div class="bouquet-head">${heading(words.bouquet)}
      <p class="intro">${txt(c.flowers)}</p></div>
      <div class="bouquet-art"><canvas id="florist" tabindex="0" role="button" aria-label="Buket lili. Geser untuk memutar, ketuk bunga untuk mendekat."></canvas>
      ${bloomed?'':fireworks(-1,true)}</div>
      <p id="flower-focus" aria-live="polite">${bloomed?'Geser untuk memutar · ketuk satu lili':'Geser untuk memutar · ketuk agar mekar'}</p>
      ${bloomed?nav('Buka hadiahmu'):nav('Mekarkan lili','bloom')}`;
  }
  function gifts(){
    return window.giftRoom.render(txt,c)+button('next','Langsung ke janjiku','','skip')+nav('','gift-step');
  }
  function photo(item) {
    if (item.photo) {
      const [x,y,zoom] = item.frame || [50,50,100];
      return `<span class="photo framed" style="--x:${+x}%;--y:${+y}%;--zoom:${zoom/100}"><img src="${escape(item.photo)}" draggable="false" alt=""></span>`;
    }
    return '';
  }
  const clock = seconds => isFinite(seconds) ?
    Math.floor(seconds / 60) + ':' + count(Math.floor(seconds % 60)) : '0:00';

  // Keep the same decoder and playhead when the viewer opens the larger player.
  const movie=$('movie'), clip=$('clip');
  let resumePlaylist=false, activeFilm=null;
  let music, songVideo, musicStarted=false, musicPeek=false;
  $('close-movie').innerHTML=icon('cross');
  function updateFilmButton(){
    if(!activeFilm)return;
    const {toggle,paused,blocked}=activeFilm;
    const play=paused||blocked;
    toggle.innerHTML=icon(play?'play':'pause');
    toggle.setAttribute('aria-label',play?'Putar video':'Jeda video');
  }
  function syncFilm(){
    const film=activeFilm;
    if(!film)return;
    const expanded=movie.open;
    if(document.hidden||(!expanded&&(!film.visible||film.paused||menu.open))){
      clip.pause();return;
    }
    clip.play().then(()=>{
      if(film===activeFilm){film.blocked=false;updateFilmButton();}
    }).catch(err=>{
      if(err.name==='AbortError'||film!==activeFilm)return;
      if(movie.open){
        if(clip.error)$('movie-error').hidden=false;
      }else{
        film.blocked=true;updateFilmButton();
      }
    });
  }
  function toggleFilm(){
    const film=activeFilm;
    if(!film)return;
    film.paused=!(film.paused||film.blocked);
    film.blocked=false;updateFilmButton();syncFilm();
  }
  function mountFilm(panel,item){
    const slot=panel.querySelector('.video-still');
    if(!slot)return;
    const film=activeFilm={item,slot,toggle:panel.querySelector('.movie-play'),visible:false,paused:false,blocked:false};
    clip.muted=true;clip.defaultMuted=true;clip.loop=true;clip.controls=false;
    clip.playsInline=true;clip.autoplay=false;clip.preload='auto';
    slot.append(clip);
    film.observer=new IntersectionObserver(rows=>{
      if(activeFilm!==film)return;
      film.visible=rows[rows.length-1].isIntersecting;
      if(!movie.open)syncFilm();
    },{threshold:0});
    film.observer.observe(slot);
    clip.onloadedmetadata=()=>{
      if(clip.videoWidth&&clip.videoHeight)slot.style.setProperty('--ratio',clip.videoWidth+'/'+clip.videoHeight);
    };
    clip.onerror=()=>{
      if(activeFilm!==film)return;
      if(movie.open)$('movie-error').hidden=false;
      film.blocked=true;updateFilmButton();
    };
    if(item.photo)clip.poster=item.photo;
    clip.src=item.video;
    syncFilm();
  }
  function releaseFilm(){
    const film=activeFilm;
    if(!film)return;
    activeFilm=null;film.observer.disconnect();
    clip.pause();clip.onloadedmetadata=clip.onerror=null;
    clip.removeAttribute('src');clip.removeAttribute('poster');clip.load();
    $('movie-error').before(clip);
  }
  function watch() {
    if (!activeFilm || movie.open) return;
    // The song goes on, so the film stays quiet until its own sound is switched on.
    const audible=!activeFilm.item.silent&&!musicOn();
    resumePlaylist=false;
    $('movie-error').hidden=!clip.error;
    $('movie-title').innerHTML=txt(activeFilm.item.title);
    $('movie-error').before(clip);
    movie.showModal();
    clip.controls=true;clip.loop=false;clip.muted=!audible;
    if(clip.ended)clip.currentTime=0;
    syncFilm();
  }
  clip.addEventListener('volumechange',()=>{
    if(!movie.open)return;
    if(!clip.muted&&musicOn()){resumePlaylist=true;audio.pause();}
    else if(clip.muted&&resumePlaylist){resumePlaylist=false;play();}
  });
  function stopMovie() {
    if (movie.open || !activeFilm || clip.parentElement!==movie) return;
    clip.muted=true;clip.controls=false;clip.loop=true;
    activeFilm.slot.append(clip);
    if(clip.ended)clip.currentTime=0;
    syncFilm();
    if (resumePlaylist) play();
    resumePlaylist=false;
  }
  document.addEventListener('visibilitychange',()=>{
    if(!movie.open)syncFilm();
  });
  menu.addEventListener('close',syncFilm);
  function closeMovie() {
    movie.close();
    stopMovie();
  }
  $('close-movie').onclick=closeMovie;
  movie.addEventListener('close',stopMovie);
  movie.addEventListener('cancel',e=>{
    e.preventDefault();
    closeMovie();
  });
  function onBackdrop(e) {
    const rect=e.currentTarget.getBoundingClientRect();
    return e.target===e.currentTarget && (e.clientX<rect.left || e.clientX>rect.right ||
      e.clientY<rect.top || e.clientY>rect.bottom);
  }
  movie.onclick=e=>{
    if(onBackdrop(e)) closeMovie();
  };
  function promisePage(){
    if(readingPromise || readingAgain) return letter('promise') +
      (readingAgain ? '' : button('show-box','Lihat cincinnya','','text-action ring-note'));
    return `${heading(c.promise.title)}
      <div class="ring-scene${ringShown?' open-box':''}">
        ${button('inspect-ring','Lihat lebih dekat','expand','inspect-ring')}
        <button type="button" class="jewel-box" data-action="unbox" aria-label="${ringShown?'Cincin hati merah muda. Ketuk untuk menutup kotak':'Buka kotak cincin'}" aria-expanded="${ringShown}">${window.promiseBox()}</button>
        <p class="ring-hint" aria-live="polite">${txt(ringShown?c.promise.reveal:c.promise.hint)}</p>
      </div>${ringShown?nav('Baca janjiku','read-promise'):nav('Buka kotaknya','unbox')}`;
  }
  function inspectRing(){
    if(!ringShown)return;
    const modal=document.createElement('dialog');
    modal.className='ring-view open-box';
    modal.setAttribute('aria-label','Cincin hati merah muda');
    const jewel=stage.querySelector('.jewel').cloneNode(true);
    for(const part of [...jewel.children])if(!part.matches('defs,.ring-rise'))part.remove();
    jewel.setAttribute('viewBox','75 65 330 262');
    jewel.querySelector('#rb-heart').id='detail-heart';
    jewel.querySelector('#rb-cut').id='detail-cut';
    for(const use of jewel.querySelectorAll('use'))use.setAttribute('href','#detail-heart');
    for(const part of jewel.querySelectorAll('[clip-path="url(#rb-cut)"]'))part.setAttribute('clip-path','url(#detail-cut)');
    modal.innerHTML='<p>Geser untuk melihat kilaunya.</p>'+button('close','Kembali','cross','text-action');
    modal.prepend(jewel);document.body.append(modal);window.ringDepth?.(modal,{turn:true});
    modal.onclose=()=>modal.remove();modal.onclick=e=>{if(modal.dataset.moved&&!e.target.closest('button')){delete modal.dataset.moved;return;}modal.close();};modal.showModal();
  }
  function unbox(){
    const panel=stage.querySelector('.ring-scene'), box=panel.querySelector('.jewel-box');
    ringShown=!ringShown;
    panel.classList.toggle('open-box',ringShown);
    panel.classList.toggle('unwrapping',ringShown);
    // Keep a backgrounded tab from leaving the ring between animation frames.
    clearTimeout(panel.revealTimer);
    if(ringShown) panel.revealTimer=setTimeout(()=>panel.classList.remove('unwrapping'),2350);
    box.setAttribute('aria-expanded',ringShown);
    box.setAttribute('aria-label',ringShown?'Cincin hati merah muda. Ketuk untuk menutup kotak':'Buka kotak cincin');
    panel.querySelector('.ring-hint').innerHTML=txt(ringShown?c.promise.reveal:c.promise.hint);
    const action=stage.querySelector('.actions .primary');
    action.textContent=ringShown?'Baca janjiku':'Buka kotaknya';
    action.dataset.action=ringShown?'read-promise':'unbox';
  }
  stage.addEventListener('pointermove',e=>{
    const box=e.target.closest('.open-box .jewel-box');
    if(!box || reduce.matches)return;
    const bounds=box.getBoundingClientRect();
    box.style.setProperty('--shine',(e.clientX-bounds.x)/bounds.width*200+'px');
  });
  function cat(pose) {
    const state = {choice:'memegang pita',yes:'terharu memeluk bunga lili',time:'tenang ditemani bunga lili'};
    return `<button type="button" class="cat ${pose}" data-action="pet" aria-label="Elus anak kucing yang ${state[pose]}">${window.inkKitten(pose)}</button>`;
  }
  function decision(){
    const pose=answer||'choice';
    const friends=pair(answer==='yes'?'close':'sit');
    const actions=answer?`<div class="actions ending-actions">${button('revisit','Baca lagi janjiku')}${button('reset','Dari awal','','reset')}</div>`:
      `<div class="options">${button('yes',txt(words.yes),'','reply')}${button('time',txt(words.time),'','reply')}</div>
      <div class="actions">${button('back','','back','back','Kembali')}</div>`;
    return `<div class="morning-copy">${heading(answer?c[answer].title:c.question)}
      ${answer?'<div class="ending-message">'+txt(c[answer].text)+'</div>':''}</div>
      <div class="morning-rail"><div class="turn">${answer?'':'<span class="solo">'+pair('solo')+'</span>'}${cat(pose)}</div>
      ${answer?'<div class="both">'+friends+'</div>':''}</div>${actions}`;
  }
  function launchMemory(){
    if(reduce.matches)return;
    const current=stage.querySelector('.scrap-lily');
    const rect=current.querySelector('canvas').getBoundingClientRect();
    light.launch(rect.x+rect.width/2,rect.y+rect.height/2);
  }
  function finishOpen(){
    transition=false;clearTimeout(skipTimer);
    document.querySelectorAll('.fire-trail').forEach(e=>e.remove());
    $('chapters').disabled=false;
    stage.classList.remove('opening');
    move(1);
  }
  function startNight(){
    if(reduce.matches)return move(1);
    transition=true;
    $('chapters').disabled=true;
    $('chapters').querySelector('span').textContent=times[1];
    stage.classList.add('opening');
    light.year(stage.querySelector('.year span'));
    skipTimer=setTimeout(finishOpen,1600);
  }
  const renderers={cover,playlist:renderPlaylist,memories,bouquet,gifts,choice:decision,
    newYear:()=>letter('newYear'),universe,apology,promise:promisePage,wishes};
  function draw(focus=true){
    releaseFilm();orbitScene?.destroy();orbitScene=null;
    giftScene?.destroy();giftScene=null;
    inkScene?.destroy();inkScene=null;
    cancelIntro?.();cancelIntro=null;
    clearTimeout(skipTimer);transition=false;$('chapters').disabled=false;stage.classList.remove('opening');
    document.querySelectorAll('.fire-trail').forEach(n=>n.remove());
    flowerScene?.destroy();flowerScene=null;
    const scene=scenes[page];
    if(page===3)viewed.add(memory);
    if(page===1||page===3){
      const warm=()=>{if(page>=1&&page<=4)window.prepareFlorist(c.memories.length+1);};
      if(window.requestIdleCallback)window.requestIdleCallback(warm);else setTimeout(warm,850);
    }
    document.body.dataset.scene=scene;
    document.body.dataset.reading=readingPromise&&page===8?'yes':'no';
    document.body.classList.toggle('answered',Boolean(answer)&&page===10);
    $('chapters').innerHTML='<span>'+times[page]+'</span>'+icon('next');
    $('chapters').setAttribute('aria-label',times[page]+' · Daftar halaman');
    const el=document.createElement('section');
    el.className='page '+scene+(answer&&page===10?' answered':'');
    el.innerHTML=renderers[scene]();
    if(page===10&&c.question.length>25)el.querySelector('h1').classList.add('extended');
    stage.replaceChildren(el);
    document.title=page===0?words.salutation+' '+(words.dear||c.recipient):labels[page]+' · '+c.year;
    updatePlayback();
    openMusic(false);
    if(page===2){audio.mount(songVideo);el.classList.toggle('with-video',musicStarted);}
    if(focus){
      window.scrollTo(0,0);stage.focus({preventScroll:true});
      $('announcement').textContent=el.querySelector('h1').textContent;
    }
    el.querySelectorAll('[data-lily]').forEach(light.lily);
    if(page===1||(page===8&&readingPromise)){
      const paper=el.querySelector('.paper');
      if(paper?.offsetHeight>1280)paper.classList.add('long');
    }
    if(page===1){
      light.trail(el);
      if(!letterWritten&&!reduce.matches)inkScene=window.writeLetter?.(el.querySelector('.paper'),{icon,onDone(){letterWritten=true;}});
    }
    if(page===3){
      mountFilm(el,c.memories[memory]);
      launchMemory();
    }
    if(scene==='universe'){
      if(portrait>=0)mountFilm(el,c.portraits[portrait]);
      else orbitScene=window.mountUniverse(el,c,choosePortrait);
    }
    if(page===6){
      flowerScene=window.mountFlorist($('florist'),{total:c.memories.length+1,opened:bloomed,reduced:reduce.matches,
        onTap:bloom,onSelect:i=>{
          if($('flower-focus'))$('flower-focus').innerHTML=i<0?'Geser untuk memutar · ketuk satu lili':txt(i===c.memories.length?c.promise.title:c.memories[i]?.title);
        }});
    }
    if(scene==='gifts')giftScene=window.giftRoom.mount(el,{c,txt,icon,reduced:reduce.matches,
      onNext:()=>move(page+1),announce:text=>$('announcement').textContent=text});
    if(page===8&&!readingPromise){installLid(el);window.ringDepth?.(el.querySelector('.jewel-box'));}
  }
  function installLid(el){
    const box=el.querySelector('.jewel-box');
    if(!box)return;
    let start,progress=0;
    box.onpointerdown=e=>{if(!ringShown){start=e.clientY;box.setPointerCapture(e.pointerId);}};
    box.onpointermove=e=>{
      if(start===undefined)return;
      progress=Math.max(0,Math.min(1,(start-e.clientY)/100));
      box.style.setProperty('--lift',progress);
    };
    box.onpointerup=e=>{
      if(start===undefined)return;
      start=undefined;box.style.removeProperty('--lift');
      if(progress>.30)unbox();
      if(progress>.04){
        const swallow=event=>event.stopPropagation();
        box.addEventListener('click',swallow,{once:true});
        setTimeout(()=>box.removeEventListener('click',swallow),300);
      }
      progress=0;
    };
    box.onpointercancel=()=>{progress=0;start=undefined;box.style.removeProperty('--lift');};
  }

  function move(index, {again=false,fromPromise=false} = {}) {
    if(transition || index<0 || index>=scenes.length) return;
    readingAgain = again;
    if(!again && !fromPromise) answer = '';
    if(index===0) {
      memory=0; viewed.clear(); bloomed=false;letterWritten=false;wishesOpened=false;window.giftRoom.reset();
    }
    if(index===7)bloomed=true;
    if(index === 8) { bloomed = true; readingPromise=again;ringShown=again; }
    if(index===4)portrait=-1;
    if(index===5)apologyOpen=false;
    page = index;
    draw();
  }

  function updatePlayback(){
    const playing=!audio.paused&&!audio.ended,active=playing||audio.waiting;
    document.body.classList.toggle('playing',playing);
    $('sound').innerHTML=icon('headset');
    $('sound').setAttribute('aria-pressed',playing);
    $('sound').setAttribute('aria-label',playing?'Jeda musik':'Putar musik');
    document.body.classList.toggle('has-song',musicStarted);
    music.querySelector('.music-name').textContent=c.tracks[song].title;
    const toggle=music.querySelector('[data-music=toggle]');
    toggle.innerHTML=icon(active?'pause':'play');toggle.setAttribute('aria-label',active?'Jeda musik':'Putar musik');
    document.querySelectorAll('[data-track]').forEach(btn=>{
      const i=Number(btn.dataset.track);
      btn.querySelector('svg').outerHTML=icon(i===song&&active?'pause':'play');
      btn.setAttribute('aria-pressed',i===song);
      btn.classList.toggle('now',i===song&&playing);btn.classList.toggle('soon',i===song&&active&&!playing);
    });
    updateTime();
  }
  function updateTime() {
    const seek = $('seek');
    if (!seek) return;
    const percent = audio.duration ? 100 * audio.currentTime / audio.duration : 0;
    seek.value = percent;
    window.rooftopPair?.seek?.(stage,percent/100);
    seek.style.setProperty('--progress', percent + '%');
    seek.setAttribute('aria-valuetext',clock(audio.currentTime) + ' / ' + clock(audio.duration));
    $('duration').textContent = clock(audio.duration);
    $('elapsed').textContent = clock(audio.currentTime);
  }
  function loadSong(){audio.load(c.tracks[song]);}
  // The music lives outside the pages. Moving the video inside the document would reload it,
  // so it stays where it is and only the styles change: a photo on the song page, a tiny one elsewhere.
  function buildMusic(){
    const box=document.createElement('section');
    box.id='music';box.setAttribute('aria-label','Musik');
    box.innerHTML=`<div class="music-pill">
        <button type="button" data-music="open" aria-expanded="false" aria-controls="music-sheet"><span class="sr-only">Pilih lagu. </span><span class="music-name"></span></button>
        <button type="button" data-music="toggle"></button></div>
      <div id="music-sheet" hidden>${c.tracks.map((track,i)=>`<button type="button" data-track="${i}"><span>${txt(track.title)}</span><small>${txt(track.artist)}</small>${icon('play')}</button>`).join('')}</div>
      <figure class="song-video"><figcaption></figcaption></figure>`;
    document.body.append(box);
    box.addEventListener('click',e=>{
      const btn=e.target.closest('button');
      if(!btn)return;
      if(btn.dataset.track!==undefined)return pickSong(Number(btn.dataset.track));
      if(btn.dataset.music==='toggle')return toggleMusic();
      musicPeek=false;openMusic($('music-sheet').hidden);
    });
    return box;
  }
  function openMusic(open){
    $('music-sheet').hidden=!open;music.classList.toggle('open',open);
    music.querySelector('[data-music=open]').setAttribute('aria-expanded',open);
    if(!open)musicPeek=false;
  }
  const musicOn=()=>!audio.paused||audio.waiting;
  function play(){
    musicStarted=true;
    audio.mount(songVideo);
    stage.querySelector('.playlist')?.classList.add('with-video');
    songHint('');audio.play();
  }
  function songHint(text){songVideo.querySelector('figcaption').textContent=text;}
  const toggleMusic = () => musicOn() ? audio.pause() : play();
  function changeSong(i) {
    const n = c.tracks.length;
    song = (i+n)%n;
    loadSong();
    play();
  }
  const pickSong = i => song===i ? toggleMusic() : changeSong(i);
  $('sound').onclick = toggleMusic;
  for (const event of ['play','pause','error']) audio.addEventListener(event, updatePlayback);
  audio.addEventListener('timeupdate',updateTime);
  audio.addEventListener('play',()=>{if(!audio.paused){songHint('');if(musicPeek)openMusic(false);}});
  // During an advert the video has to be in view, so it can be skipped there.
  for (const [event,text] of [['blocked','Ketuk videonya untuk mulai ♡'],['slow','Sebentar ya, lagunya nyusul ♡']]) audio.addEventListener(event,()=>{
    songHint(text);
    if(page===2)songVideo.scrollIntoView({block:'center',behavior:reduce.matches?'instant':'smooth'});
    else if($('music-sheet').hidden){openMusic(true);musicPeek=true;}
  });
  document.addEventListener('pointerdown',e=>{if(!music.contains(e.target))openMusic(false);});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!$('music-sheet').hidden){openMusic(false);music.querySelector('[data-music=open]').focus();}
  });
  audio.addEventListener('error',()=>{
    $('announcement').textContent='Lagunya belum bisa diputar.';
    const message=document.createElement('div');
    message.className='notice';message.textContent='Lagunya belum bisa diputar.';
    document.body.append(message);setTimeout(()=>message.remove(),3200);
  });
  stage.addEventListener('input',e=>{
    if(e.target.id==='seek' && isFinite(audio.duration)) { audio.currentTime=audio.duration*Number(e.target.value)/100;updateTime(); }
  });
  function showMemory(i){
    const n=c.memories.length;
    const next=Math.max(0,Math.min(n-1,i));
    if(next===memory)return;
    memory=next;
    draw();
    stage.querySelector('.memories').classList.add('switching');
    $('announcement').textContent=c.memories[memory].title;
  }
  function bloom(){
    flowerScene?.bloom();
    bloomed=true;
    $('flower-focus').textContent='Geser untuk memutar · ketuk satu lili';
    stage.querySelector('.scattered')?.remove();
    const action=stage.querySelector('.actions .primary');
    action.textContent='Buka hadiahmu';action.dataset.action='next';
    $('announcement').textContent='Semua lilinya sudah mekar.';
  }
  function pet() {
    const kitten = stage.querySelector('.cat');
    if (kitten.querySelector('.purr')) return;
    const purr = document.createElement('span');
    purr.className = 'purr';
    purr.innerHTML = icon('heart') + icon('heart') + icon('heart');
    kitten.append(purr);
    $('announcement').textContent = 'Purr…';
    setTimeout(()=>purr.remove(),1500);
  }
  const commands = {
    open:startNight,unseal:()=>{apologyOpen=true;draw();},
    enlarge:()=>displayPhoto(page===4?c.portraits[portrait]:c.memories[memory]),
    orbit:()=>choosePortrait(-1),
    'see-portraits':()=>choosePortrait(0),
    'portrait-next':()=>choosePortrait(portrait+1),
    'portrait-prev':()=>choosePortrait((portrait+c.portraits.length-1)%c.portraits.length),
    next:()=>move(page+1), back:()=>page===7&&giftScene?.back()?undefined:page===4&&portrait>=0?choosePortrait(-1):page===5&&apologyOpen?(apologyOpen=false,draw()):page===3&&memory>0?showMemory(memory-1):move(page-1), reset:()=>move(0),
    'prev-memory':()=>showMemory(memory-1), 'next-memory':()=>showMemory(memory+1),
    'next-song':()=>changeSong(song+1),'prev-song':()=>changeSong(song-1),
    music:toggleMusic,bloom,pet,watch,unbox,'inspect-ring':inspectRing,'inline-play':toggleFilm,
    'gift-step':()=>giftScene?.advance(),
    'read-promise':()=>{readingPromise=true;draw();},
    'show-box':()=>{readingPromise=false;draw();},
    yes:()=>{answer='yes';draw();},time:()=>{answer='time';draw();},
    revisit:()=>move(8,{again:true}), return:()=>move(10,{fromPromise:true})
  };
  stage.addEventListener('click',e=>{
    if(transition){finishOpen();return;}
    const el=e.target.closest('button');
    if (!el || transition) return;
    const {action,track,memory:pick}=el.dataset;
    if(el.dataset.print!==undefined)return displayPhoto(c.prints[+el.dataset.print]);
    if (track !== undefined) return pickSong(Number(track));
    if (pick !== undefined) return showMemory(Number(pick));
    commands[action]?.();
  });
  let touch=null;
  stage.addEventListener('touchstart',e=>{
    touch = e.target.closest('.print,.entry') ? e.touches[0] : null;
  }, {passive:true});
  stage.addEventListener('touchend',e=>{
    if (!touch) return;
    const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
    touch=null;
    if (Math.abs(dx)>48 && Math.abs(dy)<Math.abs(dx)*.7 && (page===4||c.memories.length>1)) {
      if (e.cancelable) e.preventDefault();
      if(page===4)choosePortrait((portrait+c.portraits.length+(dx<0?1:-1))%c.portraits.length);
      else showMemory(memory+(dx<0?1:-1));
    }
  }, {passive:false});
  document.addEventListener('keydown',e=>{
    if (document.querySelector('dialog[open]'))return;
    if (page===4&&portrait>=0){if(e.key==='ArrowRight')commands['portrait-next']();if(e.key==='ArrowLeft')commands['portrait-prev']();if(e.key==='Escape')choosePortrait(-1);return;}
    if (page!==3 || menu.open || movie.open || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key==='ArrowRight') showMemory(memory+1);
    if (e.key==='ArrowLeft') showMemory(memory-1);
  });
  $('chapters').onclick = ()=>{
    menu.innerHTML = `<div class="menu-head"><h2 id="contents-title">Malam ini</h2>${button('close','','cross','plain','Tutup')}</div>
        <nav>${labels.map((label,i)=>`<button type="button" data-page="${i}" aria-current="${page===i?'page':'false'}">
          <span>${times[i]}</span>${txt([labels[0],words.greeting,words.playlist,words.memories,c.sky.title,c.apology.title,words.bouquet,c.gifts.title,c.promise.title,c.wishes.title,c.question][i])}${page===i ? icon('heart'):icon('next')}</button>`).join('')}</nav>`;
    menu.showModal();syncFilm();
  };
  menu.onclick = e=>{
    const btn=e.target.closest('button');
    if (onBackdrop(e) || btn) menu.close();
    if(btn?.dataset.page!==undefined) move(Number(btn.dataset.page));
  };

  $('skyline').innerHTML=Array.from({length:6},(_,i)=>'<i style="--h:'+([44,67,32,49,76,42][i])+'%"></i>').join('');
  reduce.addEventListener('change',()=>draw(false));
  music=buildMusic();songVideo=music.querySelector('.song-video');
  loadSong();
  if(location.hash==='#gifts')move(scenes.indexOf('gifts'));
  else {
    draw(false);
    begin();
  }
})();
