/* Guard Classic - Chromium MV3; only local CSS on the exact forum origin. */
'use strict';
const ORIGIN = 'https://forum.arzguard.com';
const FILES = ['layout.css', 'components.css', 'details.css', 'archive.css', 'holiday.css'];
let cssPromise;
function localStyles() {
  if (!cssPromise) {
    cssPromise = Promise.all(FILES.map(async (file) => {
      const response = await fetch(chrome.runtime.getURL(file));
      if (!response.ok) throw new Error('Packaged CSS unavailable');
      const css = await response.text();
      return css.replace(/url\(\s*(['"])(assets\/[^'"]+)\1\s*\)/g,
        (_whole, _quote, asset) => 'url("' + chrome.runtime.getURL(asset) + '")');
    })).then(parts => parts.join('\n')).catch(error => {
      cssPromise = undefined;
      throw error;
    });
  }
  return cssPromise;
}

function allowed(sender) {
  try {
    return sender.id === chrome.runtime.id &&
      sender.frameId === 0 &&
      Number.isInteger(sender.tab?.id) &&
      typeof sender.documentId === 'string' &&
      new URL(sender.url).origin === ORIGIN;
  } catch { return false; }
}

chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (message?.type !== 'guard-classic:stylesheet' || !allowed(sender)) return false;
  localStyles().then(css => chrome.scripting.insertCSS({
    target: {tabId: sender.tab.id, documentIds: [sender.documentId]},
    css, origin: 'USER'
  })).then(() => respond({ok: true}), () => respond({ok: false}));
  return true;
});
