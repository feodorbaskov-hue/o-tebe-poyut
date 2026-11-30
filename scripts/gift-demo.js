(() => {
  'use strict';
  const openButton = document.getElementById('open-gift');
  const intro = document.getElementById('gift-card');
  const revealed = document.getElementById('revealed');
  const song = document.getElementById('song');
  const playButton = document.getElementById('play-button');
  const seek = document.getElementById('seek');
  const currentTime = document.getElementById('current-time');
  const duration = document.getElementById('duration');
  const photoInput = document.getElementById('photo-input');
  const uploadedPhoto = document.getElementById('uploaded-photo');
  const placeholder = document.getElementById('memory-placeholder');
  let objectUrl;

  const format = (seconds) => Number.isFinite(seconds) ? `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}` : '0:00';
  const updatePlayer = () => {
    currentTime.textContent = format(song.currentTime);
    duration.textContent = format(song.duration);
    seek.value = song.duration ? String(song.currentTime / song.duration * 100) : '0';
  };
  openButton.addEventListener('click', () => {
    openButton.disabled = true;
    intro.classList.add('is-opening');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(() => {
      intro.hidden = true;
      revealed.hidden = false;
      revealed.classList.add('appear');
      revealed.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
      song.load();
    }, reduced ? 0 : 850);
  });
  playButton.addEventListener('click', async () => {
    if (!song.paused) { song.pause(); return; }
    try { await song.play(); } catch { playButton.textContent = '▶'; playButton.setAttribute('aria-label', 'Не удалось воспроизвести песню, повторить'); }
  });
  song.addEventListener('play', () => { playButton.textContent = 'Ⅱ'; playButton.setAttribute('aria-label', 'Поставить на паузу'); });
  song.addEventListener('pause', () => { playButton.textContent = '▶'; playButton.setAttribute('aria-label', 'Воспроизвести песню'); });
  song.addEventListener('ended', () => { playButton.textContent = '▶'; });
  song.addEventListener('loadedmetadata', updatePlayer);
  song.addEventListener('timeupdate', updatePlayer);
  seek.addEventListener('input', () => { if (Number.isFinite(song.duration)) song.currentTime = Number(seek.value) / 100 * song.duration; });
  photoInput.addEventListener('change', () => {
    const file = photoInput.files && photoInput.files[0];
    if (!file || !file.type.startsWith('image/')) return;
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = URL.createObjectURL(file);
    uploadedPhoto.src = objectUrl;
    uploadedPhoto.hidden = false;
    placeholder.hidden = true;
  });
  window.addEventListener('pagehide', () => { if (objectUrl) URL.revokeObjectURL(objectUrl); });
})();
