(() => {
  'use strict';
  const closed = document.getElementById('stage-closed');
  const opening = document.getElementById('stage-opening');
  const opened = document.getElementById('stage-opened');
  const openButton = document.getElementById('open-gift');
  const song = document.getElementById('song');
  const playButton = document.getElementById('play-button');
  const playState = document.getElementById('play-state');
  const seek = document.getElementById('seek');
  const status = document.getElementById('playback-status');
  const elapsed = document.getElementById('current-time');
  const durationLabel = document.getElementById('duration');
  const formatTime = seconds => Number.isFinite(seconds) ? `${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,'0')}` : '0:00';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let isOpening = false;


  const stage = document.getElementById('art-stage');
  const letter = opening.querySelector('.envelope-letter');
  let phase = 'closed';
  function showFinal() {
    if (phase === 'opened') return;
    phase = 'opened';
    closed.hidden = true;
    opening.hidden = true;
    opened.hidden = false;
    opened.removeAttribute('aria-hidden');
    stage.classList.remove('is-unsealing');
    playButton.focus({preventScroll:true});
  }
  openButton.addEventListener('click', () => {
    if (isOpening) return;
    isOpening = true;
    openButton.disabled = true;
    if (reduced) { showFinal(); return; }
    phase = 'opening';
    opening.hidden = false;
    // Start the real letter/flap animations in a single aligned envelope scene.
    void letter.offsetWidth;
    const onRise = (event) => {
      if (event.target !== letter || event.animationName !== 'envelope-letter-rise') return;
      letter.removeEventListener('animationend',onRise);
      phase = 'revealing';
      opened.hidden = false;
      opened.removeAttribute('aria-hidden');
      opened.classList.add('entering');
      const complete = (e) => {if(e.target!==opened)return;opened.removeEventListener('animationend',complete);opened.classList.remove('entering');showFinal();};
      opened.addEventListener('animationend',complete);
    };
    letter.addEventListener('animationend',onRise);
    song.load();
  });

  function renderPlay() {
    const playing = !song.paused && !song.ended;
    playButton.classList.toggle('is-playing', playing);
    playButton.setAttribute('aria-pressed',String(playing));
    playButton.setAttribute('aria-label', playing ? 'Поставить песню на паузу' : 'Воспроизвести песню');
    playState.textContent = playing ? 'Ⅱ' : '';
  }
  playButton.addEventListener('click', async () => {
    if (!song.paused) { song.pause(); return; }
    if (song.ended) song.currentTime = 0;
    try { await song.play(); status.textContent=''; }
    catch { status.textContent='Не удалось включить песню. Попробуйте ещё раз.'; }
  });
  ['play','pause','ended','error'].forEach(event => song.addEventListener(event, renderPlay));
  const updateSeek = () => {
    if (song.duration && Number.isFinite(song.duration)) {
      seek.value = String(song.currentTime / song.duration * 100);
      seek.style.setProperty('--progress', `${song.currentTime / song.duration * 100}%`);
      elapsed.textContent = formatTime(song.currentTime);
      durationLabel.textContent = formatTime(song.duration);
      seek.setAttribute('aria-valuetext',`${Math.floor(song.currentTime / 60)} мин ${Math.floor(song.currentTime % 60)} сек`);
    }
  };
  song.addEventListener('loadedmetadata',updateSeek);
  song.addEventListener('timeupdate',updateSeek);
  seek.addEventListener('input', () => {
    if (song.duration && Number.isFinite(song.duration)) song.currentTime=Number(seek.value)/100*song.duration;
  });
  renderPlay();
})();
