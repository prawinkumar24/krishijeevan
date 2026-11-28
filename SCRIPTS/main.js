// Shared helpers: navbar, footer, text rendering, loading/error states.
const ROOT = document.body.dataset.root || "";

const NAV_ITEMS = [
  ["Home", "index.html"],
  ["Crop Recommendation", "HTML/crop-recommendation.html"],
  ["Crop Analyzer", "HTML/crop-analyzer.html"],
  ["Weather", "HTML/weather.html"],
  ["Disease Library", "HTML/disease-library.html"],
  ["Schemes", "HTML/schemes.html"],
  ["Products & Tools", "HTML/products.html"],
  ["Labour", "HTML/labour.html"],
  ["AI Assistant", "HTML/ai-assistant.html"],
];

function buildNavbar() {
  const nav = document.getElementById("navbar");
  if (!nav) return;
  const current = location.pathname.split("/").pop() || "index.html";
  const links = NAV_ITEMS.map(([label, href]) => {
    const active = href.split("/").pop() === current ? "active" : "";
    return `<li><a class="${active}" href="${ROOT + href}">${label}</a></li>`;
  }).join("");
  nav.innerHTML = `
    <nav class="navbar"><div class="nav-inner">
      <a class="brand" href="${ROOT}index.html">🌾 KrishiJeevan</a>
      <button class="nav-toggle" id="navToggle" aria-label="Menu">☰</button>
      <ul class="nav-links" id="navLinks">${links}</ul>
    </div></nav>`;
  document.getElementById("navToggle").addEventListener("click", () => {
    document.getElementById("navLinks").classList.toggle("open");
  });
}

function buildFooter() {
  const f = document.getElementById("footer");
  if (f) {
    f.innerHTML = `<div class="footer">KrishiJeevan – AI Powered Crop Recommendation System · AI output is guidance only; consult your local KVK / agriculture officer.</div>`;
  }
}

// Escape HTML, then apply minimal formatting (bold, bullets, line breaks)
function escapeHTML(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function renderText(text) {
  return escapeHTML(text)
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/^#{1,4}\s*(.+)$/gm, "<b>$1</b>")
    .replace(/^\s*[-*]\s+/gm, "• ")
    .replace(/\n/g, "<br>");
}

function showLoading(el, msg = "Thinking…") {
  el.className = "result loading";
  el.textContent = msg;
}
function showError(el, msg) {
  el.className = "result error";
  el.textContent = "⚠ " + msg;
}
function showResult(el, text) {
  el.className = "result";
  el.innerHTML = renderText(text);
}

buildNavbar();
buildFooter();
