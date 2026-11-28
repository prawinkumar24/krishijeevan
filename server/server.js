// KrishiJeevan backend: serves the frontend and proxies Gemini + Weather API calls.
// Requires Node 18+ (uses built-in fetch).
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const AI_KEY = process.env.GEMINI_API_KEY;
const WEATHER_KEY = process.env.WEATHER_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-flash-latest";

app.use(cors());
app.use(express.json({ limit: "10mb" })); // images arrive as base64
// Serve the frontend (index.html, HTML/, STYLES/, SCRIPTS/, DATA/, IMAGES/)
app.use(express.static(path.join(__dirname, "..")));

const SYSTEM_PROMPT =
  "You are KrishiJeevan, a practical farming assistant for Indian farmers. " +
  "Give clear, simple, actionable advice (short paragraphs or bullet points). " +
  "Consider season, weather and region. Never claim a certain diagnosis from a photo; " +
  "give likely possibilities and advise contacting the local Krishi Vigyan Kendra (KVK) or " +
  "agriculture officer before applying any chemical. Reply in the language the user writes in.";

// contents = [{ role: "user" | "model", parts: [{ text } | { inlineData }] }]
async function askAI(contents) {
  if (!AI_KEY) throw new Error("GEMINI_API_KEY is missing in server/.env");
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": AI_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents,
      generationConfig: { temperature: 0.5, maxOutputTokens: 1500 },
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || "Gemini request failed");
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("");
  if (!text) throw new Error("The AI returned no answer. Try rephrasing or a different image.");
  return text;
}

const userText = (text) => [{ role: "user", parts: [{ text }] }];

function handle(fn) {
  return async (req, res) => {
    try {
      res.json(await fn(req));
    } catch (err) {
      console.error(err.message);
      res.status(500).json({ error: err.message });
    }
  };
}

// ---- Weather ----
app.get(
  "/api/weather",
  handle(async (req) => {
    if (!WEATHER_KEY) throw new Error("WEATHER_API_KEY is missing in server/.env");
    const { city, lat, lon } = req.query;
    const where = lat && lon
      ? `lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`
      : `q=${encodeURIComponent(city || "Lucknow")}`;
    const url = `https://api.openweathermap.org/data/2.5/weather?${where}&units=metric&appid=${WEATHER_KEY}`;
    const r = await fetch(url);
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
  })
);

// ---- Crop recommendation ----
app.post(
  "/api/recommend",
  handle(async (req) => {
    const { location, season, soil, water, area, notes, weather } = req.body;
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
  })
);

// ---- Image analysis (vision) ----
app.post(
  "/api/analyze",
  handle(async (req) => {
    const { image, question } = req.body;
    if (!image || !image.startsWith("data:image/")) throw new Error("A valid image is required");
    const text =
      (question || "Look at this crop/field photo.") +
      "\nDescribe what you see, list the most likely problems (disease, pest, nutrient deficiency, water stress) " +
      "with confidence level, and suggest safe next steps. Remind me this is not a confirmed diagnosis.";
    const m = image.match(/^data:(image\/[a-zA-Z+.-]+);base64,(.+)$/);
    if (!m) throw new Error("Image format not supported");
    const answer = await askAI([
      {
        role: "user",
        parts: [{ text }, { inlineData: { mimeType: m[1], data: m[2] } }],
      },
    ]);
    return { answer };
  })
);

// ---- AI farming assistant (chat) ----
app.post(
  "/api/chat",
  handle(async (req) => {
    const { messages } = req.body;
    if (!Array.isArray(messages) || !messages.length) throw new Error("messages required");
    const trimmed = messages.slice(-10).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: String(m.content).slice(0, 2000) }],
    }));
    while (trimmed.length && trimmed[0].role !== "user") trimmed.shift(); // must start with user
    return { answer: await askAI(trimmed) };
  })
);

app.listen(PORT, () => {
  console.log(`KrishiJeevan running at http://localhost:${PORT}`);
  if (!AI_KEY) console.warn("Warning: GEMINI_API_KEY not set");
  if (!WEATHER_KEY) console.warn("Warning: WEATHER_API_KEY not set");
});
