{
  const button = document.querySelector('#voice-disc-button');
  const greeting = document.querySelector('#voice-greeting-audio');
  const icon = document.querySelector('#voice-disc-icon');
  const player = document.querySelector('.hero-stage .record-player');
  const status = document.querySelector('#voice-audio-status');
  let playing = false;
  let attempt = 0;

  function sync() {
    player.classList.toggle('is-playing', playing);
    icon.textContent = playing ? 'Ⅱ' : '▶';
    button.setAttribute('aria-pressed', String(playing));
    button.setAttribute(
      'aria-label',
      playing
        ? 'Поставить приветствие на паузу'
        : 'Послушать приветствие Феодора Баскова',
    );
  }

  function showError() {
    playing = false;
    sync();
    status.textContent =
      'Не удалось воспроизвести приветствие. Попробуйте ещё раз.';
  }

  button.addEventListener('click', () => {
    const currentAttempt = ++attempt;
    status.textContent = '';
    if (!greeting.paused) {
      greeting.pause();
      return;
    }
    if (!greeting.hasAttribute('src')) greeting.src = greeting.dataset.src;
    else if (greeting.error) greeting.load();
    // Call play inside the click handler to keep Safari's user activation.
    greeting.play()?.catch((error) => {
      if (attempt === currentAttempt && error.name !== 'AbortError')
        showError();
    });
  });

  greeting.addEventListener('playing', () => {
    playing = !greeting.paused;
    sync();
  });
  for (const event of ['pause', 'ended', 'emptied']) {
    greeting.addEventListener(event, () => {
      playing = false;
      sync();
    });
  }
  greeting.addEventListener('error', showError);

  for (const start of document.querySelectorAll('.example-play')) {
    const audio = start.nextElementSibling;
    const status = audio.nextElementSibling;
    function retry() {
      const hadFocus = document.activeElement === audio;
      status.textContent =
        'Не удалось воспроизвести песню. Попробуйте ещё раз.';
      audio.hidden = true;
      start.hidden = false;
      if (hadFocus) start.focus({ preventScroll: true });
    }
    start.addEventListener('click', () => {
      const hadFocus = document.activeElement === start;
      status.textContent = '';
      audio.hidden = false;
      start.hidden = true;
      if (!audio.hasAttribute('src')) audio.src = audio.dataset.src;
      else if (audio.error) audio.load();
      if (hadFocus) audio.focus({ preventScroll: true });
      audio.play()?.catch((error) => {
        if (error.name !== 'AbortError') retry();
      });
    });
    audio.addEventListener('error', retry);
  }

  // Capture media events from catalog and dynamically created order previews.
  document.addEventListener(
    'play',
    (event) => {
      if (!(event.target instanceof HTMLAudioElement) || event.target.paused)
        return;
      for (const audio of document.querySelectorAll('audio')) {
        if (audio !== event.target && !audio.paused) audio.pause();
      }
    },
    true,
  );
}
