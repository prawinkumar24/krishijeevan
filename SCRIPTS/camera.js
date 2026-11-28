// Crop Analyzer: webcam capture + gallery upload -> backend -> AI guidance.
const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const preview = document.getElementById("preview");
const camOut = document.getElementById("analyzeOut");
const startBtn = document.getElementById("startCam");
const snapBtn = document.getElementById("snapBtn");
const stopBtn = document.getElementById("stopCam");
const fileInput = document.getElementById("fileInput");
const analyzeBtn = document.getElementById("analyzeBtn");

let stream = null;
let imageData = null; // data URL of the chosen image
const MAX_SIDE = 1024; // downscale to keep the upload small

function setImage(dataUrl) {
  imageData = dataUrl;
  preview.src = dataUrl;
  preview.classList.remove("hidden");
  analyzeBtn.disabled = false;
}

// Resize any image source (video frame or <img>) to MAX_SIDE and return JPEG data URL
function toDataURL(source, w, h) {
  const scale = Math.min(1, MAX_SIDE / Math.max(w, h));
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  canvas.getContext("2d").drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.85);
}

startBtn.addEventListener("click", async () => {
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment" },
      audio: false,
    });
    video.srcObject = stream;
    video.classList.remove("hidden");
    snapBtn.disabled = false;
    stopBtn.disabled = false;
  } catch (e) {
    showError(camOut, "Camera not available or permission denied. Use the gallery upload instead.");
  }
});

function stopCamera() {
  if (stream) stream.getTracks().forEach((t) => t.stop());
  stream = null;
  video.srcObject = null;
  video.classList.add("hidden");
  snapBtn.disabled = true;
  stopBtn.disabled = true;
}
stopBtn.addEventListener("click", stopCamera);

snapBtn.addEventListener("click", () => {
  if (!video.videoWidth) return;
  setImage(toDataURL(video, video.videoWidth, video.videoHeight));
  stopCamera();
});

fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) return showError(camOut, "Please choose an image file.");
  const img = new Image();
  img.onload = () => {
    setImage(toDataURL(img, img.naturalWidth, img.naturalHeight));
    URL.revokeObjectURL(img.src);
  };
  img.onerror = () => showError(camOut, "Could not read that image.");
  img.src = URL.createObjectURL(file);
});

analyzeBtn.addEventListener("click", async () => {
  if (!imageData) return showError(camOut, "Capture or upload an image first.");
  analyzeBtn.disabled = true;
  showLoading(camOut, "Analyzing image…");
  try {
    const q = document.getElementById("question").value.trim();
    const { answer } = await API.analyze(imageData, q);
    showResult(camOut, answer);
    camOut.insertAdjacentHTML(
      "beforeend",
      '<p class="disclaimer">AI-assisted guidance, not a confirmed diagnosis. Consult your local KVK or agriculture officer.</p>'
    );
  } catch (err) {
    showError(camOut, err.message);
  } finally {
    analyzeBtn.disabled = false;
  }
});

window.addEventListener("beforeunload", stopCamera);
