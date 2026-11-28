// Shared helpers for the Vercel serverless functions (files starting with "_" are not routes).
const AI_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";

const SYSTEM_PROMPT =
  "You are KrishiJeevan, a practical farming assistant for Indian farmers. " +
  "Give clear, simple, actionable advice (short paragraphs or bullet points). " +
  "Consider season, weather and region. Never claim a certain diagnosis from a photo; " +
  "give likely possibilities and advise contacting the local Krishi Vigyan Kendra (KVK) or " +
  "agriculture officer before applying any chemical. Reply in the language the user writes in.";

const userText = (text) => [{ role: "user", parts: [{ text }] }];

async function askAI(contents) {
  if (!AI_KEY) throw new Error("GEMINI_API_KEY is missing (set it in Vercel > Settings > Environment Variables)");
  const models = [...new Set([MODEL, "gemini-3.8-flash", "gemini-3.1-flash-lite"])];
  let lastErr = new Error("Gemini request failed");
  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": AI_KEY },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents,
          generationConfig: { temperature: 0.5, maxOutputTokens: 1500 },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("");
        if (!text) throw new Error("The AI returned no answer. Try rephrasing or a different image.");
        return text;
      }
      lastErr = new Error(data.error?.message || "Gemini request failed");
      if (![404, 429, 500, 503].includes(res.status)) throw lastErr;
      if (res.status === 503 && attempt === 0) {
        await new Promise((r) => setTimeout(r, 1500));
        continue;
      }
      break;
    }
  }

  // Quota used up or models busy: return a clearly labelled sample so the demo still works
  if (/quota|limit|exhaust|demand|no longer available|not found/i.test(lastErr.message)) {
    const parts = contents[contents.length - 1]?.parts || [];
    const t = parts.map((p) => p.text || "").join(" ");
    const tag = "**[Sample answer: AI daily limit reached]**\n\n";
    if (parts.some((p) => p.inlineData))
      return tag + "**What to check in the photo:** leaf colour (yellowing or brown spots), pest holes, wilting, and soil moisture.\n- Yellow lower leaves can mean nitrogen deficiency or too much water.\n- Spots with rings or powdery growth can mean a fungal disease.\n- Holes or chewed edges can mean pests.\n\nThis is not a confirmed diagnosis. Show the plant to your local KVK or agriculture officer before applying any chemical.";
    if (t.includes("Recommend the 3 best crops"))
      return tag + "**1. Wheat:** well suited to Rabi on alluvial soil with tube-well irrigation. Sow in November, harvest in March-April (about 120-140 days). Irrigate at crown root initiation and watch for yellow rust.\n\n**2. Mustard:** needs less water, sow in October-November, harvest in 100-120 days. Watch for aphids.\n\n**3. Gram (chana):** low water need and improves soil nitrogen. Sow in October-November, harvest in 110-130 days. Watch for pod borer.";
    return tag + "Good question. In general, check soil moisture before irrigating, follow the sowing window for your region, and use fertilizer on soil-test advice. For a precise answer, contact your local KVK or agriculture officer.";
  }
  throw lastErr;
}

// Wrap a handler: method check + JSON response + error handling
function route(method, fn) {
  return async (req, res) => {
    try {
      if (req.method !== method) return res.status(405).json({ error: "Method not allowed" });
      res.status(200).json(await fn(req));
    } catch (err) {
      console.error(err.message);
      res.status(500).json({ error: err.message });
    }
  };
}

module.exports = { askAI, userText, route };
