// Deal Beacon: a static deal finder. The deals live in data.js, so the site
// needs no network to show them; each deal links out to its store.
//
//   #/             the list, with search, filters and sorting
//   #/deal/<id>    one deal, with its evidence and source
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from './data.js';
import { applyFilters, applySort, uniqueValues } from './filters.js';
import { dealPage, listPage, missingPage } from './views.js';

const app = document.getElementById('app');
const categories = uniqueValues(deals, 'category');
const stores = uniqueValues(deals, 'store');

const state = { query: '', category: 'all', store: 'all', minOff: 0, sort: 'discount', total: deals.length };

function renderList() {
  const shown = applySort(applyFilters(deals, state), state.sort);
  app.innerHTML = listPage(shown, categories, stores, state, shown.length);
  document.title = 'Deal Beacon — Black Friday & Cyber Monday deals';
  const q = app.querySelector('#q');
  const sync = () => {
    state.query = q.value;
    state.category = app.querySelector('#category').value;
    state.store = app.querySelector('#store').value;
    state.minOff = Number(app.querySelector('#minOff').value);
    state.sort = app.querySelector('#sort').value;
    renderList();
    app.querySelector('#q').focus();
    const input = app.querySelector('#q');
    input.setSelectionRange(input.value.length, input.value.length);
  };
  q.addEventListener('input', sync);
  for (const id of ['category', 'store', 'minOff', 'sort']) {
    app.querySelector(`#${id}`).addEventListener('change', sync);
  }
  app.querySelector('#toolbar').addEventListener('submit', (e) => e.preventDefault());
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | Deal Beacon`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
