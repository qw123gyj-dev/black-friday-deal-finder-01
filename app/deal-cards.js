// deal-cards.js — one job: turn deals into the cards the shopper sees.
// Every card shows the product, store, sale price, usual price, discount,
// store link, check time and the honest verdict signal — nothing is hidden
// behind a click, so the finder reads at a glance.

import { CHECKED_ON, discountPct } from './deals.js';

export const SIGNAL_LABELS = {
  'new-low': 'New low',
  strong: 'Strong price',
  routine: 'Routine sale',
};

export const SIGNAL_BLURBS = {
  'new-low': 'At or near the lowest price tracked for this product.',
  strong: 'A real cut worth acting on.',
  routine: 'A small cut — buy it for the product, not the price.',
};

function money(value) {
  return `$${value.toFixed(2).replace(/\.00$/, '')}`;
}

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

// One deal card. The whole card is a link to the store; the verdict, the
// prices and the check time are visible without opening anything.
export function dealCardHtml(deal) {
  const pct = discountPct(deal);
  return `
<article class="deal-card signal-${deal.signal}" data-deal-id="${deal.id}">
  <div class="deal-top">
    <span class="deal-store">${escapeHtml(deal.store)}</span>
    <span class="deal-category">${escapeHtml(deal.category)}</span>
  </div>
  <h3 class="deal-name">
    <a href="#/deal/${deal.id}">${escapeHtml(deal.name)}</a>
  </h3>
  <div class="deal-prices">
    <span class="deal-sale">${money(deal.sale)}</span>
    <span class="deal-usual"><s>${money(deal.usual)}</s></span>
    <span class="deal-pct">−${pct}%</span>
  </div>
  <p class="deal-save">You save ${money(deal.usual - deal.sale)}</p>
  <p class="deal-verdict" title="${escapeHtml(SIGNAL_BLURBS[deal.signal])}">
    <span class="verdict-dot" aria-hidden="true"></span>
    ${SIGNAL_LABELS[deal.signal]}
  </p>
  <p class="deal-checked">Checked ${CHECKED_ON} · ${escapeHtml(deal.source)}</p>
  <div class="deal-actions">
    <a class="deal-shop" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} ↗</a>
    <a class="deal-why" href="#/deal/${deal.id}">Why this is a deal</a>
  </div>
</article>`;
}

export function dealGridHtml(deals) {
  if (deals.length === 0) {
    return `
<div class="empty-state">
  <p class="empty-title">No deals match that search.</p>
  <p>Try a shorter word, a different category, or clear the discount filter — every deal on this page was checked on ${CHECKED_ON}.</p>
</div>`;
  }
  return deals.map(dealCardHtml).join('\n');
}

// The "N deals · $X total savings" line above the grid.
export function resultLineHtml(shown, total) {
  if (shown === total) return `Showing all ${total} deals`;
  return `Showing ${shown} of ${total} deals`;
}
