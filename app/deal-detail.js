// deal-detail.js — one job: the single-deal page a card links to. It shows
// the full evidence for the verdict, the source that named the price, and the
// store link — the part of the finder a careful shopper checks before buying.

import { CHECKED_NOTE, CHECKED_ON, DEALS, discountPct } from './deals.js';
import { SIGNAL_LABELS, SIGNAL_BLURBS } from './deal-cards.js';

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

export function findDeal(id) {
  return DEALS.find((deal) => deal.id === id);
}

// Same product at another store, so the shopper can compare before buying.
// The pairs are named explicitly in the data ("sameAs"), because names alone
// cannot tell the Bose headphones from the Bose earbuds.
export function sameProductElsewhere(deal) {
  const ids = new Set([deal.sameAs, ...DEALS.filter((other) => other.sameAs === deal.id).map((other) => other.id)]);
  return DEALS.filter((other) => ids.has(other.id));
}

export function dealDetailHtml(deal) {
  const pct = discountPct(deal);
  const elsewhere = sameProductElsewhere(deal);
  const compare = elsewhere.length
    ? `
    <section class="detail-compare">
      <h2>Same product at another store</h2>
      <ul>
        ${elsewhere
          .map(
            (other) => `<li><a href="#/deal/${other.id}">${escapeHtml(other.store)} — ${money(other.sale)} (was ${money(other.usual)}, −${discountPct(other)}%)</a></li>`,
          )
          .join('\n')}
      </ul>
    </section>`
    : '';
  const note = deal.note
    ? `<p class="detail-note"><strong>Good to know:</strong> ${escapeHtml(deal.note)}</p>`
    : '';
  return `
<article class="deal-detail">
  <p class="detail-back"><a href="#/">&larr; Back to all deals</a></p>
  <div class="detail-top">
    <span class="deal-store">${escapeHtml(deal.store)}</span>
    <span class="deal-category">${escapeHtml(deal.category)}</span>
  </div>
  <h2 class="detail-name">${escapeHtml(deal.name)}</h2>
  <div class="deal-prices detail-prices">
    <span class="deal-sale">${money(deal.sale)}</span>
    <span class="deal-usual"><s>${money(deal.usual)}</s></span>
    <span class="deal-pct">−${pct}%</span>
  </div>
  <p class="deal-save">You save ${money(deal.usual - deal.sale)} off the usual price.</p>
  <section class="detail-verdict signal-${deal.signal}">
    <h2>Is it really a deal? ${SIGNAL_LABELS[deal.signal]}</h2>
    <p>${escapeHtml(SIGNAL_BLURBS[deal.signal])}</p>
    <p>${escapeHtml(deal.evidence)}</p>
  </section>
  <section class="detail-source">
    <h2>Where the price was read</h2>
    <p>Checked ${CHECKED_ON} — source: ${escapeHtml(deal.source)}.</p>
    <p>${escapeHtml(CHECKED_NOTE)}</p>
  </section>
  ${note}
  ${compare}
  <p class="detail-shop">
    <a class="deal-shop" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} ↗</a>
  </p>
</article>`;
}

export function dealNotFoundHtml(id) {
  return `
<div class="empty-state">
  <p class="empty-title">No deal called “${escapeHtml(id)}” here.</p>
  <p><a href="#/">Back to all deals</a></p>
</div>`;
}
