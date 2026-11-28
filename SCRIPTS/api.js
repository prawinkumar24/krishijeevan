// All calls to the backend live here. The browser never sees any API key.
async function apiRequest(path, options = {}) {
  let res;
  try {
    res = await fetch(path, options);
  } catch (e) {
    throw new Error("Cannot reach the server. Is it running? (npm start in the server folder)");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed (" + res.status + ")");
  return data;
}

function postJSON(path, body) {
  return apiRequest(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

const API = {
  weatherByCity: (city) => apiRequest("/api/weather?city=" + encodeURIComponent(city)),
  weatherByCoords: (lat, lon) => apiRequest(`/api/weather?lat=${lat}&lon=${lon}`),
  recommend: (payload) => postJSON("/api/recommend", payload),
  analyze: (image, question) => postJSON("/api/analyze", { image, question }),
  chat: (messages) => postJSON("/api/chat", { messages }),
};
