/**
 * Storage.js — wrapper chrome.storage.local
 */

const STORAGE_KEY = 'tkc_captures';

export const Storage = {
  getAll() {
    return new Promise((resolve) => {
      chrome.storage.local.get([STORAGE_KEY], (r) => resolve(r[STORAGE_KEY] || []));
    });
  },

  clear() {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage({ type: 'TKC_CLEAR' }, resolve);
    });
  },
};
