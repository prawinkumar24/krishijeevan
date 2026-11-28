const sGrid = document.getElementById("schemeGrid");
const sSearch = document.getElementById("search");
const catFilter = document.getElementById("catFilter");
let schemes = [];

function renderSchemes() {
  const q = sSearch.value.toLowerCase();
  const cat = catFilter.value;
  const list = schemes.filter(
    (s) => (!cat || s.category === cat) && (s.name + s.benefit + s.eligibility).toLowerCase().includes(q)
  );
  if (!list.length) {
    sGrid.innerHTML = '<div class="empty">No schemes found.</div>';
    return;
  }
  sGrid.innerHTML = list
    .map(
      (s) => `
    <div class="card">
      <h3>${escapeHTML(s.name)}</h3>
      <span class="tag">${escapeHTML(s.category)}</span>
      <p><b>Benefit:</b> ${escapeHTML(s.benefit)}</p>
      <p><b>Who can apply:</b> ${escapeHTML(s.eligibility)}</p>
      <p style="margin-top:.5rem"><a href="${escapeHTML(s.link)}" target="_blank" rel="noopener">Official website ↗</a></p>
    </div>`
    )
    .join("");
}

fetch(ROOT + "DATA/schemes.json")
  .then((r) => r.json())
  .then((data) => {
    schemes = data;
    [...new Set(data.map((s) => s.category))].forEach((c) =>
      catFilter.insertAdjacentHTML("beforeend", `<option>${escapeHTML(c)}</option>`)
    );
    renderSchemes();
  })
  .catch(() => (sGrid.innerHTML = '<div class="empty">Could not load schemes.</div>'));

sSearch.addEventListener("input", renderSchemes);
catFilter.addEventListener("change", renderSchemes);
