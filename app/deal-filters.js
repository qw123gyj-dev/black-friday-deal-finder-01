// deal-filters.js — one job: decide which deals match the shopper's current
// search, category, store, discount and sort choices. Pure functions, no DOM.

import { DEALS, discountPct, dollarsSaved } from './deals.js';

export const SORTS = {
  'best-first': 'Best first',
  'biggest-pct': 'Biggest discount %',
  'biggest-save': 'Biggest dollars saved',
  'price-low': 'Price: low to high',
  'price-high': 'Price: high to low',
  'name-az': 'Name A–Z',
};

export const DISCOUNT_BANDS = {
  any: { label: 'Any discount', min: 0 },
  '20': { label: '20% off or more', min: 20 },
  '30': { label: '30% off or more', min: 30 },
  '40': { label: '40% off or more', min: 40 },
  '50': { label: '50% off or more', min: 50 },
};

// Verdict strength, so "best first" puts genuine lows ahead of routine cuts.
const SIGNAL_RANK = { 'new-low': 0, strong: 1, routine: 2 };

export function emptyFilters() {
  return { query: '', category: 'All', store: 'All', discount: 'any', sort: 'best-first' };
}

// Read the filters out of the page's address bar, so a link can open the
// finder pre-filtered (and screenshots can show a filter working).
export function filtersFromUrl(search) {
  const params = new URLSearchParams(search);
  const filters = emptyFilters();
  if (params.get('q')) filters.query = params.get('q');
  if (params.get('cat')) filters.category = params.get('cat');
  if (params.get('store')) filters.store = params.get('store');
  if (params.get('min') && DISCOUNT_BANDS[params.get('min')]) filters.discount = params.get('min');
  if (params.get('sort') && SORTS[params.get('sort')]) filters.sort = params.get('sort');
  return filters;
}

export function filtersToUrl(filters) {
  const params = new URLSearchParams();
  if (filters.query) params.set('q', filters.query);
  if (filters.category !== 'All') params.set('cat', filters.category);
  if (filters.store !== 'All') params.set('store', filters.store);
  if (filters.discount !== 'any') params.set('min', filters.discount);
  if (filters.sort !== 'best-first') params.set('sort', filters.sort);
  const text = params.toString();
  return text ? `?${text}` : '';
}

function matchesQuery(deal, query) {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  const haystack = [deal.name, deal.store, deal.category, deal.source].join(' ').toLowerCase();
  return needle.split(/\s+/).every((word) => haystack.includes(word));
}

function compareDeals(sort, a, b) {
  switch (sort) {
    case 'biggest-pct':
      return discountPct(b) - discountPct(a) || a.sale - b.sale;
    case 'biggest-save':
      return dollarsSaved(b) - dollarsSaved(a) || discountPct(b) - discountPct(a);
    case 'price-low':
      return a.sale - b.sale;
    case 'price-high':
      return b.sale - a.sale;
    case 'name-az':
      return a.name.localeCompare(b.name);
    case 'best-first':
    default:
      return (
        SIGNAL_RANK[a.signal] - SIGNAL_RANK[b.signal] ||
        discountPct(b) - discountPct(a) ||
        a.sale - b.sale
      );
  }
}

export function applyFilters(filters, deals = DEALS) {
  const band = DISCOUNT_BANDS[filters.discount] ?? DISCOUNT_BANDS.any;
  const matched = deals.filter((deal) => {
    if (!matchesQuery(deal, filters.query)) return false;
    if (filters.category !== 'All' && deal.category !== filters.category) return false;
    if (filters.store !== 'All' && deal.store !== filters.store) return false;
    if (discountPct(deal) < band.min) return false;
    return true;
  });
  return [...matched].sort((a, b) => compareDeals(filters.sort, a, b));
}

export function countByCategory(deals = DEALS) {
  const counts = new Map();
  for (const deal of deals) counts.set(deal.category, (counts.get(deal.category) ?? 0) + 1);
  return counts;
}

export function countByStore(deals = DEALS) {
  const counts = new Map();
  for (const deal of deals) counts.set(deal.store, (counts.get(deal.store) ?? 0) + 1);
  return counts;
}

// The headline stats for the page: how many deals, how much they save in total,
// and the single deepest cut — all computed from the data, never typed in.
export function finderStats(deals = DEALS) {
  const totalSaved = deals.reduce((sum, deal) => sum + dollarsSaved(deal), 0);
  const deepest = deals.reduce((best, deal) =>
    discountPct(deal) > discountPct(best) ? deal : best,
  );
  const newLows = deals.filter((deal) => deal.signal === 'new-low').length;
  return { total: deals.length, totalSaved, deepest, newLows };
}
