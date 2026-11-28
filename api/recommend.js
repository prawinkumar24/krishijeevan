const { askAI, userText, route } = require("./_lib");

module.exports = route("POST", async (req) => {
  const { location, season, soil, water, area, notes, weather } = req.body || {};
  const w = weather
    ? `Current weather: ${weather.temp}°C, humidity ${weather.humidity}%, ${weather.description}, rain(1h) ${weather.rain1h}mm.`
    : "Weather: not available.";
  const prompt =
    `Recommend the 3 best crops to grow now.\n` +
    `Location: ${location || "not given"}\nSeason: ${season || "not given"}\n` +
    `Soil type: ${soil || "not given"}\nWater/irrigation: ${water || "not given"}\n` +
    `Land area: ${area || "not given"}\nExtra notes: ${notes || "none"}\n${w}\n\n` +
    `For each crop give: why it suits, sowing time, approx. duration, key care tips and one risk to watch.`;
  return { answer: await askAI(userText(prompt)) };
});
