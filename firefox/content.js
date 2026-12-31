/* Arizona Guard Classic — local presentation only. */
(() => {
  'use strict';

  // Keep the content script scoped even if it is run outside the manifest.
  if (location.origin !== 'https://forum.arzguard.com' || window.top !== window) return;

  const api = globalThis.browser || globalThis.chrome;
  if (!api?.storage?.local) return;

  const ROOT_CLASS = 'ag-classic';
  let enabled = false;
  let observedStorageChange = false;
  let pendingRootObserver = null;

  // Tab branding is local to this forum and follows the theme switch.
  // Use only the existing first-party logo, not a copied brand asset.
  const LOGO_URL = 'https://forum.arzguard.com/data/assets/logo/logo.svg';
  let tabActive = false;
  let headObserver = null, headRootObserver = null, observedHead = null;
  let originalTitle = null, classicTitle = null;
  let tabIcon = null, iconData = null, iconRequested = false;
  const nativeIconRels = new Map();

  function restoreTabTitle() {
    if (classicTitle !== null && document.title === classicTitle) {
      document.title = originalTitle;
    }
    originalTitle = classicTitle = null;
  }

  function updateTabBrand() {
    if (!tabActive || !document.head) return;
    const title = document.title;
    if (title !== classicTitle) {
      const replacement = title.replace(/(^|[·|–—-]\s*)Cerberus Forum(?=\s*$)/i, '$1Arizona Guard Forum');
      if (replacement !== title) {
        originalTitle = title;
        classicTitle = replacement;
        document.title = replacement;
      } else {
        originalTitle = classicTitle = null;
      }
    }

    // Leave the native favicon in place until the original logo has loaded.
    if (!iconData) {
      if (!iconRequested) {
        iconRequested = true;
        const logo = new Image();
        logo.onload = () => {
          try {
            // The existing horizontal logo has the Guard emblem on the left.
            // Verify its known aspect ratio before cropping.
            const w = logo.naturalWidth, h = logo.naturalHeight;
            if (!h || Math.abs(w / h - 3648 / 1268) > 0.02) return;
            const canvas = document.createElement('canvas');
            canvas.width = canvas.height = 64;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;
            const emblemWidth = h * 950 / 1268;
            const outputWidth = 64 * emblemWidth / h;
            ctx.drawImage(logo, 0, 0, emblemWidth, h,
              (64 - outputWidth) / 2, 0, outputWidth, 64);
            iconData = canvas.toDataURL('image/png');
            updateTabBrand();
          } catch {
            // If image loading or cropping is unavailable, keep the native icon.
          }
        };
        logo.src = LOGO_URL;
      }
      return;
    }

    for (const [link, rel] of nativeIconRels) {
      if (!link.isConnected) {
        if (link.getAttribute('rel') === '') link.setAttribute('rel', rel);
        nativeIconRels.delete(link);
      }
    }
    for (const link of document.head.querySelectorAll('link[rel]')) {
      if (link === tabIcon) continue;
      const rel = link.getAttribute('rel');
      if (!rel?.split(/\s+/).some(token => token.toLowerCase() === 'icon')) continue;
      nativeIconRels.set(link, rel);
      link.setAttribute('rel', '');
    }
    if (!tabIcon) tabIcon = document.createElement('link');
    if (tabIcon.getAttribute('rel') !== 'icon') tabIcon.setAttribute('rel', 'icon');
    if (tabIcon.getAttribute('type') !== 'image/png') tabIcon.setAttribute('type', 'image/png');
    if (tabIcon.getAttribute('sizes') !== '64x64') tabIcon.setAttribute('sizes', '64x64');
    if (tabIcon.getAttribute('href') !== iconData) tabIcon.setAttribute('href', iconData);
    if (tabIcon.parentNode !== document.head) document.head.appendChild(tabIcon);
  }

  function syncTabHead() {
    if (!tabActive) return;
    if (observedHead !== document.head) {
      headObserver?.disconnect();
      observedHead = document.head;
      if (observedHead) {
        headObserver = new MutationObserver(updateTabBrand);
        headObserver.observe(observedHead, {
          childList: true, subtree: true, characterData: true,
          attributes: true, attributeFilter: ['rel', 'type', 'sizes', 'href']
        });
      }
    }
    updateTabBrand();
  }

  function applyTabBrand(active) {
    if (active === tabActive) return;
    tabActive = active;
    if (active) {
      headRootObserver = new MutationObserver(syncTabHead);
      headRootObserver.observe(document.documentElement, { childList: true });
      syncTabHead();
    } else {
      headRootObserver?.disconnect();
      headObserver?.disconnect();
      headRootObserver = headObserver = observedHead = null;
      restoreTabTitle();
      tabIcon?.remove();
      tabIcon = null;
      for (const [link, rel] of nativeIconRels) {
        if (link.getAttribute('rel') === '') link.setAttribute('rel', rel);
      }
      nativeIconRels.clear();
    }
  }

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
    applyTabBrand(enabled);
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
