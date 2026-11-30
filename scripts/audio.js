{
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

// Persistent animated heart in the header; the greeting only plays after a tap.
{
  const button = document.getElementById('voice-heart');
  const greeting = document.getElementById('voice-greeting');
  const indicator = button?.querySelector('.fba-heart-symbol');
  const status = document.getElementById('voice-heart-status');
  if (button && greeting && indicator) {
    const update = () => {
      const playing = !greeting.paused && !greeting.ended;
      button.classList.toggle('is-playing', playing);
      button.setAttribute('aria-pressed', String(playing));
      button.setAttribute('aria-label', playing ? 'Остановить приветствие Феодора' : 'Послушать приветствие Феодора');
      indicator.textContent = playing ? 'Ⅱ' : '▶';
    };
    button.addEventListener('click', async () => {
      if (!greeting.paused) { greeting.pause(); return; }
      if (greeting.ended) greeting.currentTime = 0;
      if (!greeting.hasAttribute('src')) greeting.src = greeting.dataset.src;
      try { await greeting.play(); status.textContent = ''; }
      catch { status.textContent = 'Не удалось воспроизвести приветствие. Попробуйте ещё раз.'; }
      update();
    });
    for (const event of ['play','pause','ended','error']) greeting.addEventListener(event, update);
    update();
  }
}
