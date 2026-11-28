const { askAI, route } = require("./_lib");

module.exports = route("POST", async (req) => {
  const { messages } = req.body || {};
  if (!Array.isArray(messages) || !messages.length) throw new Error("messages required");
  const trimmed = messages.slice(-10).map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: String(m.content).slice(0, 2000) }],
  }));
  while (trimmed.length && trimmed[0].role !== "user") trimmed.shift(); // must start with user
  return { answer: await askAI(trimmed) };
});
