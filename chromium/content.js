/* Guard Classic - Chromium: apply only after local stylesheet is ready. */
(() => {
  'use strict';
  if (location.origin !== 'https://forum.arzguard.com' || window.top !== window) return;
  const api = chrome;
  let enabled = false, stylesReady = false, changedDuringLoad = false;
  let pendingRootObserver = null;

  function applyTheme() {
    const root = document.documentElement;
    if (!root) {
      if (!pendingRootObserver) {
        pendingRootObserver = new MutationObserver(() => {
          if (!document.documentElement) return;
          pendingRootObserver.disconnect();
          pendingRootObserver = null;
          applyTheme();
        });
        pendingRootObserver.observe(document, {childList:true});
      }
      return;
    }
    root.classList.toggle('ag-classic', stylesReady && enabled);
  }

  api.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !Object.hasOwn(changes, 'enabled')) return;
    changedDuringLoad = true;
    enabled = changes.enabled.newValue !== false;
    applyTheme();
  });

  Promise.all([
    api.runtime.sendMessage({type:'guard-classic:stylesheet'}),
    api.storage.local.get({enabled:true})
  ]).then(([result, settings]) => {
    if (!changedDuringLoad) enabled = settings.enabled !== false;
    stylesReady = result?.ok === true;
    applyTheme();
  }).catch(() => {
    stylesReady = false;
    applyTheme();
    console.warn('Guard Classic: local styling unavailable, native forum retained.');
  });
})();
