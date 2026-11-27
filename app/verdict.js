// The "is it really a deal" signal. A discount alone is not proof: a
// store can raise the "usual" price first. So the verdict weighs the
// size of the cut together with the price-history evidence each deal
// carries (see deals.js: `lowestEver` and `evidence`).
//
// Tiers, best first:
//   TRUE LOW     — the lowest price the listing has had, or a cut of 50%+
//   STRONG PRICE — a cut of 25% or more with real history behind it
//   SOLID DEAL   — a cut of 15% or more, worth buying if you wanted it
//   MODEST CUT   — under 15%: real, but only buy if you were buying anyway
// A deal with no evidence and no history never rises above SOLID DEAL.

export function discountPct(deal) {
  if (!deal.usual || deal.usual <= 0) return 0;
  return Math.round(((deal.usual - deal.sale) / deal.usual) * 100);
}

export function savedAmount(deal) {
  return Math.round((deal.usual - deal.sale) * 100) / 100;
}

export function verdictFor(deal) {
  const pct = discountPct(deal);
  if (deal.lowestEver || pct >= 50) {
    return { tier: 'TRUE LOW', rank: 0, blurb: 'Lowest price tracked — buy now if you want it.' };
  }
  if (pct >= 25) {
    return { tier: 'STRONG PRICE', rank: 1, blurb: 'A real cut, well below the usual price.' };
  }
  if (pct >= 15) {
    return { tier: 'SOLID DEAL', rank: 2, blurb: 'A genuine discount, not a record low.' };
  }
  return { tier: 'MODEST CUT', rank: 3, blurb: 'Real, but small — only if you were buying anyway.' };
}

// Best first: verdict tier, then discount, then dollars saved.
export function compareDeals(a, b) {
  const va = verdictFor(a);
  const vb = verdictFor(b);
  if (va.rank !== vb.rank) return va.rank - vb.rank;
  const pa = discountPct(a);
  const pb = discountPct(b);
  if (pa !== pb) return pb - pa;
  return savedAmount(b) - savedAmount(a);
}

export const SORTS = {
  best: { label: 'Best deals first', fn: compareDeals },
  discount: {
    label: 'Biggest % off',
    fn: (a, b) => discountPct(b) - discountPct(a) || savedAmount(b) - savedAmount(a),
  },
  saved: {
    label: 'Most dollars saved',
    fn: (a, b) => savedAmount(b) - savedAmount(a) || discountPct(b) - discountPct(a),
  },
  price: {
    label: 'Lowest price',
    fn: (a, b) => a.sale - b.sale,
  },
};

export function money(n) {
  return '$' + n.toFixed(2).replace(/\.00$/, '');
}

export function formatChecked(deal, checkedDay) {
  return 'Checked ' + checkedDay + ' · via ' + deal.source + ', ' + deal.sourceDate;
}
