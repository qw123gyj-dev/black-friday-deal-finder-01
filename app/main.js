// main.js — one job: wire the finder together. It builds the filter controls
// from the data, re-renders the grid whenever a filter changes, and switches
// between the deal list and a single-deal page on the hash route.

import { CATEGORIES, CHECKED_NOTE, DEALS, STORES, discountPct } from './deals.js';
import {
  DISCOUNT_BANDS,
  SORTS,
  applyFilters,
  countByCategory,
  countByStore,
  filtersFromUrl,
  filtersToUrl,
  finderStats,
} from './deal-filters.js';
import { dealGridHtml, resultLineHtml } from './deal-cards.js';
import { dealDetailHtml, dealNotFoundHtml, findDeal } from './deal-detail.js';

const app = document.getElementById('app');
const stats = finderStats(DEALS);
let filters = filtersFromUrl(location.search);

function option(value, label, selected) {
  return `<option value="${value}"${value === selected ? ' selected' : ''}>${label}</option>`;
}

// The filter bar: search box, category chips, store and discount selects,
// sort select — every control is built from the data, so a category or store
// with no deals can never appear as a choice.
function filterBarHtml() {
  const catCounts = countByCategory(DEALS);
  const storeCounts = countByStore(DEALS);
  const chips = ['All', ...CATEGORIES]
    .map((cat) => {
      const count = cat === 'All' ? DEALS.length : (catCounts.get(cat) ?? 0);
      const active = filters.category === cat ? ' aria-pressed="true"' : '';
      return `<button type="button" class="chip${filters.category === cat ? ' chip-active' : ''}" data-category="${cat}"${active}>${cat} · ${count}</button>`;
    })
    .join('\n');
  return `
<section class="filters" aria-label="Search and filter deals">
  <div class="filters-row">
    <label class="search-label" for="search">Search deals
      <input id="search" type="search" placeholder="Try “AirPods”, “TV”, “LEGO”…" value="${filters.query.replaceAll('"', '&quot;')}" autocomplete="off">
    </label>
    <label class="select-label" for="store">Store
      <select id="store">
        ${option('All', `All stores (${DEALS.length})`, filters.store)}
        ${STORES.map((store) => option(store, `${store} (${storeCounts.get(store) ?? 0})`, filters.store)).join('\n')}
      </select>
    </label>
    <label class="select-label" for="discount">Discount
      <select id="discount">
        ${Object.entries(DISCOUNT_BANDS).map(([key, band]) => option(key, band.label, filters.discount)).join('\n')}
      </select>
    </label>
    <label class="select-label" for="sort">Sort by
      <select id="sort">
        ${Object.entries(SORTS).map(([key, label]) => option(key, label, filters.sort)).join('\n')}
      </select>
    </label>
  </div>
  <div class="chips" role="group" aria-label="Filter by category">
    ${chips}
  </div>
</section>`;
}

function statsHtml() {
  return `
<section class="stats" aria-label="Sale at a glance">
  <div class="stat"><span class="stat-number">${stats.total}</span><span class="stat-label">deals checked</span></div>
  <div class="stat"><span class="stat-number">${stats.newLows}</span><span class="stat-label">at new lows</span></div>
  <div class="stat"><span class="stat-number">$${Math.round(stats.totalSaved).toLocaleString('en-US')}</span><span class="stat-label">total savings</span></div>
  <div class="stat"><span class="stat-number">−${discountPct(stats.deepest)}%</span><span class="stat-label">deepest cut: ${stats.deepest.name}</span></div>
</section>`;
}

function listHtml() {
  const shown = applyFilters(filters);
  return `
${statsHtml()}
${filterBarHtml()}
<p class="result-line" id="result-line" aria-live="polite">${resultLineHtml(shown.length, DEALS.length)}</p>
<div class="deal-grid">
${dealGridHtml(shown)}
</div>
<footer class="method">
  <h2>How these deals were checked</h2>
  <p>${CHECKED_NOTE}</p>
  <p>Every deal carries its store, its sale and usual prices, the discount computed from those two prices, and the source that named the price. The verdict on each deal — new low, strong price or routine sale — is judged on the evidence shown on its page, not on the size of the discount alone. This finder takes no money from any store and shows no sponsored placement; the order is best verdict first, then biggest discount.</p>
  <p>Sale windows: Amazon Black Friday Week Nov 19–30 · Best Buy Nov 19–28 · Walmart Nov 23–29 · Target Nov 22–29 · Costco Phase 2 through Dec 1. Cyber Monday is Nov 30.</p>
</footer>`;
}

// Re-render only the grid and the result line on a filter change, so the
// search box keeps focus and the page does not jump.
function refreshGrid() {
  const shown = applyFilters(filters);
  const grid = app.querySelector('.deal-grid');
  const line = app.querySelector('#result-line');
  if (grid) grid.innerHTML = dealGridHtml(shown);
  if (line) line.textContent = resultLineHtml(shown.length, DEALS.length);
  const url = filtersToUrl(filters);
  history.replaceState(null, '', url || location.pathname);
}

function render() {
  const hash = location.hash;
  if (hash.startsWith('#/deal/')) {
    const deal = findDeal(decodeURIComponent(hash.slice('#/deal/'.length)));
    app.innerHTML = deal ? dealDetailHtml(deal) : dealNotFoundHtml(hash.slice('#/deal/'.length));
    window.scrollTo(0, 0);
    return;
  }
  app.innerHTML = listHtml();
  wireFilters();
}

function wireFilters() {
  const search = document.getElementById('search');
  const store = document.getElementById('store');
  const discount = document.getElementById('discount');
  const sort = document.getElementById('sort');
  search.addEventListener('input', () => {
    filters.query = search.value;
    refreshGrid();
  });
  store.addEventListener('change', () => {
    filters.store = store.value;
    render();
  });
  discount.addEventListener('change', () => {
    filters.discount = discount.value;
    render();
  });
  sort.addEventListener('change', () => {
    filters.sort = sort.value;
    refreshGrid();
  });
  app.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      filters.category = chip.dataset.category;
      render();
    });
  });
}

window.addEventListener('hashchange', render);
render();
