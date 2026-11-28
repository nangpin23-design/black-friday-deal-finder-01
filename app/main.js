import { DEALS } from "./data.js";

const CAT_LABELS = {
  tv: "TVs",
  phone: "Phones",
  audio: "Audio",
  gaming: "Gaming",
  kitchen: "Kitchen",
  "smart-home": "Smart home",
  cleaning: "Cleaning",
  laptops: "Laptops",
  displays: "Displays",
  tablets: "Tablets",
};

const SIGNAL_LABELS = {
  "new-low": "New low",
  strong: "Strong deal",
  good: "Good deal",
  modest: "Modest cut",
  routine: "Routine sale",
};

const grid = document.getElementById("grid");
const empty = document.getElementById("empty");
const summary = document.getElementById("summary");
const metaLine = document.getElementById("meta-line");
const q = document.getElementById("q");
const catSel = document.getElementById("cat");
const storeSel = document.getElementById("store");
const discSel = document.getElementById("disc");
const sortSel = document.getElementById("sort");

function esc(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function money(n) {
  return "$" + n.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

function pctOf(d) {
  return Math.round((1 - d.sale / d.usual) * 100);
}

function saveOf(d) {
  return d.usual - d.sale;
}

function catLabel(c) {
  return CAT_LABELS[c] || c;
}

function fillSelect(sel, values, allLabel) {
  sel.innerHTML = "";
  const all = document.createElement("option");
  all.value = "";
  all.textContent = allLabel;
  sel.appendChild(all);
  for (const v of values) {
    const opt = document.createElement("option");
    opt.value = v.key;
    opt.textContent = v.label;
    sel.appendChild(opt);
  }
}

function currentFilters() {
  return {
    q: q.value.trim().toLowerCase(),
    cat: catSel.value,
    store: storeSel.value,
    disc: Number(discSel.value),
    sort: sortSel.value,
  };
}

function filteredDeals(f) {
  const list = DEALS.deals.filter((d) => {
    if (f.cat && d.cat !== f.cat) return false;
    if (f.store && d.store !== f.store) return false;
    if (pctOf(d) < f.disc) return false;
    if (f.q && !d.product.toLowerCase().includes(f.q) && !d.store.toLowerCase().includes(f.q)) return false;
    return true;
  });
  if (f.sort === "pct") list.sort((a, b) => pctOf(b) - pctOf(a));
  else if (f.sort === "save") list.sort((a, b) => saveOf(b) - saveOf(a));
  else if (f.sort === "price") list.sort((a, b) => a.sale - b.sale);
  else if (f.sort === "name") list.sort((a, b) => a.product.localeCompare(b.product));
  return list;
}

function render() {
  const f = currentFilters();
  const list = filteredDeals(f);
  grid.innerHTML = list
    .map(
      (d) => `
    <article class="card">
      <div class="card-top">
        <span class="store">${esc(d.store)}</span>
        <span class="badge ${esc(d.signal)}">${esc(SIGNAL_LABELS[d.signal] || d.signal)}</span>
      </div>
      <h2>${esc(d.product)}</h2>
      <div class="price-row">
        <span class="price">${money(d.sale)}</span>
        <span class="was">${money(d.usual)}</span>
        <span class="pct">${pctOf(d)}% off</span>
      </div>
      <p class="save">You save ${money(saveOf(d))}.</p>
      <p class="note">${esc(d.note)}</p>
      <div class="card-foot">
        <span class="checked">Checked ${esc(DEALS.checked)} · via ${esc(d.source)}</span>
        <a class="view" href="${esc(d.url)}" target="_blank" rel="noopener">View deal</a>
      </div>
    </article>`,
    )
    .join("");
  empty.hidden = list.length > 0;
  const stores = new Set(DEALS.deals.map((d) => d.store)).size;
  const totalSave = list.reduce((s, d) => s + saveOf(d), 0);
  const best = list.length ? Math.max(...list.map(pctOf)) : 0;
  summary.innerHTML =
    `Showing <strong>${list.length}</strong> of <strong>${DEALS.deals.length}</strong> deals · ` +
    `<strong>${stores}</strong> stores · total saving on this page <strong>${money(totalSave)}</strong> · ` +
    `best discount <strong>${best}%</strong>`;
}

function init() {
  const cats = [...new Set(DEALS.deals.map((d) => d.cat))].sort();
  fillSelect(
    catSel,
    cats.map((c) => ({ key: c, label: catLabel(c) })),
    "All categories",
  );
  const stores = [...new Set(DEALS.deals.map((d) => d.store))].sort();
  fillSelect(
    storeSel,
    stores.map((s) => ({ key: s, label: s })),
    "All stores",
  );
  metaLine.textContent =
    `${DEALS.deals.length} verified deals · ${stores.length} stores · ` +
    `Prices checked ${DEALS.checked} · ${DEALS.event}`;
  q.addEventListener("input", render);
  catSel.addEventListener("change", render);
  storeSel.addEventListener("change", render);
  discSel.addEventListener("change", render);
  sortSel.addEventListener("change", render);
  render();
}

init();
