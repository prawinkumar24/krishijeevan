// Weather page + reusable renderer (also used by the home page widget).
function renderWeather(el, w) {
  el.className = "card";
  el.innerHTML = `
    <div class="weather-box">
      <img alt="${escapeHTML(w.description)}" src="https://openweathermap.org/img/wn/${w.icon}@2x.png">
      <div>
        <div class="weather-temp">${Math.round(w.temp)}°C</div>
        <div>${escapeHTML(w.city)}${w.country ? ", " + escapeHTML(w.country) : ""} · ${escapeHTML(w.description)}</div>
      </div>
    </div>
    <div class="weather-stats">
      <div class="stat">Feels like<b>${Math.round(w.feelsLike)}°C</b></div>
      <div class="stat">Humidity<b>${w.humidity}%</b></div>
      <div class="stat">Wind<b>${w.wind} m/s</b></div>
      <div class="stat">Pressure<b>${w.pressure} hPa</b></div>
      <div class="stat">Rain (1h)<b>${w.rain1h} mm</b></div>
    </div>
    <p class="disclaimer">${farmTip(w)}</p>`;
}

function farmTip(w) {
  if (w.rain1h > 2) return "💧 Rain now: avoid spraying and fertilizer application today.";
  if (w.temp >= 38) return "🔥 Very hot: irrigate in the early morning or evening.";
  if (w.humidity >= 85) return "🍄 High humidity: watch for fungal diseases.";
  if (w.wind >= 8) return "💨 Strong wind: postpone pesticide spraying.";
  return "✅ Conditions look normal for routine field work.";
}

const weatherOut = document.getElementById("weatherOut");
if (weatherOut && document.getElementById("cityForm")) {
  const status = document.getElementById("weatherStatus");

  async function load(promise) {
    status.className = "result loading";
    status.textContent = "Loading weather…";
    weatherOut.innerHTML = "";
    try {
      const w = await promise;
      status.className = "hidden";
      renderWeather(weatherOut, w);
      localStorage.setItem("kj_city", w.city);
    } catch (e) {
      showError(status, e.message);
    }
  }

  document.getElementById("cityForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const city = document.getElementById("city").value.trim();
    if (city) load(API.weatherByCity(city));
  });

  document.getElementById("locBtn").addEventListener("click", () => {
    if (!navigator.geolocation) return showError(status, "Geolocation not supported");
    navigator.geolocation.getCurrentPosition(
      (p) => load(API.weatherByCoords(p.coords.latitude, p.coords.longitude)),
      () => showError(status, "Location permission denied")
    );
  });

  const saved = localStorage.getItem("kj_city") || "Lucknow";
  document.getElementById("city").value = saved;
  load(API.weatherByCity(saved));
}
