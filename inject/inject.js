/**
 * inject.js — Travian Kingdoms Capture
 * Executado no contexto da página (world context), intercepta XHR e fetch.
 * Envia captura via postMessage para o content script.
 */

(function () {
  'use strict';

  // Evita dupla injeção
  if (window.__TKC_INJECTED__) return;
  window.__TKC_INJECTED__ = true;

  const API_PATTERN = /api\/\?c=/;

  function parseQuery(url) {
    try {
      const u = new URL(url, location.origin);
      return {
        c: u.searchParams.get('c') || '',
        a: u.searchParams.get('a') || '',
        p: u.searchParams.get('p') || '',
        t: u.searchParams.get('t') || '',
      };
    } catch {
      return { c: '', a: '', p: '', t: '' };
    }
  }

  function dispatch(entry) {
    window.postMessage({ __TKC__: true, entry }, '*');
  }

  // ── XHR Interceptor ────────────────────────────────────────────────────────

  const OrigXHR = window.XMLHttpRequest;

  class InterceptedXHR extends OrigXHR {
    constructor() {
      super();
      this._tkcUrl = '';
      this._tkcMethod = '';
      this._tkcRequestBody = null;
    }

    open(method, url, ...args) {
      this._tkcMethod = method;
      this._tkcUrl = url;
      super.open(method, url, ...args);
    }

    send(body) {
      if (API_PATTERN.test(this._tkcUrl)) {
        const url = this._tkcUrl;
        const method = this._tkcMethod;
        const query = parseQuery(url);
        const requestBody = body || null;
        const capturedAt = Date.now();

        this.addEventListener('load', () => {
          let responseData = null;
          try {
            responseData = JSON.parse(this.responseText);
          } catch {
            responseData = this.responseText;
          }

          dispatch({
            type: 'xhr',
            url,
            method,
            query,
            requestBody,
            status: this.status,
            responseData,
            capturedAt,
          });
        });
      }

      super.send(body);
    }
  }

  window.XMLHttpRequest = InterceptedXHR;

  // ── Fetch Interceptor ──────────────────────────────────────────────────────

  const origFetch = window.fetch;

  window.fetch = async function (input, init = {}) {
    const url = typeof input === 'string' ? input : input.url;

    if (!API_PATTERN.test(url)) {
      return origFetch(input, init);
    }

    const method = (init.method || 'GET').toUpperCase();
    const query = parseQuery(url);
    const requestBody = init.body || null;
    const capturedAt = Date.now();

    const response = await origFetch(input, init);
    const clone = response.clone();

    clone.text().then(text => {
      let responseData = null;
      try {
        responseData = JSON.parse(text);
      } catch {
        responseData = text;
      }

      dispatch({
        type: 'fetch',
        url,
        method,
        query,
        requestBody,
        status: response.status,
        responseData,
        capturedAt,
      });
    }).catch(() => {});

    return response;
  };

})();
