(() => {
  const nav = document.querySelector('.hh-nav');
  const button = nav.querySelector('button');
  const menus = [...nav.querySelectorAll('details')];
  const desktop = matchMedia('(min-width:1100px)');
  let hovering;
  function collapse(except) {
    for (const menu of menus) if (menu !== except) menu.open = false;
    hovering = null;
  }
  function drawer(open) {
    collapse();
    button.setAttribute('aria-expanded', String(open));
    button.textContent = open ? '×' : '☰';
  }
  button.onclick = () => drawer(button.getAttribute('aria-expanded') !== 'true');
  for (const menu of menus) {
    const summary = menu.querySelector('summary');
    menu.onpointerenter = event => {
      if (!desktop.matches || event.pointerType !== 'mouse' || menu.open) return;
      collapse(menu);
      menu.open = true;
      hovering = menu;
    };
    menu.onpointerleave = () => {
      if (hovering === menu && !menu.contains(document.activeElement)) collapse();
    };
    summary.onclick = event => {
      event.preventDefault();
      const show = !menu.open || (hovering === menu && event.detail > 0);
      collapse(menu);
      menu.open = show;
      if (show && !desktop.matches) summary.scrollIntoView({block:'nearest'});
    };
    menu.onfocusout = event => {
      if (desktop.matches && event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
    };
  }
  nav.querySelectorAll('a').forEach(link => {
    if (link.pathname === location.pathname) link.setAttribute('aria-current', 'page');
    link.onclick = () => drawer(false);
  });
  document.addEventListener('pointerdown', event => {
    if (!nav.contains(event.target)) drawer(false);
  });
  document.addEventListener('focusin', event => {
    if (!nav.contains(event.target)) drawer(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const open = menus.find(menu => menu.open);
    if (open) {
      collapse();
      open.querySelector('summary').focus();
    } else if (button.getAttribute('aria-expanded') === 'true') {
      drawer(false);
      button.focus();
    }
  });
  desktop.addEventListener('change', () => drawer(false));
})();
