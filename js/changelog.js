// Builds the changelog timeline from the repo's CHANGELOG.md.
import { parseChangelog } from './changelog-parse.js';

const SOURCE = 'https://raw.githubusercontent.com/cord-note/cord/main/CHANGELOG.md';
const RAW = 'https://raw.githubusercontent.com/cord-note/cord/main/';
// Releases with a page of their own on this site.
const PAGES = { '3.0.0': '../releases/3.0/' };

const list = document.getElementById('log');
const status = document.getElementById('log-status');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const url = (href) => (/^(https?:|#|mailto:)/.test(href) ? href : RAW + href.replace(/^\.?\//, ''));

// Inline markdown: code, bold, italic, links. Escapes everything else.
function inline(text) {
  const codes = [];
  let s = esc(text).replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(c) - 1}\u0000`);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, h) => `<a href="${esc(url(h.replace(/&amp;/g, '&')))}">${t}</a>`);
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[Number(i)]}</code>`);
}

function renderBlocks(blocks) {
  let html = '';
  let images = [];
  const flush = () => {
    if (!images.length) return;
    const imgs = images.map((im) => `<img src="${esc(url(im.src))}" alt="${esc(im.alt)}" loading="lazy">`).join('');
    html += `<details class="log-shots"><summary>${images.length === 1 ? '1 picture' : `${images.length} pictures`}</summary><div class="log-imgs">${imgs}</div></details>`;
    images = [];
  };
  for (const b of blocks) {
    if (b.type === 'image') { images.push(b); continue; }
    flush();
    if (b.type === 'heading') html += `<h3>${inline(b.text)}</h3>`;
    else if (b.type === 'list') html += `<ul>${b.items.map((i) => `<li>${inline(i)}</li>`).join('')}</ul>`;
    else html += `<p>${inline(b.text)}</p>`;
  }
  flush();
  return html;
}

function render(entries) {
  list.innerHTML = entries.map((e) => {
    const id = `v${e.version}`;
    const pre = e.version.includes('-');
    const major = /^\d+\.0\.0$/.test(e.version);
    const page = PAGES[e.version];
    return `<li class="log-entry${major ? ' is-major' : ''}${pre ? ' is-pre' : ''}" id="${esc(id)}">
      <div class="log-meta">
        <a class="log-version" href="#${esc(id)}">${esc(e.version)}</a>
        ${e.date ? `<span class="log-date mono">${esc(e.date)}</span>` : ''}
        ${pre ? '<span class="log-badge">Beta</span>' : ''}
        ${page ? `<a class="log-badge" href="${page}">What's new</a>` : ''}
      </div>
      <div class="log-body">${renderBlocks(e.blocks)}</div>
    </li>`;
  }).join('');
  status.hidden = true;
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

try {
  const response = await fetch(SOURCE, { cache: 'no-cache' });
  if (!response.ok) throw new Error(String(response.status));
  render(parseChangelog(await response.text()));
} catch {
  status.innerHTML = 'Could not load the changelog just now. It is also in <a href="https://github.com/cord-note/cord/blob/main/CHANGELOG.md">CHANGELOG.md</a> on GitHub.';
}
