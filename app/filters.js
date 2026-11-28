// Filtering and sorting for the deal list. Pure functions over the deal array,
// so the list page and the counts stay in sync.

export function percentOff(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function uniqueValues(deals, field) {
  return [...new Set(deals.map((d) => d[field]))].sort();
}

export function applyFilters(deals, state) {
  const q = state.query.trim().toLowerCase();
  return deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (state.category !== 'all' && d.category !== state.category) return false;
    if (state.store !== 'all' && d.store !== state.store) return false;
    if (state.minOff > 0 && percentOff(d) < state.minOff) return false;
    return true;
  });
}

export function applySort(deals, sort) {
  const sorted = [...deals];
  if (sort === 'discount') sorted.sort((a, b) => percentOff(b) - percentOff(a));
  else if (sort === 'price-low') sorted.sort((a, b) => a.price - b.price);
  else if (sort === 'price-high') sorted.sort((a, b) => b.price - a.price);
  else if (sort === 'new-low') sorted.sort((a, b) => signalRank(a) - signalRank(b) || percentOff(b) - percentOff(a));
  return sorted;
}

function signalRank(deal) {
  return deal.signal === 'new-low' ? 0 : deal.signal === 'strong' ? 1 : 2;
}
