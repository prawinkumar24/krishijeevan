const chatBox = document.getElementById("chatBox");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatHistory = [];

function addMsg(role, text) {
  const div = document.createElement("div");
  div.className = "msg " + (role === "user" ? "user" : "bot");
  div.innerHTML = renderText(text);
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
  return div;
}

addMsg("bot", "Namaste! 🌾 Ask me anything about crops, pests, irrigation, fertilizer or weather-based farming.");

async function send(text) {
  addMsg("user", text);
  chatHistory.push({ role: "user", content: text });
  const thinking = addMsg("bot", "…");
  const btn = chatForm.querySelector("button");
  btn.disabled = true;
  try {
    const { answer } = await API.chat(chatHistory);
    chatHistory.push({ role: "assistant", content: answer });
    thinking.innerHTML = renderText(answer);
  } catch (e) {
    thinking.className = "msg bot";
    thinking.textContent = "⚠ " + e.message;
    chatHistory.pop(); // drop the failed question so chatHistory stays consistent
  } finally {
    btn.disabled = false;
    chatBox.scrollTop = chatBox.scrollHeight;
  }
}

chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;
  chatInput.value = "";
  send(text);
});

document.querySelectorAll("[data-q]").forEach((b) =>
  b.addEventListener("click", () => send(b.dataset.q))
);
