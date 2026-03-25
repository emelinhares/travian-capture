/**
 * content.js — Travian Kingdoms Capture
 * Injeta o inject.js no contexto da página e faz ponte
 * entre a página e o background via chrome.runtime.
 */

(function () {
  'use strict';

  // ── Injetar script no world context ───────────────────────────────────────
  const script = document.createElement('script');
  script.src = chrome.runtime.getURL('inject/inject.js');
  script.onload = () => script.remove();
  (document.head || document.documentElement).appendChild(script);

  // ── Receber capturas da página ─────────────────────────────────────────────
  window.addEventListener('message', (event) => {
    if (event.source !== window) return;
    if (!event.data || !event.data.__TKC__) return;

    const entry = event.data.entry;

    chrome.runtime.sendMessage({ type: 'TKC_CAPTURE', entry });
  });

})();
