(() => {
  'use strict';
  const sections = [...document.querySelectorAll('main .page')];
  const nav = [...document.querySelectorAll('nav.tabs [data-page]')];
  const allowed = new Set(sections.map(s => s.id));
  const names = {home:'',install:'Установка — ',updates:'Обновления — ',support:'Поддержка — '};
  document.documentElement.classList.replace('no-js','js');
  function activate(id, moveFocus=false) {
    if (!allowed.has(id)) id='home';
    for (const section of sections) section.hidden = section.id !== id;
    for (const link of nav) {
      if (link.hash === '#' + id) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
    document.title = names[id] + 'Guard Classic — manypon';
    if (moveFocus) {
      window.scrollTo({top:0,behavior:'auto'});
      const heading = document.getElementById(id)?.querySelector('h1');
      heading?.setAttribute('tabindex','-1');
      heading?.focus({preventScroll:true});
    }
  }
  const browserRoutes = Object.freeze({'install-edge':'edge','install-opera':'opera'});
  function fromHash(moveFocus) {
    const id = location.hash.slice(1);
    // The accessible skip link remains an ordinary in-page anchor.
    if (id === 'main') { if (!moveFocus) activate('home',false); return; }
    if (Object.hasOwn(browserRoutes,id)) {
      selectBrowser(browserRoutes[id]);
      activate('install',moveFocus);
    } else {
      if (id === 'install') selectBrowser('chrome');
      activate(id,moveFocus);
    }
  }
  window.addEventListener('hashchange', () => fromHash(true));
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button!==0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const id = link.hash.slice(1);
    if ((allowed.has(id) || Object.hasOwn(browserRoutes,id)) && location.hash === link.hash) {
      event.preventDefault();
      fromHash(true);
    }
  });
  const commands = Object.freeze({chrome:'chrome://extensions', edge:'edge://extensions', opera:'opera://extensions'});
  const address=document.getElementById('browser-address');
  const copy=document.getElementById('copy-address');
  const feedback=document.getElementById('copy-status');
  const options=[...document.querySelectorAll('[data-browser]')];
  function selectBrowser(browser) {
    if (!Object.hasOwn(commands,browser)) return;
    for (const item of options) item.setAttribute('aria-pressed',String(item.dataset.browser===browser));
    address.textContent=commands[browser];
    feedback.textContent='';
  }
  for (const button of options) {
    button.addEventListener('click', () => {
      const browser=button.dataset.browser;
      if (!Object.hasOwn(commands,browser)) return;
      selectBrowser(browser);
      // Preserve the choice on reload and Back/Forward without scrolling the selected button away.
      const route=browser==='chrome' ? '#install' : '#install-'+browser;
      if (location.hash!==route) history.replaceState(null,'',route);
    });
  }
  fromHash(false);
  copy?.addEventListener('click', async () => {
    const value=address.textContent;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('clipboard unavailable');
      await navigator.clipboard.writeText(value);
      feedback.textContent='Адрес скопирован.';
    } catch {
      const selection=window.getSelection();
      if (selection) {
        const range=document.createRange(); range.selectNodeContents(address);
        selection.removeAllRanges(); selection.addRange(range);
      }
      feedback.textContent='Адрес выделен. Скопируй его вручную.';
    }
  });
})();