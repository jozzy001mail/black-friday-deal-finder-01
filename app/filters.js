// Filtering and sorting for the deal finder. Pure functions over the DEALS
// array in data.js: no DOM here, so the logic is testable on its own.

import { DEALS, VERDICTS } from './data.js';

// Whole-number discount percent, from the two prices on the deal itself.
export function discountPct(deal) {
  if (!deal.usual || deal.usual <= deal.sale) return 0;
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

// Dollars saved, from the two prices on the deal itself.
export function savedAmount(deal) {
  return Math.max(0, deal.usual - deal.sale);
}

// The "is it really a deal" rank, for sorting by verdict strength.
export function verdictRank(deal) {
  return VERDICTS[deal.verdict] ? VERDICTS[deal.verdict].rank : 0;
}

// Current filter state. `minDiscount` is a percent (0 = any). `query` is
// matched against product, store and category, case-insensitively.
export function defaultFilters() {
  return {
    query: '',
    category: 'All',
    store: 'All',
    minDiscount: 0,
    verdict: 'All',
    sort: 'best',
  };
}

export function applyFilters(deals, f) {
  const q = f.query.trim().toLowerCase();
  return deals.filter((deal) => {
    if (f.category !== 'All' && deal.category !== f.category) return false;
    if (f.store !== 'All' && deal.store !== f.store) return false;
    if (f.verdict !== 'All' && deal.verdict !== f.verdict) return false;
    if (discountPct(deal) < f.minDiscount) return false;
    if (q) {
      const hay = `${deal.product} ${deal.store} ${deal.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

// Sort orders shown in the sort menu.
export const SORTS = {
  best: 'Best deals first',
  discount: 'Biggest % off',
  saving: 'Biggest $ saving',
  priceLow: 'Lowest price',
  priceHigh: 'Highest price',
};

export function sortDeals(deals, sort) {
  const list = deals.slice();
  switch (sort) {
    case 'discount':
      return list.sort((a, b) => discountPct(b) - discountPct(a) || savedAmount(b) - savedAmount(a));
    case 'saving':
      return list.sort((a, b) => savedAmount(b) - savedAmount(a));
    case 'priceLow':
      return list.sort((a, b) => a.sale - b.sale);
    case 'priceHigh':
      return list.sort((a, b) => b.sale - a.sale);
    case 'best':
    default:
      // Verdict strength first, then discount, then dollars saved.
      return list.sort(
        (a, b) =>
          verdictRank(b) - verdictRank(a) ||
          discountPct(b) - discountPct(a) ||
          savedAmount(b) - savedAmount(a),
      );
  }
}

// Summary numbers for the stats bar, computed from a deal list.
export function summarize(deals) {
  const totalSaved = deals.reduce((sum, d) => sum + savedAmount(d), 0);
  const avgDiscount =
    deals.length === 0
      ? 0
      : Math.round(deals.reduce((sum, d) => sum + discountPct(d), 0) / deals.length);
  const newLows = deals.filter((d) => d.verdict === 'newlow').length;
  return { count: deals.length, totalSaved, avgDiscount, newLows };
}

export { DEALS };
