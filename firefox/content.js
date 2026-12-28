/* Arizona Guard Classic — local presentation only. */
(() => {
  'use strict';

  // Keep the content script scoped even if it is run outside the manifest.
  if (location.origin !== 'https://forum.arzguard.com') return;

  const api = globalThis.browser || globalThis.chrome;
  if (!api?.storage?.local) return;

  const ROOT_CLASS = 'ag-classic';
  let enabled = false;
  let observedStorageChange = false;
  let pendingRootObserver = null;

  function applyTheme() {
    const root = document.documentElement;
    if (!root) {
      // document_start can run before <html> exists. Wait without polling.
      if (!pendingRootObserver) {
        pendingRootObserver = new MutationObserver(() => {
          if (!document.documentElement) return;
          pendingRootObserver.disconnect();
          pendingRootObserver = null;
          applyTheme();
        });
        pendingRootObserver.observe(document, { childList: true });
      }
      return;
    }
    root.classList.toggle(ROOT_CLASS, enabled);
  }

  // Install first so a toggle occurring during the initial read is not undone
  // by a stale asynchronous result.
  api.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !Object.hasOwn(changes, 'enabled')) return;
    observedStorageChange = true;
    enabled = changes.enabled.newValue !== false;
    applyTheme();
  });

  (async () => {
    try {
      const settings = await api.storage.local.get({ enabled: true });
      if (observedStorageChange) return;
      enabled = settings.enabled !== false;
      applyTheme();
    } catch (error) {
      // Leave the native forum untouched if the browser blocks storage.
      console.warn('Arizona Guard Classic: local settings unavailable.', error);
    }
  })();
})();
