const { askAI, route } = require("./_lib");

module.exports = route("POST", async (req) => {
  const { image, question } = req.body || {};
  if (!image || !image.startsWith("data:image/")) throw new Error("A valid image is required");
  const m = image.match(/^data:(image\/[a-zA-Z+.-]+);base64,(.+)$/);
  if (!m) throw new Error("Image format not supported");
  const text =
    (question || "Look at this crop/field photo.") +
    "\nDescribe what you see, list the most likely problems (disease, pest, nutrient deficiency, water stress) " +
    "with confidence level, and suggest safe next steps. Remind me this is not a confirmed diagnosis.";
  const answer = await askAI([
    { role: "user", parts: [{ text }, { inlineData: { mimeType: m[1], data: m[2] } }] },
  ]);
  return { answer };
});
