const viewer = document.getElementById("car-viewer");
const brandBadgeEl = document.getElementById("brand-badge");
const subtitleEl = document.getElementById("current-model-subtitle");
const progressBar = document.getElementById("viewer-progress");
const progressFill = document.getElementById("progress-fill");
const demoNotice = document.getElementById("demo-notice");
const demoNoticeText = document.getElementById("demo-notice-text");
const noticeCloseBtn = document.getElementById("notice-close-btn");
const infoToggleBtn = document.getElementById("info-toggle-btn");
const infoCloseBtn = document.getElementById("info-close-btn");
const infoPanel = document.getElementById("info-panel");
const infoEra = document.getElementById("info-era");
const infoTitle = document.getElementById("info-title");
const infoYears = document.getElementById("info-years");
const infoTags = document.getElementById("info-tags");
const infoHighlight = document.getElementById("info-highlight");
const infoVariant = document.getElementById("info-variant");
const infoEngine = document.getElementById("info-engine");
const infoPower = document.getElementById("info-power");
const infoFilename = document.getElementById("info-filename");
const rotateToggleBtn = document.getElementById("rotate-toggle-btn");
const localFileInput = document.getElementById("local-file-input");
const seriesStrip = document.getElementById("series-strip");
const generationStrip = document.getElementById("generation-strip");
const presetButtons = Array.from(document.querySelectorAll("[data-orbit]"));

let seriesList = [];
let activeSeries = null;
let activeModel = null;
let usingDemoFallback = false;
let noticeDismissed = false;
let activeObjectUrl = null;

function revokeActiveObjectUrl() {
  if (activeObjectUrl) {
    URL.revokeObjectURL(activeObjectUrl);
    activeObjectUrl = null;
  }
}

function updateInfoPanel(model) {
  infoEra.textContent = model.era || "";
  infoEra.hidden = !model.era;
  infoTitle.textContent = model.name;
  infoYears.textContent = model.years;
  infoHighlight.textContent = model.highlight;
  infoVariant.textContent = model.variant;
  infoEngine.textContent = model.engine;
  infoPower.textContent = model.power;
  infoFilename.textContent = model.modelUrl;

  const tagFragment = document.createDocumentFragment();
  for (const tag of model.tags || []) {
    const span = document.createElement("span");
    span.className = "info-tag";
    span.textContent = tag;
    tagFragment.append(span);
  }
  infoTags.replaceChildren(tagFragment);
}

function showDemoNotice(model) {
  if (noticeDismissed) return;
  if (model.isPlaceholderModel) {
    demoNoticeText.textContent = `${model.shortLabel} 专属模型暂缺，当前以相近世代 911 展示；将实车放入 ${model.modelUrl} 即可自动替换。`;
  } else {
    demoNoticeText.textContent = `未找到 ${model.modelUrl}，当前显示示例车模。将你的 .glb 放入对应目录即可展示实车。`;
  }
  demoNotice.hidden = false;
}

function hideDemoNotice() {
  demoNotice.hidden = true;
}

function setInfoPanelOpen(open) {
  infoPanel.hidden = !open;
  infoToggleBtn.classList.toggle("is-active", open);
  infoToggleBtn.setAttribute("aria-expanded", String(open));
}

function renderSeriesStrip() {
  const fragment = document.createDocumentFragment();
  for (const series of seriesList) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "series-tab";
    btn.dataset.seriesId = series.id;
    btn.setAttribute("aria-pressed", "false");
    btn.textContent = series.label;
    btn.addEventListener("click", () => selectSeries(series.id));
    fragment.append(btn);
  }
  seriesStrip.replaceChildren(fragment);
}

function syncSeriesButtons(seriesId) {
  const tabs = seriesStrip.querySelectorAll(".series-tab");
  for (const tab of tabs) {
    const selected = tab.dataset.seriesId === seriesId;
    tab.classList.toggle("is-selected", selected);
    tab.setAttribute("aria-pressed", String(selected));
    if (selected) {
      tab.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }
}

function renderGenerationStrip(models) {
  const fragment = document.createDocumentFragment();
  for (const model of models) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "gen-card";
    btn.dataset.modelId = model.id;
    btn.setAttribute("aria-pressed", "false");

    const codeSpan = document.createElement("span");
    codeSpan.className = "gen-code";
    codeSpan.textContent = model.shortLabel;

    const yearsSpan = document.createElement("span");
    yearsSpan.className = "gen-years";
    yearsSpan.textContent = model.years;

    btn.append(codeSpan, yearsSpan);
    btn.addEventListener("click", () => selectModel(model.id));
    fragment.append(btn);
  }
  generationStrip.replaceChildren(fragment);
}

function syncGenerationButtons(modelId) {
  const cards = generationStrip.querySelectorAll(".gen-card");
  for (const card of cards) {
    const selected = card.dataset.modelId === modelId;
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

function selectSeries(seriesId) {
  const series = seriesList.find((item) => item.id === seriesId);
  if (!series) return;

  activeSeries = series;
  brandBadgeEl.textContent = series.badge;
  syncSeriesButtons(series.id);
  renderGenerationStrip(series.models);

  if (series.models.length > 0) {
    selectModel(series.models[series.models.length - 1].id);
  }
}

function selectModel(modelId) {
  if (!activeSeries) return;
  const model = activeSeries.models.find((item) => item.id === modelId);
  if (!model) return;

  revokeActiveObjectUrl();
  activeModel = model;
  usingDemoFallback = false;
  hideDemoNotice();

  subtitleEl.textContent = `${activeSeries.label} · ${model.years} · ${model.variant}`;
  viewer.setAttribute("alt", `${model.name} (${model.years}) 三维模型`);
  updateInfoPanel(model);
  syncGenerationButtons(model.id);

  progressBar.classList.remove("is-hidden");
  progressFill.style.inlineSize = "12%";
  viewer.src = model.modelUrl;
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
  if (usingDemoFallback && activeModel) {
    showDemoNotice(activeModel);
  }
});

viewer.addEventListener("error", () => {
  if (!activeModel || usingDemoFallback) {
    progressBar.classList.add("is-hidden");
    return;
  }
  usingDemoFallback = true;
  viewer.src = activeModel.demoUrl;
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
  setInfoPanelOpen(infoPanel.hidden);
});

infoCloseBtn.addEventListener("click", () => {
  setInfoPanelOpen(false);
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
    seriesList = await response.json();
    renderSeriesStrip();
    if (seriesList.length > 0) {
      selectSeries(seriesList[0].id);
    }
  } catch (error) {
    subtitleEl.textContent = "车型清单加载失败，请检查 data/models.json";
    console.error("Failed to load models.json:", error);
  }
}

init();
