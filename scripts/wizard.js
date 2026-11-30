{
  const form = document.querySelector('#form');
  const grid = form.querySelector('.grid2');
  const groups = [
    ['name', 'occasion', 'recipient'],
    ['story'],
    ['mood', 'genre', 'voice'],
    ['from', 'contact', 'agree'],
  ].map((ids) => ids.map((id) => document.getElementById(id)));
  const titles = [
    'Кому будет посвящена песня?',
    'Какая у вас история?',
    'Как она должна звучать?',
    'Куда отправить результат?',
  ];
  const wrappers = groups.map((fields) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'wizard-group';
    for (const field of fields) wrapper.append(field.closest('.field, .check'));
    grid.append(wrapper);
    return wrapper;
  });

  const back = document.querySelector('#wizard-back');
  const next = document.querySelector('#wizard-next');
  const submit = document.querySelector('#wizard-submit');
  const title = document.querySelector('#wizard-step-title');
  title.tabIndex = -1;
  let current = 0;

  function show(step, focus = true) {
    current = step;
    wrappers.forEach((wrapper, index) =>
      wrapper.classList.toggle('active', index === current),
    );
    document.querySelector('#wizard-num').textContent = current + 1;
    title.textContent = titles[current];
    document.querySelector('#wizard-progress').style.width =
      `${(current + 1) * 25}%`;
    back.style.display = current ? 'inline-flex' : 'none';
    next.style.display = current === 3 ? 'none' : 'inline-flex';
    submit.style.display = current === 3 ? 'inline-flex' : 'none';
    if (focus) title.focus();
  }

  function firstInvalid(fields) {
    for (const field of fields) {
      if (field.id === 'name') {
        field.setCustomValidity(
          field.value && !field.value.trim() ? 'Укажите имя получателя.' : '',
        );
      }
      if (field.id === 'story') {
        field.setCustomValidity(
          field.value && field.value.trim().length < 12
            ? 'Добавьте хотя бы 12 символов истории.'
            : '',
        );
      }
      if (!field.checkValidity()) return field;
    }
  }

  function advance() {
    const invalid = firstInvalid(groups[current]);
    if (invalid) invalid.reportValidity();
    else if (current < 3) show(current + 1);
  }

  next.addEventListener('click', advance);
  back.addEventListener('click', () => show(current - 1));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (current < 3) {
      advance();
      return;
    }
    for (const [step, fields] of groups.entries()) {
      const invalid = firstInvalid(fields);
      if (invalid) {
        show(step, false);
        invalid.reportValidity();
        return;
      }
    }
    form.dispatchEvent(new CustomEvent('validated-order'));
  });
  form.addEventListener('input', (event) =>
    event.target.setCustomValidity?.(''),
  );
  document
    .querySelectorAll('[data-occasion], .example-request')
    .forEach((button) => {
      button.addEventListener('click', () => show(0));
    });
  const genres = [
    ['поп', 'Поп'],
    ['хип-хоп', 'Рэп'],
    ['баллада', 'Баллада'],
    ['акустич', 'Акустика'],
  ];
  document.querySelectorAll('.example-request').forEach((button) => {
    button.addEventListener('click', () => {
      const description = button.dataset.example.toLowerCase();
      const genre = genres.find(([keyword]) => description.includes(keyword));
      if (genre) document.querySelector('#genre').value = genre[1];
      document.querySelector('#story').placeholder =
        `Вы выбрали: ${button.dataset.example}. Расскажите вашу историю, и мы создадим песню в этом настроении.`;
    });
  });
  show(0, false);
}
