(() => {
  'use strict';
  const scene=document.getElementById('envelope-scene');
  const final=document.getElementById('stage-opened');
  const button=document.getElementById('open-gift');
  const letter=document.getElementById('physical-letter');
  const audio=document.getElementById('song');
  const play=document.getElementById('play-button');
  const playState=document.getElementById('play-state');
  const seek=document.getElementById('seek');
  const elapsed=document.getElementById('current-time');
  const duration=document.getElementById('duration');
  const status=document.getElementById('playback-status');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let phase='closed';
  function ready() {
    if(phase==='ready')return;
    phase='ready';
    final.classList.remove('is-revealing');
    final.classList.add('is-ready');
    final.removeAttribute('aria-hidden');
    scene.hidden=true;
    play.focus({preventScroll:true});
  }
  function reveal() {
    if(phase!=='opening')return;
    phase='revealing';
    final.hidden=false;
    if(reduce){ready();return;}
    final.classList.add('is-revealing');
    const finish=e=>{
      if(e.target!==final||e.animationName!=='real-card-to-letter')return;
      final.removeEventListener('animationend',finish);ready();
    };
    final.addEventListener('animationend',finish);
    // Defensive fallback for backgrounded mobile Safari where animationend may be skipped.
    setTimeout(ready,1150);
  }
  button.addEventListener('click',()=>{
    if(phase!=='closed')return;
    phase='opening';
    button.disabled=true;
    audio.load();
    if(reduce){reveal();return;}
    scene.classList.add('is-opening');
    const next=e=>{
      if(e.target!==letter||e.animationName!=='real-card-rise')return;
      letter.removeEventListener('animationend',next);
      reveal();
    };
    letter.addEventListener('animationend',next);
    setTimeout(reveal,2300);
  });
  function renderPlay(){
    const playing=!audio.paused&&!audio.ended;
    play.classList.toggle('is-playing',playing);
    play.setAttribute('aria-pressed',String(playing));
    play.setAttribute('aria-label',playing?'Поставить песню на паузу':'Воспроизвести песню');
    playState.textContent=playing?'Ⅱ':'';
  }
  play.addEventListener('click',async()=>{
    if(!audio.paused){audio.pause();return;}
    if(audio.ended)audio.currentTime=0;
    try{await audio.play();status.textContent='';}
    catch{status.textContent='Не удалось включить песню. Попробуйте ещё раз.';}
  });
  ['play','pause','ended','error'].forEach(name=>audio.addEventListener(name,renderPlay));
  const format=s=>Number.isFinite(s)?`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`:'0:00';
  const update=()=>{
    if(!audio.duration||!Number.isFinite(audio.duration))return;
    const pct=audio.currentTime/audio.duration*100;
    seek.value=String(pct);seek.style.setProperty('--progress',pct+'%');
    elapsed.textContent=format(audio.currentTime);
    duration.textContent=format(audio.duration);
    seek.setAttribute('aria-valuetext',`${Math.floor(audio.currentTime/60)} мин ${Math.floor(audio.currentTime%60)} сек`);
  };
  audio.addEventListener('loadedmetadata',update);
  audio.addEventListener('timeupdate',update);
  seek.addEventListener('input',()=>{if(audio.duration&&Number.isFinite(audio.duration))audio.currentTime=Number(seek.value)/100*audio.duration;});
  renderPlay();
})();
