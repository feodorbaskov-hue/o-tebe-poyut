{
  // Local demonstration state. A production adapter must own these transitions on the server.
  const byId = (id) => document.getElementById(id);
  const show = (id, visible) => byId(id).classList.toggle('hidden', !visible);
  const tabs = ['admin', 'customer', 'paid'];
  const fields = [
    'name',
    'occasion',
    'story',
    'mood',
    'genre',
    'recipient',
    'voice',
    'from',
    'contact',
  ];
  let order;
  let tracks = [];
  let selected = 0;
  let paid = false;

  function clearTracks() {
    byId('tracks')
      .querySelectorAll('audio')
      .forEach((audio) => audio.pause());
    byId('tracks').replaceChildren();
    byId('links').replaceChildren();
    tracks.forEach((track) => {
      if (track.url) URL.revokeObjectURL(track.url);
    });
    tracks = [];
    selected = 0;
    paid = false;
  }

  function refresh() {
    byId('panelorder').textContent = order ? '№ ' + order.id : '№ —';
    byId('orderstatus').textContent = paid
      ? 'Оплачено (демо)'
      : tracks.length
        ? 'Ожидает выбора'
        : order
          ? 'Заявка сформирована'
          : 'Ожидаем заявку';
    byId('simulate').disabled = !tracks.length;
    if (!order) return;
    const labels = [
      'Кому',
      'Повод',
      'История',
      'Настроение',
      'Стиль',
      'Получатель',
      'Вокал',
      'От кого',
      'Контакт',
    ];
    byId('brief').textContent = fields
      .map(
        (field, index) => labels[index] + ': ' + (order[field] || 'Не указано'),
      )
      .join('\n');
  }

  function navigate(view) {
    tabs.forEach((tab) => {
      show(tab + 'view', tab === view);
      byId(tab + 'tab').classList.toggle('active', tab === view);
      byId(tab + 'tab').setAttribute('aria-pressed', String(tab === view));
    });
    byId('tracks')
      .querySelectorAll('audio')
      .forEach((audio) => {
        if (view !== 'customer') audio.pause();
      });
    byId(view + 'tab').focus({ preventScroll: true });
    byId('demo').scrollIntoView();
  }

  function renderPaid() {
    show('notpaid', !paid);
    show('success', paid);
    if (!paid) return;

    byId('pcname').textContent = 'Для ' + order.name + ' ♡';
    byId('pcfrom').textContent = order.from
      ? 'С любовью, ' + order.from
      : 'С любовью, FBAsonG';
    const track = tracks[selected];
    if (track.url) {
      const link = document.createElement('a');
      link.className = 'dl';
      link.href = track.url;
      link.download = track.file.name;
      link.textContent = 'Скачать выбранную песню ↓';
      byId('links').replaceChildren(link);
    } else {
      const note = document.createElement('p');
      note.className = 'smallmuted';
      note.textContent =
        'Для демонстрационного скачивания MP3 загрузи файл в панели исполнителя.';
      byId('links').replaceChildren(note);
    }
  }

  function selectTrack(index) {
    selected = index;
    paid = false;
    [...byId('tracks').children].forEach((card, position) => {
      const chosen = position === selected;
      card.classList.toggle('sel', chosen);
      card.querySelector('input').checked = chosen;
    });
    refresh();
    renderPaid();
  }

  function renderPreview() {
    show('waiting', !tracks.length);
    show('preview', Boolean(tracks.length));
    const cards = tracks.map((track, index) => {
      const card = document.createElement('div');
      card.className = 'track';
      const icon = document.createElement('div');
      icon.className = 'music';
      icon.textContent = index === 0 ? '♫' : '♪';
      const details = document.createElement('div');
      details.className = 'rest';
      const title = document.createElement('strong');
      title.textContent = 'Вариант №' + (index + 1);
      const description = document.createElement('span');
      description.textContent =
        index === 0 ? 'Нежная эмоциональная версия' : 'Более динамичная версия';
      details.append(title, description);

      if (track.url) {
        const audio = document.createElement('audio');
        audio.controls = true;
        audio.setAttribute('controlslist', 'nodownload');
        audio.setAttribute('playsinline', '');
        audio.setAttribute('aria-label', title.textContent);
        audio.preload = 'none';
        audio.src = track.url;
        details.append(audio);
      } else {
        const note = document.createElement('p');
        note.className = 'smallmuted';
        note.textContent =
          'Файл ещё не загружен. В реальной версии здесь играет демо.';
        details.append(note);
      }

      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'track-choice';
      radio.setAttribute('aria-label', 'Выбрать вариант ' + (index + 1));
      radio.addEventListener('change', () => selectTrack(index));
      card.addEventListener('click', (event) => {
        if (event.target.closest('audio, input') || radio.checked) return;
        radio.focus();
        selectTrack(index);
      });
      card.append(icon, details, radio);
      return card;
    });
    byId('tracks').replaceChildren(...cards);
    selectTrack(0);
  }

  byId('form').addEventListener('validated-order', () => {
    clearTracks();
    byId('audio1').value = '';
    byId('audio2').value = '';
    byId('adminmsg').textContent = '';
    order = Object.fromEntries(
      fields.map((field) => [field, byId(field).value.trim()]),
    );
    order.id = Math.floor(100000 + Math.random() * 900000);
    byId('orderid').textContent = '№ ' + order.id;
    show('created', true);
    renderPreview();
    byId('toadmin').focus();
  });

  for (const tab of tabs) {
    byId(tab + 'tab').setAttribute('aria-pressed', String(tab === 'admin'));
    byId(tab + 'tab').addEventListener('click', () => navigate(tab));
  }
  byId('toadmin').addEventListener('click', () => navigate('admin'));
  byId('publish').addEventListener('click', () => {
    const message = byId('adminmsg');
    if (!order) {
      message.textContent = 'Сначала создай бесплатную заявку в форме выше.';
      message.className = 'status err';
      return;
    }
    clearTracks();
    tracks = ['audio1', 'audio2'].map((id) => {
      const file = byId(id).files[0];
      return { file, url: file ? URL.createObjectURL(file) : null };
    });
    message.textContent =
      'Готово: варианты опубликованы в демонстрации. Перейди во вкладку клиента.';
    message.className = 'status ok';
    renderPreview();
    navigate('customer');
  });
  byId('mockpay').addEventListener('click', () => navigate('paid'));
  byId('simulate').addEventListener('click', () => {
    if (!order || !tracks.length) return;
    paid = true;
    refresh();
    renderPaid();
    byId('downloadpostcard').focus();
  });

  byId('downloadpostcard').addEventListener('click', () => {
    if (!paid) return;
    const canvas = document.createElement('canvas');
    canvas.width = 1600;
    canvas.height = 900;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 1600, 900);
    gradient.addColorStop(0, '#b77d96');
    gradient.addColorStop(0.5, '#76678e');
    gradient.addColorStop(1, '#353e59');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#f2e3cb';
    ctx.lineWidth = 26;
    ctx.strokeRect(15, 15, 1570, 870);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f9e9db';
    ctx.font = '38px Arial';
    ctx.fillText('ПЕСНЯ ТОЛЬКО ДЛЯ ТЕБЯ', 800, 290);
    ctx.font = 'italic 88px Georgia';
    ctx.fillText(byId('pcname').textContent, 800, 452, 1400);
    ctx.font = '36px Arial';
    ctx.fillText(order.from || 'С любовью, FBAsonG', 800, 575, 1400);
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = 'FBAsonG-otkrytka.png';
    link.click();
  });

  refresh();
}
