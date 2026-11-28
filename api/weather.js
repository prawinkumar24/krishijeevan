const { route } = require("./_lib");

module.exports = route("GET", async (req) => {
  const key = process.env.WEATHER_API_KEY;
  if (!key) throw new Error("WEATHER_API_KEY is missing (set it in Vercel environment variables)");
  const { city, lat, lon } = req.query;
  const where = lat && lon
    ? `lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`
    : `q=${encodeURIComponent(city || "Lucknow")}`;
  const r = await fetch(`https://api.openweathermap.org/data/2.5/weather?${where}&units=metric&appid=${key}`);
  const d = await r.json();
  if (!r.ok) throw new Error(d.message || "Weather request failed");
  return {
    city: d.name,
    country: d.sys?.country,
    temp: d.main.temp,
    feelsLike: d.main.feels_like,
    humidity: d.main.humidity,
    pressure: d.main.pressure,
    wind: d.wind.speed,
    description: d.weather[0].description,
    icon: d.weather[0].icon,
    rain1h: d.rain?.["1h"] || 0,
  };
});
