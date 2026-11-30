(() => {
  const templates = {
    birthday:
      'В твой день рождения я вспоминаю, как мы ',
    friends:
      'Наши до сих пор смеются, когда вспоминают, как мы ',
    anniversary:
      'В тот день, когда мы познакомились, ',
    mother:
      'Мам, я до сих пор помню, как ты ',
    father:
      'Пап, именно ты научил меня ',
    beloved:
      'Я влюбился в тебя, когда ',
  };
  const textarea = document.getElementById('story');
  document.querySelectorAll('.story-template').forEach((button) =>
    button.addEventListener('click', () => {
      if (
        textarea.value.trim() &&
        !confirm('Заменить написанную историю выбранным шаблоном?')
      )
        return;
      textarea.value = templates[button.dataset.template];
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
      document
        .querySelectorAll('.story-template')
        .forEach((b) => b.classList.toggle('active', b === button));
      document.getElementById('story-template-note').textContent =
        'Продолжите фразу своими словами.';
      button.classList.remove('template-picked');
      textarea.classList.remove('story-filled');
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          button.classList.add('template-picked');
          textarea.classList.add('story-filled');
        }),
      );
      textarea.focus();
      textarea.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }),
  );
})();
