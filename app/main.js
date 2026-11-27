// Wiring for the deal finder: filter controls, search, sorting, hash routing
// between the deal list and a single deal's detail page.

import { DEALS, CATEGORIES, STORES, VERDICTS, CHECKED_AT } from './data.js';
import { defaultFilters, applyFilters, sortDeals, summarize, SORTS } from './filters.js';
import { renderGrid, renderStats, renderDetail } from './render.js';

const grid = document.getElementById('grid');
const empty = document.getElementById('empty');
const stats = document.getElementById('stats');
const listView = document.getElementById('list-view');
const detailView = document.getElementById('detail-view');
const resultCount = document.getElementById('result-count');

const searchInput = document.getElementById('search');
const categorySelect = document.getElementById('category');
const storeSelect = document.getElementById('store');
const discountSelect = document.getElementById('discount');
const verdictSelect = document.getElementById('verdict');
const sortSelect = document.getElementById('sort');
const clearButton = document.getElementById('clear-filters');

const filters = defaultFilters();
let currentList = DEALS.slice();

function fillOptions(select, values, allLabel) {
  values.forEach((value) => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  });
  select.insertAdjacentHTML(
    'afterbegin',
    `<option value="All" selected>${allLabel}</option>`,
  );
}

function fillVerdictOptions() {
  Object.entries(VERDICTS).forEach(([key, v]) => {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = v.label;
    verdictSelect.appendChild(option);
  });
  verdictSelect.insertAdjacentHTML('afterbegin', '<option value="All" selected>Any verdict</option>');
}

function fillSortOptions() {
  Object.entries(SORTS).forEach(([key, label]) => {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = label;
    sortSelect.appendChild(option);
  });
  sortSelect.value = 'best';
}

function refresh() {
  const filtered = applyFilters(DEALS, filters);
  currentList = sortDeals(filtered, filters.sort);
  renderGrid(currentList, grid, empty);
  renderStats(summarize(currentList), stats);
  resultCount.textContent =
    currentList.length === DEALS.length
      ? `Showing all ${DEALS.length} deals`
      : `Showing ${currentList.length} of ${DEALS.length} deals`;
}

function readControls() {
  filters.query = searchInput.value;
  filters.category = categorySelect.value;
  filters.store = storeSelect.value;
  filters.minDiscount = Number(discountSelect.value);
  filters.verdict = verdictSelect.value;
  filters.sort = sortSelect.value;
  refresh();
}

function clearFilters() {
  Object.assign(filters, defaultFilters());
  searchInput.value = '';
  categorySelect.value = 'All';
  storeSelect.value = 'All';
  discountSelect.value = '0';
  verdictSelect.value = 'All';
  sortSelect.value = 'best';
  refresh();
}

function route() {
  const hash = window.location.hash || '#/';
  const match = hash.match(/^#\/deal\/([a-z0-9-]+)$/);
  if (match) {
    const deal = DEALS.find((d) => d.id === match[1]);
    if (deal) {
      listView.hidden = true;
      detailView.hidden = false;
      renderDetail(deal, detailView);
      document.title = `${deal.product} — DealHound`;
      window.scrollTo(0, 0);
      return;
    }
  }
  detailView.hidden = true;
  detailView.innerHTML = '';
  listView.hidden = false;
  document.title = 'DealHound — Black Friday 2026, checked live';
}

searchInput.addEventListener('input', readControls);
categorySelect.addEventListener('change', readControls);
storeSelect.addEventListener('change', readControls);
discountSelect.addEventListener('change', readControls);
verdictSelect.addEventListener('change', readControls);
sortSelect.addEventListener('change', readControls);
clearButton.addEventListener('click', clearFilters);
window.addEventListener('hashchange', route);

fillOptions(categorySelect, CATEGORIES, 'All categories');
fillOptions(storeSelect, STORES, 'All stores');
fillVerdictOptions();
fillSortOptions();

// Shareable filtered links: ?q=airpods&category=TVs&store=Amazon&discount=30&verdict=newlow&sort=discount
function applyUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const set = (key, select, values) => {
    const value = params.get(key);
    if (value && values.includes(value)) select.value = value;
  };
  const q = params.get('q');
  if (q) searchInput.value = q;
  set('category', categorySelect, CATEGORIES);
  set('store', storeSelect, STORES);
  set('verdict', verdictSelect, Object.keys(VERDICTS));
  set('sort', sortSelect, Object.keys(SORTS));
  const discount = params.get('discount');
  if (discount && ['0', '20', '30', '40', '50'].includes(discount)) discountSelect.value = discount;
  readControls();
}

applyUrlParams();
document.getElementById('checked-at').textContent = `All prices checked ${CHECKED_AT}.`;
refresh();
route();
