(() => {
  'use strict';
  const menuButton=document.getElementById('reference-menu-trigger');
  const menu=document.getElementById('reference-menu');
  const listen=document.getElementById('reference-listen-hit');
  const audio=document.getElementById('reference-demo-audio');
  const status=document.getElementById('reference-play-status');
  if(!menuButton||!menu||!listen||!audio)return;
  function toggleMenu(force){const open=typeof force==='boolean'?force:menu.hidden;menu.hidden=!open;menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');}
  menuButton.addEventListener('click',()=>toggleMenu());
  menu.addEventListener('click',(event)=>{if(event.target.closest('a'))toggleMenu(false)});
  document.addEventListener('pointerdown',(event)=>{if(!menu.hidden&&!menu.contains(event.target)&&!menuButton.contains(event.target))toggleMenu(false)});
  document.addEventListener('keydown',(event)=>{if(event.key==='Escape'&&!menu.hidden){toggleMenu(false);menuButton.focus()}});
  function update(){const playing=!audio.paused&&!audio.ended;listen.classList.toggle('is-playing',playing);listen.setAttribute('aria-pressed',String(playing));listen.setAttribute('aria-label',playing?'Поставить песню на паузу':'Послушать песню Мама ярче солнца');}
  listen.addEventListener('click',async()=>{if(!audio.paused){audio.pause();return;}if(audio.ended)audio.currentTime=0;try{await audio.play();status.textContent='';}catch{status.textContent='Не удалось включить песню. Попробуйте ещё раз.';}});
  for(const name of ['play','pause','ended','error'])audio.addEventListener(name,update);
  update();
})();
