(() => {
  const $ = (id) => document.getElementById(id);
  document.querySelectorAll('[data-occasion]').forEach((btn) =>
    btn.addEventListener('click', () => {
      document
        .querySelectorAll('[data-occasion]')
        .forEach((x) => x.classList.toggle('active', x === btn));
      $('occasion').value = btn.dataset.occasion;
      $('ideahelper').textContent = 'Подсказка: ' + btn.dataset.hint;
      $('story').placeholder =
        btn.dataset.hint +
        ' Расскажите живыми словами — мы превратим это в текст песни.';
      document.getElementById('order').scrollIntoView({ behavior: 'smooth' });
    }),
  );
  $('story').addEventListener('input', () => {
    $('storycounter').textContent =
      $('story').value.length + ' / 1600 символов';
  });
})();
