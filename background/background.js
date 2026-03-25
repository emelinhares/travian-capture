/**
 * background.js — Travian Kingdoms Capture
 * Service worker MV3. Recebe capturas, armazena em chrome.storage.local.
 * Limite configurável de entradas (padrão 5000).
 */

const MAX_ENTRIES = 5000;
const STORAGE_KEY = 'tkc_captures';

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type !== 'TKC_CAPTURE') return;

  const entry = {
    ...msg.entry,
    tabId: sender.tab?.id ?? null,
    tabUrl: sender.tab?.url ?? null,
  };

  chrome.storage.local.get([STORAGE_KEY], (result) => {
    const captures = result[STORAGE_KEY] || [];
    captures.push(entry);

    // Manter apenas as últimas MAX_ENTRIES
    const trimmed = captures.length > MAX_ENTRIES
      ? captures.slice(captures.length - MAX_ENTRIES)
      : captures;

    chrome.storage.local.set({ [STORAGE_KEY]: trimmed });
  });
});

// Limpar todas as capturas (chamado pelo painel)
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type !== 'TKC_CLEAR') return;
  chrome.storage.local.set({ [STORAGE_KEY]: [] }, () => {
    sendResponse({ ok: true });
  });
  return true; // async response
});
