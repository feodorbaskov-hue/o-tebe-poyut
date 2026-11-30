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
