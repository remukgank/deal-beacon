// HTML for the list page and the deal page. Every value from the data is
// escaped before it reaches the page.

import { percentOff } from './filters.js';

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${n.toLocaleString('en-US')}`;
const when = (iso) =>
  new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';

const SIGNAL_LABEL = {
  'new-low': 'New low',
  strong: 'Strong price',
  routine: 'Routine sale',
};

export function signalChip(deal) {
  return `<span class="signal ${escape(deal.signal)}">${escape(SIGNAL_LABEL[deal.signal] || 'Sale')}</span>`;
}

export function card(deal) {
  return `<li class="card">
  <div class="meta"><span class="store">${escape(deal.store)}</span><span>${escape(deal.category)}</span></div>
  <h2><a href="#/deal/${encodeURIComponent(deal.id)}">${escape(deal.title)}</a></h2>
  <div class="price-row"><span class="price">${usd(deal.price)}</span><span class="was"><s>${usd(deal.was)}</s></span><span class="off">${percentOff(deal)}% off</span></div>
  ${signalChip(deal)}
  <p class="evidence">${escape(deal.evidence)}</p>
  <p class="checked">Checked ${when(deal.checked)} · ${escape(deal.source)}</p>
  <a class="go" href="${escape(deal.url)}" rel="noopener">View at ${escape(deal.store)}</a>
</li>`;
}

export function toolbar(categories, stores, state) {
  const options = (values, current) =>
    values.map((v) => `<option value="${escape(v)}"${v === current ? ' selected' : ''}>${escape(v)}</option>`).join('');
  return `<form class="toolbar" id="toolbar">
  <label class="grow">Search
    <input type="search" id="q" value="${escape(state.query)}" placeholder="TV, AirPods, LEGO…" autocomplete="off">
  </label>
  <label>Category
    <select id="category"><option value="all">All categories</option>${options(categories, state.category)}</select>
  </label>
  <label>Store
    <select id="store"><option value="all">All stores</option>${options(stores, state.store)}</select>
  </label>
  <label>Discount
    <select id="minOff">
      <option value="0"${state.minOff === 0 ? ' selected' : ''}>Any discount</option>
      <option value="25"${state.minOff === 25 ? ' selected' : ''}>25% off or more</option>
      <option value="40"${state.minOff === 40 ? ' selected' : ''}>40% off or more</option>
      <option value="50"${state.minOff === 50 ? ' selected' : ''}>50% off or more</option>
    </select>
  </label>
  <label>Sort
    <select id="sort">
      <option value="discount"${state.sort === 'discount' ? ' selected' : ''}>Biggest discount</option>
      <option value="new-low"${state.sort === 'new-low' ? ' selected' : ''}>Best deals first</option>
      <option value="price-low"${state.sort === 'price-low' ? ' selected' : ''}>Lowest price</option>
      <option value="price-high"${state.sort === 'price-high' ? ' selected' : ''}>Highest price</option>
    </select>
  </label>
</form>`;
}

export function listPage(deals, categories, stores, state, shownCount) {
  const cards = deals.map(card).join('');
  const body = deals.length === 0
    ? '<p class="empty">No deal matches those filters. Try widening the search or lowering the discount.</p>'
    : `<ul class="deals">${cards}</ul>`;
  return `<h1>Black Friday &amp; Cyber Monday deals</h1>
<p class="lede">Real prices, checked by hand at the store or in a deals source that names the store. Click any deal for its evidence and its store link.</p>
${toolbar(categories, stores, state)}
<p class="count">Showing ${shownCount} of ${state.total} deals · prices in US dollars</p>
${body}`;
}

export function dealPage(deal) {
  return `<div class="detail">
<p><a class="back" href="#/">&larr; All deals</a></p>
<h1>${escape(deal.title)}</h1>
<div class="meta"><span class="store">${escape(deal.store)}</span><span>${escape(deal.category)}</span></div>
<div class="price-row"><span class="price">${usd(deal.price)}</span><span class="was">usually <s>${usd(deal.was)}</s></span><span class="off">${percentOff(deal)}% off</span></div>
<p>${signalChip(deal)}</p>
<dl>
  <dt>Why it counts</dt><dd>${escape(deal.evidence)}</dd>
  <dt>Checked</dt><dd>${when(deal.checked)}</dd>
  <dt>Price read in</dt><dd>${escape(deal.source)} — <a href="${escape(deal.sourceUrl)}" rel="noopener">open the source</a></dd>
</dl>
<p><a class="go" href="${escape(deal.url)}" rel="noopener">View at ${escape(deal.store)}</a></p>
</div>`;
}

export function missingPage() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
