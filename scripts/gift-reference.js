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
  let phase = 'closed';
  function finishTransition() {
    if (phase !== 'opening') return;
    phase = 'revealing';
    opened.hidden = false;
    opened.classList.add('entering');
    opened.removeAttribute('aria-hidden');
    // Keep the emerging photocard in view until the cream-colored card covers it.
    opened.addEventListener('animationend', (event) => {
      if (event.target !== opened) return;
      closed.hidden = true;
      opening.hidden = true;
      opening.classList.remove('entering');
      opened.classList.remove('entering');
      phase = 'opened';
    }, {once:true});
    // Focus only after the visual reveal, so VoiceOver doesn't jump mid-transition.
    playButton.focus({preventScroll:true});
  }
  openButton.addEventListener('click', () => {
    if (isOpening) return;
    isOpening = true;
    openButton.disabled = true;
    if (reduced) {
      phase = 'opened';
      closed.hidden = true;
      opening.hidden = true;
      opened.hidden = false;
      opened.removeAttribute('aria-hidden');
      playButton.focus({preventScroll:true});
      return;
    }
    phase = 'opening';
    stage.classList.add('is-unsealing');
    opening.hidden = false;
    opening.classList.remove('entering');
    // Force a style flush so mobile Safari reliably starts the first frame.
    void opening.offsetWidth;
    opening.classList.add('entering');
    opening.addEventListener('animationend', event => {
      if (event.target === opening) {
        stage.classList.remove('is-unsealing');
        finishTransition();
      }
    }, {once:true});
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
