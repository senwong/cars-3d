const viewer = document.getElementById("car-viewer");
const subtitleEl = document.getElementById("current-model-subtitle");
const progressBar = document.getElementById("viewer-progress");
const progressFill = document.getElementById("progress-fill");
const demoNotice = document.getElementById("demo-notice");
const demoNoticeText = document.getElementById("demo-notice-text");
const noticeCloseBtn = document.getElementById("notice-close-btn");
const infoToggleBtn = document.getElementById("info-toggle-btn");
const infoPanel = document.getElementById("info-panel");
const infoTitle = document.getElementById("info-title");
const infoYears = document.getElementById("info-years");
const infoHighlight = document.getElementById("info-highlight");
const infoVariant = document.getElementById("info-variant");
const infoEngine = document.getElementById("info-engine");
const infoPower = document.getElementById("info-power");
const infoFilename = document.getElementById("info-filename");
const rotateToggleBtn = document.getElementById("rotate-toggle-btn");
const localFileInput = document.getElementById("local-file-input");
const generationStrip = document.getElementById("generation-strip");
const presetButtons = Array.from(document.querySelectorAll("[data-orbit]"));

let generations = [];
let activeGeneration = null;
let usingDemoFallback = false;
let noticeDismissed = false;
let activeObjectUrl = null;

function revokeActiveObjectUrl() {
  if (activeObjectUrl) {
    URL.revokeObjectURL(activeObjectUrl);
    activeObjectUrl = null;
  }
}

function updateInfoPanel(gen) {
  infoTitle.textContent = `${gen.name} (${gen.code})`;
  infoYears.textContent = gen.years;
  infoHighlight.textContent = gen.highlight;
  infoVariant.textContent = gen.variant;
  infoEngine.textContent = gen.engine;
  infoPower.textContent = gen.power;
  infoFilename.textContent = gen.modelUrl;
}

function showDemoNotice(gen) {
  if (noticeDismissed) return;
  demoNoticeText.textContent = `未找到 ${gen.modelUrl}，当前显示示例车模。将你的 .glb 放入 models/ 目录即可展示实车。`;
  demoNotice.hidden = false;
}

function hideDemoNotice() {
  demoNotice.hidden = true;
}

function renderGenerationStrip() {
  const fragment = document.createDocumentFragment();
  for (const gen of generations) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "gen-card";
    btn.dataset.code = gen.code;
    btn.setAttribute("aria-pressed", "false");

    const codeSpan = document.createElement("span");
    codeSpan.className = "gen-code";
    codeSpan.textContent = gen.shortLabel;

    const yearsSpan = document.createElement("span");
    yearsSpan.className = "gen-years";
    yearsSpan.textContent = gen.years;

    btn.append(codeSpan, yearsSpan);
    btn.addEventListener("click", () => selectGeneration(gen.code));
    fragment.append(btn);
  }
  generationStrip.replaceChildren(fragment);
}

function syncGenerationButtons(code) {
  const cards = generationStrip.querySelectorAll(".gen-card");
  for (const card of cards) {
    const selected = card.dataset.code === code;
    card.classList.toggle("is-selected", selected);
    card.setAttribute("aria-pressed", String(selected));
    if (selected) {
      card.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }
}

function selectGeneration(code) {
  const gen = generations.find((item) => item.code === code);
  if (!gen) return;

  revokeActiveObjectUrl();
  activeGeneration = gen;
  usingDemoFallback = false;
  hideDemoNotice();

  subtitleEl.textContent = `${gen.years} · ${gen.variant}`;
  viewer.setAttribute("alt", `${gen.name} (${gen.years}) 三维模型`);
  updateInfoPanel(gen);
  syncGenerationButtons(gen.code);

  progressBar.classList.remove("is-hidden");
  progressFill.style.inlineSize = "12%";
  viewer.src = gen.modelUrl;
}

viewer.addEventListener("progress", (event) => {
  const progress = Math.round((event.detail.totalProgress ?? 0) * 100);
  progressFill.style.inlineSize = `${Math.max(8, progress)}%`;
  if (progress >= 100) {
    progressBar.classList.add("is-hidden");
  } else {
    progressBar.classList.remove("is-hidden");
  }
});

viewer.addEventListener("load", () => {
  progressBar.classList.add("is-hidden");
  if (usingDemoFallback && activeGeneration) {
    showDemoNotice(activeGeneration);
  }
});

viewer.addEventListener("error", () => {
  if (!activeGeneration || usingDemoFallback) {
    progressBar.classList.add("is-hidden");
    return;
  }
  usingDemoFallback = true;
  viewer.src = activeGeneration.demoUrl;
});

for (const btn of presetButtons) {
  btn.addEventListener("click", () => {
    const orbit = btn.dataset.orbit;
    if (!orbit) return;
    viewer.cameraOrbit = orbit;
    for (const item of presetButtons) {
      item.classList.toggle("is-active", item === btn);
    }
  });
}

rotateToggleBtn.addEventListener("click", () => {
  const isRotating = viewer.hasAttribute("auto-rotate");
  if (isRotating) {
    viewer.removeAttribute("auto-rotate");
  } else {
    viewer.setAttribute("auto-rotate", "");
  }
  const nextState = !isRotating;
  rotateToggleBtn.classList.toggle("is-active", nextState);
  rotateToggleBtn.setAttribute("aria-pressed", String(nextState));
});

infoToggleBtn.addEventListener("click", () => {
  const willOpen = infoPanel.hidden;
  infoPanel.hidden = !willOpen;
  infoToggleBtn.setAttribute("aria-expanded", String(willOpen));
});

noticeCloseBtn.addEventListener("click", () => {
  noticeDismissed = true;
  hideDemoNotice();
});

localFileInput.addEventListener("change", (event) => {
  const file = event.target.files?.[0];
  if (!file) return;

  revokeActiveObjectUrl();
  usingDemoFallback = false;
  hideDemoNotice();

  activeObjectUrl = URL.createObjectURL(file);
  subtitleEl.textContent = `本地预览 · ${file.name}`;
  viewer.setAttribute("alt", `${file.name} 本地三维模型`);
  progressBar.classList.remove("is-hidden");
  viewer.src = activeObjectUrl;
  localFileInput.value = "";
});

async function init() {
  try {
    const response = await fetch("./data/models.json");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    generations = await response.json();
    renderGenerationStrip();
    if (generations.length > 0) {
      selectGeneration(generations[generations.length - 1].code);
    }
  } catch (error) {
    subtitleEl.textContent = "车型清单加载失败，请检查 data/models.json";
    console.error("Failed to load models.json:", error);
  }
}

init();
