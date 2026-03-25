/**
 * panel.js — Travian Kingdoms Capture
 * Popup UI: lista capturas, filtra, exporta JSON.
 */

const STORAGE_KEY = 'tkc_captures';

let allCaptures = [];
let filterText  = '';

const elCount      = document.getElementById('count');
const elStats      = document.getElementById('statControllers');
const elList       = document.getElementById('list');
const filterInput  = document.getElementById('filterInput');
const btnRefresh   = document.getElementById('btnRefresh');
const btnExport    = document.getElementById('btnExport');
const btnClear     = document.getElementById('btnClear');

// ── Carregar dados ─────────────────────────────────────────────────────────

async function load() {
  return new Promise((resolve) => {
    chrome.storage.local.get([STORAGE_KEY], (r) => resolve(r[STORAGE_KEY] || []));
  });
}

// ── Renderizar ─────────────────────────────────────────────────────────────

function formatTime(ts) {
  const d = new Date(ts);
  return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function filtered() {
  if (!filterText) return allCaptures;
  const q = filterText.toLowerCase();
  return allCaptures.filter(e =>
    (e.query?.c || '').toLowerCase().includes(q) ||
    (e.query?.a || '').toLowerCase().includes(q) ||
    e.url.toLowerCase().includes(q)
  );
}

function renderStats(captures) {
  const counts = {};
  captures.forEach(e => {
    const key = e.query?.c || '?';
    counts[key] = (counts[key] || 0) + 1;
  });
  elStats.textContent = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([k, v]) => `${k}:${v}`)
    .join('  |  ');
}

function render() {
  const data = filtered();

  elCount.textContent = `${allCaptures.length} capturas`;
  renderStats(allCaptures);

  if (data.length === 0) {
    elList.innerHTML = '<div class="empty">Nenhuma captura ainda.<br>Jogue normalmente para capturar requests.</div>';
    return;
  }

  elList.innerHTML = '';

  // Mostrar as mais recentes primeiro
  [...data].reverse().forEach((entry, i) => {
    const div = document.createElement('div');
    div.className = 'entry';
    div.dataset.idx = i;

    const header = document.createElement('div');
    header.className = 'entry-header';
    header.innerHTML = `
      <span class="tag-c">${entry.query?.c || '?'}</span>
      <span class="tag-a">${entry.query?.a || entry.url}</span>
      <span class="tag-status">${entry.status}</span>
      <span class="tag-time">${formatTime(entry.capturedAt)}</span>
    `;

    const body = document.createElement('div');
    body.className = 'entry-body';
    const pre = document.createElement('pre');
    pre.textContent = JSON.stringify(entry, null, 2);
    body.appendChild(pre);

    div.appendChild(header);
    div.appendChild(body);

    div.addEventListener('click', () => {
      div.classList.toggle('open');
    });

    elList.appendChild(div);
  });
}

// ── Exportar ───────────────────────────────────────────────────────────────

function exportJSON() {
  const data = filtered();
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `travian-capture-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

// ── Limpar ─────────────────────────────────────────────────────────────────

function clearAll() {
  if (!confirm(`Apagar ${allCaptures.length} capturas?`)) return;
  chrome.runtime.sendMessage({ type: 'TKC_CLEAR' }, () => {
    allCaptures = [];
    render();
  });
}

// ── Eventos ────────────────────────────────────────────────────────────────

btnRefresh.addEventListener('click', async () => {
  allCaptures = await load();
  render();
});

btnExport.addEventListener('click', exportJSON);
btnClear.addEventListener('click', clearAll);

filterInput.addEventListener('input', () => {
  filterText = filterInput.value.trim();
  render();
});

// ── Init ───────────────────────────────────────────────────────────────────

(async () => {
  allCaptures = await load();
  render();
})();
