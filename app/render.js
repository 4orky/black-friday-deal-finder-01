// Renders one deal card and one deal detail page. All markup is built
// here so app.js only wires state and events. Prices, discounts and
// verdicts all come from verdict.js, so a card can never show a discount
// that disagrees with its two prices.

import { CHECKED_DAY } from './deals.js';
import { discountPct, formatChecked, money, savedAmount, verdictFor } from './verdict.js';

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function dealCard(deal) {
  const v = verdictFor(deal);
  const pct = discountPct(deal);
  return (
    '<article class="card tier-' +
    v.rank +
    '">' +
    '<div class="card-top"><span class="badge">' +
    v.tier +
    '</span><span class="pct">-' +
    pct +
    '%</span></div>' +
    '<h3><a href="#/deal/' +
    deal.id +
    '">' +
    esc(deal.name) +
    '</a></h3>' +
    '<p class="meta">' +
    esc(deal.brand) +
    ' · ' +
    esc(deal.category) +
    ' · ' +
    esc(deal.store) +
    '</p>' +
    '<p class="prices"><span class="sale">' +
    money(deal.sale) +
    '</span> <s class="usual">' +
    money(deal.usual) +
    '</s> <span class="save">save ' +
    money(savedAmount(deal)) +
    '</span></p>' +
    '<p class="blurb">' +
    esc(v.blurb) +
    '</p>' +
    '<p class="checked">' +
    esc(formatChecked(deal, CHECKED_DAY)) +
    '</p>' +
    '<a class="buy" href="' +
    esc(deal.url) +
    '" target="_blank" rel="noopener">See it at ' +
    esc(deal.store) +
    ' →</a>' +
    '</article>'
  );
}

export function dealPage(deal) {
  const v = verdictFor(deal);
  const pct = discountPct(deal);
  return (
    '<article class="detail">' +
    '<p><a class="back" href="#/">← All deals</a></p>' +
    '<div class="card-top"><span class="badge">' +
    v.tier +
    '</span><span class="pct">-' +
    pct +
    '%</span></div>' +
    '<h2>' +
    esc(deal.name) +
    '</h2>' +
    '<p class="meta">' +
    esc(deal.brand) +
    ' · ' +
    esc(deal.category) +
    ' · ' +
    esc(deal.store) +
    '</p>' +
    '<p class="prices big"><span class="sale">' +
    money(deal.sale) +
    '</span> <s class="usual">' +
    money(deal.usual) +
    '</s> <span class="save">you save ' +
    money(savedAmount(deal)) +
    ' (' +
    pct +
    '% off)</span></p>' +
    '<h3>Is it really a deal?</h3>' +
    '<p class="verdict-line"><strong>' +
    v.tier +
    '.</strong> ' +
    esc(v.blurb) +
    '</p>' +
    '<p>' +
    esc(deal.evidence) +
    '</p>' +
    (deal.lowestEver ? '<p class="lowtag">★ Lowest price this listing has had.</p>' : '') +
    '<h3>Before you buy</h3>' +
    '<p>' +
    esc(deal.note) +
    '</p>' +
    '<p class="checked">' +
    esc(formatChecked(deal, CHECKED_DAY)) +
    '. Prices move during the sale — confirm the price on the store page before you pay.</p>' +
    '<a class="buy big" href="' +
    esc(deal.url) +
    '" target="_blank" rel="noopener">See it at ' +
    esc(deal.store) +
    ' →</a>' +
    '</article>'
  );
}

export function notFoundPage() {
  return '<article class="detail"><h2>Deal not found</h2><p><a class="back" href="#/">← Back to all deals</a></p></article>';
}
