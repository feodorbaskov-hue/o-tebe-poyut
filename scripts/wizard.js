const form = document.querySelector('#form');
const result = document.querySelector('#created');
const chosen = document.querySelector('#selected-example');
const summary = document.querySelector('#idea-summary');
const status = document.querySelector('#copy-status');
// Allow an original occasion or music genre without losing the choice in the summary.
for (const name of ['occasion', 'mood', 'genre']) {
  const select = form.elements[name];
  const custom = document.getElementById(`${name}-custom`);
  function syncChoice() {
    const active = select.value === 'custom';
    custom.hidden = !active;
    custom.disabled = !active;
    custom.required = active;
    if (active) custom.setCustomValidity('');
  }
  select.addEventListener('change', () => {
    syncChoice();
    if (!custom.hidden) custom.focus();
  });
  syncChoice();
}
function choiceValue(name) {
  const selected = form.elements[name].value;
  return selected === 'custom'
    ? document.getElementById(`${name}-custom`).value.trim()
    : selected.trim();
}

function editIdea() {
  form.hidden = false;
  result.classList.add('hidden');
  status.textContent = '';
}
document.querySelector('#idea-restart').onclick = () => {
  editIdea();
  form.elements.name.focus();
};
document.querySelectorAll('.example-request').forEach(button => {
  button.onclick = () => {
    editIdea();
    chosen.hidden = false;
    chosen.textContent = 'Выбранный пример: ' + button.closest('.example-card').querySelector('.example-caption span').textContent;
    form.elements.genre.value = button.dataset.genre;
    form.elements.genre.dispatchEvent(new Event('change', { bubbles: true }));
    document.querySelector('#order').scrollIntoView();
    form.elements.story.focus({preventScroll:true});
  };
});
form.onsubmit = event => {
  event.preventDefault();
  for (const id of ['name','story']) {
    const field = form.elements[id];
    field.setCustomValidity(field.value.trim().length < (id === 'story' ? 12 : 1) ? 'Добавьте ' + (id === 'story' ? 'историю (от 12 символов).' : 'имя.') : '');
  }
  if (!form.reportValidity()) return;
  summary.replaceChildren();
  if (!chosen.hidden) summary.append(chosen.cloneNode(true));
  summary.firstElementChild?.removeAttribute('id');
  for (const [id,label] of Object.entries({name:'Для кого',occasion:'Повод',story:'История',mood:'Настроение',genre:'Стиль',voice:'Вокал',from:'От кого'})) {
    const value = (id === 'occasion' || id === 'mood' || id === 'genre')
      ? choiceValue(id) : form.elements[id].value.trim();
    if (!value) continue;
    const line = document.createElement('p');
    line.textContent = label + ': ' + value;
    summary.append(line);
  }
  form.hidden = true;
  result.classList.remove('hidden');
  document.querySelector('#copy').focus();
};
form.oninput = event => event.target.setCustomValidity?.('');
document.querySelector('#copy').onclick = async () => {
  const text = Array.from(summary.children, line => line.textContent).join('\n');
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = 'Скопировано. Вставьте идею в чат.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(summary);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = document.execCommand('copy') ? 'Идея скопирована.' : 'Текст выделен. Выберите «Скопировать».';
  }
};
