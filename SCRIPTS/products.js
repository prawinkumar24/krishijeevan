// Used by both products.html (products, fertilizers, tools) and labour.html (labour).
// The page sets data-kind="products" or data-kind="labour" on #itemGrid.
const iGrid = document.getElementById("itemGrid");
const iSearch = document.getElementById("search");
const iFilter = document.getElementById("typeFilter");
const kind = iGrid.dataset.kind;
let items = [];

function renderItems() {
  const q = iSearch.value.toLowerCase();
  const t = iFilter.value;
  const list = items.filter(
    (i) => (!t || i.type === t) && (i.name + i.description + (i.location || "")).toLowerCase().includes(q)
  );
  if (!list.length) {
    iGrid.innerHTML = '<div class="empty">Nothing found.</div>';
    return;
  }
  iGrid.innerHTML = list
    .map(
      (i) => `
    <div class="card">
      <div class="icon">${escapeHTML(i.icon || "📦")}</div>
      <h3>${escapeHTML(i.name)}</h3>
      <span class="tag">${escapeHTML(i.type)}</span>
      <p>${escapeHTML(i.description)}</p>
      ${i.price ? `<p class="price">${escapeHTML(i.price)}</p>` : ""}
      ${i.location ? `<p>📍 ${escapeHTML(i.location)}</p>` : ""}
    </div>`
    )
    .join("");
}

fetch(ROOT + "DATA/" + (kind === "labour" ? "labour.json" : "products.json"))
  .then((r) => r.json())
  .then((data) => {
    items = data;
    [...new Set(data.map((i) => i.type))].forEach((t) =>
      iFilter.insertAdjacentHTML("beforeend", `<option>${escapeHTML(t)}</option>`)
    );
    renderItems();
  })
  .catch(() => (iGrid.innerHTML = '<div class="empty">Could not load data.</div>'));

iSearch.addEventListener("input", renderItems);
iFilter.addEventListener("change", renderItems);
