// Rendering for the deal finder: turns deals into HTML and writes it into
// the page. No data fetching here — every deal comes from data.js.

import { SOURCES, VERDICTS, CHECKED_LABEL } from './data.js';
import { discountPct, savedAmount } from './filters.js';

export function money(n) {
  const text = n % 1 === 0 ? String(n) : n.toFixed(2);
  return '$' + text.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// Two-letter monogram for the product tile, from the product's words.
export function monogram(product) {
  const words = product.replace(/[^A-Za-z0-9 ]/g, '').split(' ').filter(Boolean);
  const first = words[0] ? words[0][0] : 'D';
  const second = words[1] ? words[1][0] : words[0] ? words[0][1] || 'e' : 'e';
  return (first + second).toUpperCase();
}

export function verdictBadge(deal) {
  const v = VERDICTS[deal.verdict];
  return `<span class="verdict verdict-${deal.verdict}">${v ? v.label : deal.verdict}</span>`;
}

export function sourceLink(deal) {
  const s = SOURCES[deal.source];
  if (!s) return '';
  return `<a class="source-link" href="${s.url}" target="_blank" rel="noopener">Price source: ${s.name}</a>`;
}

export function dealCard(deal) {
  const pct = discountPct(deal);
  const saved = savedAmount(deal);
  return `<article class="card" data-id="${deal.id}">
    <a class="card-link" href="#/deal/${deal.id}" aria-label="${escapeHtml(deal.product)} details">
      <div class="tile tile-${deal.category.replace(/[^a-z]/gi, '').toLowerCase()}">${monogram(deal.product)}</div>
      <div class="card-body">
        <div class="card-top">
          <span class="store">${deal.store}</span>
          <span class="category">${deal.category}</span>
        </div>
        <h3>${escapeHtml(deal.product)}</h3>
        <div class="prices">
          <span class="sale">${money(deal.sale)}</span>
          <span class="usual">${money(deal.usual)}</span>
          <span class="off">-${pct}%</span>
        </div>
        <p class="save-line">Save ${money(saved)} (${pct}% off)</p>
        <div class="verdict-row">${verdictBadge(deal)}</div>
        <p class="evidence">${escapeHtml(deal.evidence)}</p>
        <p class="checked">${CHECKED_LABEL} · ${sourceLink(deal)}</p>
      </div>
    </a>
    <a class="buy" href="${deal.url}" target="_blank" rel="noopener">View at ${deal.store} &rarr;</a>
  </article>`;
}

export function renderGrid(list, gridEl, emptyEl) {
  if (list.length === 0) {
    gridEl.innerHTML = '';
    emptyEl.hidden = false;
    return;
  }
  emptyEl.hidden = true;
  gridEl.innerHTML = list.map(dealCard).join('');
}

export function renderStats(summary, statsEl) {
  statsEl.innerHTML = `
    <div class="stat"><span class="stat-num">${summary.count}</span><span class="stat-label">deals checked</span></div>
    <div class="stat"><span class="stat-num">${money(summary.totalSaved)}</span><span class="stat-label">total savings</span></div>
    <div class="stat"><span class="stat-num">${summary.avgDiscount}%</span><span class="stat-label">average discount</span></div>
    <div class="stat"><span class="stat-num">${summary.newLows}</span><span class="stat-label">new lows</span></div>`;
}

export function renderDetail(deal, detailEl) {
  const pct = discountPct(deal);
  const saved = savedAmount(deal);
  const v = VERDICTS[deal.verdict];
  detailEl.innerHTML = `
    <a class="back" href="#/">&larr; All deals</a>
    <article class="detail">
      <div class="tile tile-${deal.category.replace(/[^a-z]/gi, '').toLowerCase()} tile-big">${monogram(deal.product)}</div>
      <div class="detail-body">
        <div class="card-top">
          <span class="store">${deal.store}</span>
          <span class="category">${deal.category}</span>
        </div>
        <h2>${escapeHtml(deal.product)}</h2>
        <div class="prices prices-big">
          <span class="sale">${money(deal.sale)}</span>
          <span class="usual">${money(deal.usual)}</span>
          <span class="off">-${pct}%</span>
        </div>
        <p class="save-line">You save ${money(saved)} — ${pct}% off the usual price of ${money(deal.usual)}.</p>
        <div class="verdict-row">${verdictBadge(deal)}
          <span class="verdict-meaning">${verdictMeaning(deal.verdict)}</span>
        </div>
        <h3>Why this is a real deal</h3>
        <p class="evidence">${escapeHtml(deal.evidence)}</p>
        <h3>Checked when, and where</h3>
        <p class="checked">Price checked 27 Nov 2026 at ${deal.store} or in the deals source below. Prices move during Black Friday — confirm the price on the store page before you buy.</p>
        <p class="checked">${sourceLink(deal)}</p>
        <a class="buy buy-big" href="${deal.url}" target="_blank" rel="noopener">View at ${deal.store} &rarr;</a>
      </div>
    </article>`;
}

export function verdictMeaning(verdict) {
  switch (verdict) {
    case 'newlow':
      return 'The lowest price reported for this product this year.';
    case 'strong':
      return 'A deep cut — about 30% or more, or $100+ — on a product worth buying.';
    case 'good':
      return 'A solid saving. Buy it if you already wanted it.';
    case 'routine':
      return 'A small cut. Only worth it if you were buying it anyway.';
    default:
      return '';
  }
}

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
