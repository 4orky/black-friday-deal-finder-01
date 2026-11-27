// Wires the finder: search, category / store / discount filters, sort,
// the "true lows only" switch, and hash routes (#/ and #/deal/<id>).
// Filtering is pure functions over the deal list, so the count line
// always tells the truth about what is on screen.

import { CATEGORIES, CHECKED_DAY, STORES, deals } from './deals.js';
import { SORTS, compareDeals, discountPct, money, savedAmount, verdictFor } from './verdict.js';
import { dealCard, dealPage, notFoundPage } from './render.js';

const app = document.getElementById('app');
const state = { q: '', category: 'All', store: 'All', minPct: 0, lowsOnly: false, sort: 'best' };

// Shareable filtered views: ?q=oled&cat=TVs&store=Best+Buy&min=40&lows=1&sort=discount
(function readQuery() {
  const p = new URLSearchParams(location.search);
  if (p.get('q')) state.q = p.get('q').trim().toLowerCase();
  if (p.get('cat') && (p.get('cat') === 'All' || CATEGORIES.includes(p.get('cat')))) state.category = p.get('cat');
  if (p.get('store') && (p.get('store') === 'All' || STORES.includes(p.get('store')))) state.store = p.get('store');
  if (p.get('min') && [0, 25, 40, 50].includes(Number(p.get('min')))) state.minPct = Number(p.get('min'));
  if (p.get('lows') === '1') state.lowsOnly = true;
  if (p.get('sort') && SORTS[p.get('sort')]) state.sort = p.get('sort');
})();

function buildControls() {
  const bar = document.createElement('section');
  bar.className = 'controls';
  bar.innerHTML =
    '<label class="search">Search <input id="q" type="search" placeholder="Try “AirPods”, “OLED”, “vacuum”…"></label>' +
    '<label>Category <select id="cat"></select></label>' +
    '<label>Store <select id="store"></select></label>' +
    '<label>Min. discount <select id="minpct">' +
    '<option value="0">Any discount</option>' +
    '<option value="25">25% off or more</option>' +
    '<option value="40">40% off or more</option>' +
    '<option value="50">50% off or more</option>' +
    '</select></label>' +
    '<label>Sort <select id="sort"></select></label>' +
    '<label class="check"><input id="lows" type="checkbox"> True lows only</label>';
  const cat = bar.querySelector('#cat');
  ['All'].concat(CATEGORIES).forEach((c) => {
    const o = document.createElement('option');
    o.value = c;
    o.textContent = c === 'All' ? 'All categories' : c;
    cat.appendChild(o);
  });
  const store = bar.querySelector('#store');
  ['All'].concat(STORES).forEach((s) => {
    const o = document.createElement('option');
    o.value = s;
    o.textContent = s === 'All' ? 'All stores' : s;
    store.appendChild(o);
  });
  const sort = bar.querySelector('#sort');
  Object.keys(SORTS).forEach((k) => {
    const o = document.createElement('option');
    o.value = k;
    o.textContent = SORTS[k].label;
    sort.appendChild(o);
  });
  bar.querySelector('#q').value = state.q;
  cat.value = state.category;
  store.value = state.store;
  bar.querySelector('#minpct').value = String(state.minPct);
  sort.value = state.sort;
  bar.querySelector('#lows').checked = state.lowsOnly;
  bar.querySelector('#q').addEventListener('input', (e) => {
    state.q = e.target.value.trim().toLowerCase();
    renderList();
  });
  cat.addEventListener('change', (e) => {
    state.category = e.target.value;
    renderList();
  });
  store.addEventListener('change', (e) => {
    state.store = e.target.value;
    renderList();
  });
  bar.querySelector('#minpct').addEventListener('change', (e) => {
    state.minPct = Number(e.target.value);
    renderList();
  });
  sort.addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderList();
  });
  bar.querySelector('#lows').addEventListener('change', (e) => {
    state.lowsOnly = e.target.checked;
    renderList();
  });
  return bar;
}

function applyFilters(list) {
  return list.filter((d) => {
    if (state.q) {
      const hay = (d.name + ' ' + d.brand + ' ' + d.category + ' ' + d.store).toLowerCase();
      if (!hay.includes(state.q)) return false;
    }
    if (state.category !== 'All' && d.category !== state.category) return false;
    if (state.store !== 'All' && d.store !== state.store) return false;
    if (discountPct(d) < state.minPct) return false;
    if (state.lowsOnly && verdictFor(d).rank !== 0) return false;
    return true;
  });
}

function statsLine(list) {
  const totalSaved = list.reduce((s, d) => s + savedAmount(d), 0);
  const lows = list.filter((d) => verdictFor(d).rank === 0).length;
  return (
    '<p class="stats">' +
    list.length +
    ' of ' +
    deals.length +
    ' deals · ' +
    lows +
    ' true lows · ' +
    money(totalSaved) +
    ' total savings on this page</p>'
  );
}

function renderList() {
  window.__shotReady = false;
  document.title = 'TrueCut — Black Friday Deal Finder';
  app.innerHTML = '';
  const head = document.createElement('div');
  head.className = 'intro';
  head.innerHTML =
    '<h1>Black Friday, checked.</h1>' +
    '<p>21 real deals, each read in a report that names its store and price on ' +
    CHECKED_DAY +
    '. Every card shows the sale price, the usual price, the discount, the store link and when it was checked — plus an honest verdict on whether it is really a deal.</p>';
  app.appendChild(head);
  app.appendChild(buildControls());
  const shown = applyFilters(deals).sort(SORTS[state.sort].fn);
  const line = document.createElement('div');
  line.innerHTML = statsLine(shown);
  app.appendChild(line.firstChild);
  const grid = document.createElement('div');
  grid.className = 'grid';
  if (shown.length === 0) {
    grid.innerHTML = '<p class="empty">No deals match those filters. Loosen the search or the discount.</p>';
  } else {
    grid.innerHTML = shown.map(dealCard).join('');
  }
  app.appendChild(grid);
  const method = document.createElement('section');
  method.className = 'method';
  method.innerHTML =
    '<h2>How a deal earns its badge</h2>' +
    '<p><strong>TRUE LOW</strong> — the lowest price the listing has had, or 50% off. ' +
    '<strong>STRONG PRICE</strong> — 25% off or more with real history behind it. ' +
    '<strong>SOLID DEAL</strong> — 15% off or more. <strong>MODEST CUT</strong> — under 15%: real, but only buy if you were buying anyway.</p>' +
    '<p>We never list a price no store or deals report showed. Each deal page names its source and the date of that report. Prices move during the sale — the store link is the final word.</p>';
  app.appendChild(method);
  window.__shotReady = true;
}

function render() {
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    window.__shotReady = false;
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = (found ? found.name : 'Not found') + ' | TrueCut';
    app.innerHTML = found ? dealPage(found) : notFoundPage();
    window.__shotReady = true;
    return;
  }
  renderList();
}

window.addEventListener('hashchange', render);
render();
