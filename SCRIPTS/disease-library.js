const grid = document.getElementById("diseaseGrid");
const search = document.getElementById("search");
const cropFilter = document.getElementById("cropFilter");
let diseases = [];

function render() {
  const q = search.value.toLowerCase();
  const crop = cropFilter.value;
  const list = diseases.filter(
    (d) =>
      (!crop || d.crop === crop) &&
      (d.name + d.crop + d.symptoms + d.type).toLowerCase().includes(q)
  );
  if (!list.length) {
    grid.innerHTML = '<div class="empty">No matching diseases found.</div>';
    return;
  }
  grid.innerHTML = list
    .map(
      (d) => `
    <div class="card">
      <h3>${escapeHTML(d.name)}</h3>
      <span class="tag">${escapeHTML(d.crop)}</span><span class="tag">${escapeHTML(d.type)}</span>
      <p><b>Symptoms:</b> ${escapeHTML(d.symptoms)}</p>
      <p><b>Prevention:</b> ${escapeHTML(d.prevention)}</p>
      <p><b>Management:</b> ${escapeHTML(d.management)}</p>
    </div>`
    )
    .join("");
}

fetch(ROOT + "DATA/diseases.json")
  .then((r) => r.json())
  .then((data) => {
    diseases = data;
    [...new Set(data.map((d) => d.crop))].sort().forEach((c) => {
      cropFilter.insertAdjacentHTML("beforeend", `<option>${escapeHTML(c)}</option>`);
    });
    render();
  })
  .catch(() => (grid.innerHTML = '<div class="empty">Could not load disease data.</div>'));

search.addEventListener("input", render);
cropFilter.addEventListener("change", render);
