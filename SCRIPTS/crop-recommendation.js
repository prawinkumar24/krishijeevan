const form = document.getElementById("recForm");
const out = document.getElementById("recOut");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = form.querySelector("button[type=submit]");
  const location = document.getElementById("location").value.trim();
  if (!location) return showError(out, "Please enter your location / city.");

  btn.disabled = true;
  showLoading(out, "Fetching weather and generating recommendation…");

  try {
    // Weather is optional: recommendation still works if it fails
    let weather = null;
    try { weather = await API.weatherByCity(location); } catch (_) {}

    const payload = {
      location,
      season: document.getElementById("season").value,
      soil: document.getElementById("soil").value,
      water: document.getElementById("water").value,
      area: document.getElementById("area").value,
      notes: document.getElementById("notes").value,
      weather,
    };
    const { answer } = await API.recommend(payload);
    const note = weather
      ? `<p class="disclaimer">Used live weather for ${escapeHTML(weather.city)}: ${Math.round(weather.temp)}°C, ${weather.humidity}% humidity.</p>`
      : `<p class="disclaimer">Live weather was unavailable, so general guidance was used.</p>`;
    showResult(out, answer);
    out.insertAdjacentHTML("beforeend", note);
  } catch (err) {
    showError(out, err.message);
  } finally {
    btn.disabled = false;
  }
});
