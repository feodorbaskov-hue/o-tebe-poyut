{
  const menu = document.querySelector('#fba-nav');
  const toggle = document.querySelector('.fba-toggle');
  const links = [...menu.querySelectorAll('[data-section]')];

  function setMenu(open) {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  }

  toggle.addEventListener('click', () =>
    setMenu(!menu.classList.contains('is-open')),
  );
  menu.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link) return;
    if (menu.classList.contains('is-open')) {
      const section = document.querySelector(link.hash);
      section.tabIndex = -1;
      section.focus({ preventScroll: true });
    }
    setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.classList.contains('is-open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.fba-header')) setMenu(false);
  });

  const sections = links.map((link) => document.querySelector(link.hash));
  let frame = null;
  function updateLocation() {
    frame = null;
    const index = sections.reduce(
      (current, section, position) =>
        section.getBoundingClientRect().top <= 150 ? position : current,
      -1,
    );
    links.forEach((link, position) => {
      if (position === index) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener(
    'scroll',
    () => {
      if (frame === null) frame = requestAnimationFrame(updateLocation);
    },
    { passive: true },
  );
  updateLocation();
}
