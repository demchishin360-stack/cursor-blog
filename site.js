document.querySelectorAll("pre, .note, .card").forEach((block) => {
  if (!block.textContent.replace(/\u00a0/g, " ").trim()) {
    block.remove();
  }
});

document.querySelectorAll("[data-local-time]").forEach((element) => {
  const updatedAt = new Date(element.dateTime);

  if (Number.isNaN(updatedAt.getTime())) return;

  const locale = document.documentElement.lang || undefined;
  element.textContent = new Intl.DateTimeFormat(locale, {
    dateStyle: "long",
    timeStyle: "short",
  }).format(updatedAt);
  element.title = `Ваш часовой пояс: ${Intl.DateTimeFormat().resolvedOptions().timeZone}`;
});

const settingsKey = "cursor-blog-settings";
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const fontChoices = {
  nunito: '"Nunito", "Segoe UI", Arial, sans-serif',
  system: 'system-ui, "Segoe UI", Arial, sans-serif',
  arial: 'Arial, "Helvetica Neue", sans-serif',
  verdana: 'Verdana, Geneva, sans-serif',
  tahoma: 'Tahoma, Geneva, sans-serif',
  trebuchet: '"Trebuchet MS", sans-serif',
  georgia: 'Georgia, "Times New Roman", serif',
  times: '"Times New Roman", Times, serif',
  palatino: '"Palatino Linotype", "Book Antiqua", Palatino, serif',
  garamond: 'Garamond, "Times New Roman", serif',
  mono: '"Courier New", Courier, monospace',
};
const defaultSettings = {
  snow: true, snowSize: 36, snowInterval: 4, snowDuration: 8,
  font: "nunito", fontWeight: 600, textSize: 17, articleWidth: 740,
  theme: "winter", spacing: "normal", accent: "ice", background: "default",
  corners: "round", shadows: "normal", headingStyle: "normal", glow: false,
};
const accentChoices = {
  ice: ["#8bd8f2", "#d3efff", "rgba(105, 190, 225, 0.13)"],
  violet: ["#c4a3ff", "#e5d7ff", "rgba(151, 112, 220, 0.16)"],
  pink: ["#ff9fc4", "#ffd5e5", "rgba(222, 105, 157, 0.15)"],
  mint: ["#83e3bd", "#d1ffea", "rgba(87, 190, 145, 0.15)"],
  amber: ["#ffc078", "#ffe2b7", "rgba(219, 145, 61, 0.16)"],
  blue: ["#77adff", "#d5e5ff", "rgba(81, 137, 221, 0.16)"],
};
let savedSettings = {};
try {
  savedSettings = JSON.parse(localStorage.getItem(settingsKey) || "{}");
} catch {
  savedSettings = {};
}
if (!savedSettings || typeof savedSettings !== "object" || Array.isArray(savedSettings)) {
  savedSettings = {};
}
if (savedSettings.version !== 5) {
  savedSettings.theme = defaultSettings.theme;
  savedSettings.version = 5;
}
const settings = {
  snow: typeof savedSettings.snow === "boolean" ? savedSettings.snow : defaultSettings.snow,
  snowSize: Number.isFinite(savedSettings.snowSize) ? Math.min(48, Math.max(20, savedSettings.snowSize)) : defaultSettings.snowSize,
  snowInterval: Number.isFinite(savedSettings.snowInterval) ? Math.min(10, Math.max(2, savedSettings.snowInterval)) : defaultSettings.snowInterval,
  snowDuration: Number.isFinite(savedSettings.snowDuration) ? Math.min(15, Math.max(5, savedSettings.snowDuration)) : defaultSettings.snowDuration,
  font: Object.hasOwn(fontChoices, savedSettings.font) ? savedSettings.font : defaultSettings.font,
  fontWeight: [400, 500, 600, 700, 800].includes(savedSettings.fontWeight) ? savedSettings.fontWeight : defaultSettings.fontWeight,
  textSize: Number.isFinite(savedSettings.textSize) ? Math.min(22, Math.max(14, savedSettings.textSize)) : defaultSettings.textSize,
  articleWidth: Number.isFinite(savedSettings.articleWidth) ? Math.min(1000, Math.max(560, savedSettings.articleWidth)) : defaultSettings.articleWidth,
  theme: ["winter", "dark", "light", "editorial", "terminal", "bento"].includes(savedSettings.theme) ? savedSettings.theme : defaultSettings.theme,
  spacing: savedSettings.spacing === "roomy" ? "roomy" : "normal",
  accent: Object.hasOwn(accentChoices, savedSettings.accent) ? savedSettings.accent : defaultSettings.accent,
  background: ["default", "soft", "plain", "aurora"].includes(savedSettings.background) ? savedSettings.background : defaultSettings.background,
  corners: ["soft", "round", "square"].includes(savedSettings.corners) ? savedSettings.corners : defaultSettings.corners,
  shadows: ["normal", "subtle", "off"].includes(savedSettings.shadows) ? savedSettings.shadows : defaultSettings.shadows,
  headingStyle: ["normal", "accent", "divider"].includes(savedSettings.headingStyle) ? savedSettings.headingStyle : defaultSettings.headingStyle,
  glow: typeof savedSettings.glow === "boolean" ? savedSettings.glow : defaultSettings.glow,
};
document.documentElement.style.setProperty("--font-body", fontChoices[settings.font]);
document.documentElement.style.setProperty("--font-weight", settings.fontWeight);
document.documentElement.style.setProperty("--text-size", `${settings.textSize}px`);
document.documentElement.style.setProperty("--article-width", `${settings.articleWidth}px`);
document.body.dataset.theme = settings.theme;
document.body.dataset.spacing = settings.spacing;
document.body.dataset.background = settings.background;
document.body.dataset.corners = settings.corners;
document.body.dataset.shadows = settings.shadows;
document.body.dataset.headingStyle = settings.headingStyle;
document.body.dataset.glow = settings.glow ? "on" : "off";
document.documentElement.style.setProperty("--user-accent", accentChoices[settings.accent][0]);
document.documentElement.style.setProperty("--user-accent-hover", accentChoices[settings.accent][1]);
document.documentElement.style.setProperty("--user-accent-soft", accentChoices[settings.accent][2]);
document.documentElement.style.setProperty("--user-corner-radius", { soft: "24px", round: "16px", square: "5px" }[settings.corners]);
document.documentElement.style.setProperty("--surface-shadow", { normal: "0 12px 34px rgba(0, 0, 0, 0.25)", subtle: "0 4px 14px rgba(0, 0, 0, 0.16)", off: "none" }[settings.shadows]);
document.documentElement.style.setProperty("--surface-hover-shadow", { normal: "0 16px 40px rgba(96, 188, 224, 0.14)", subtle: "0 8px 20px rgba(96, 188, 224, 0.1)", off: "none" }[settings.shadows]);

const header = document.querySelector("header.site .wrap");
let snowZone = null;
let snowTimer = 0;

if (header) {
  const nav = header.querySelector("nav");
  const actions = document.createElement("div");
  actions.className = "site-actions";
  if (nav) actions.append(nav);

  const openButton = document.createElement("button");
  openButton.className = "settings-button";
  openButton.type = "button";
  openButton.setAttribute("aria-haspopup", "dialog");
  openButton.setAttribute("aria-expanded", "false");
  openButton.setAttribute("aria-controls", "settings-dialog");
  openButton.textContent = "⚙ Настройки";
  actions.append(openButton);
  header.append(actions);

  const dialog = document.createElement("dialog");
  dialog.className = "settings-dialog";
  dialog.id = "settings-dialog";
  dialog.setAttribute("aria-labelledby", "settings-title");
  dialog.innerHTML = `
    <div class="settings-heading">
      <h2 id="settings-title">Настройки</h2>
      <button class="settings-close" type="button" aria-label="Закрыть настройки">×</button>
    </div>
    <div class="settings-panel">
      <section class="settings-section" aria-labelledby="snow-settings-title">
        <h3 class="settings-section-title" id="snow-settings-title">Снег</h3>
        <label class="settings-toggle" for="snow-enabled">
          <span>Падающий снег</span>
          <input id="snow-enabled" type="checkbox">
        </label>
        <p class="settings-hint" id="snow-motion-note" hidden>Анимация выключена в настройках движения устройства.</p>
        <label class="settings-range-label" for="snow-size"><span>Размер снежинок</span><output id="snow-size-value" for="snow-size"></output></label>
        <input id="snow-size" type="range" min="20" max="48" step="1">
        <label class="settings-range-label" for="snow-frequency"><span>Частота снега</span><output id="snow-frequency-value" for="snow-frequency"></output></label>
        <input id="snow-frequency" type="range" min="2" max="10" step="1">
        <label class="settings-range-label" for="snow-speed"><span>Скорость падения</span><output id="snow-speed-value" for="snow-speed"></output></label>
        <input id="snow-speed" type="range" min="5" max="15" step="1">
        <p class="settings-hint">RGB-снежинки переливаются красным, зелёным и синим.</p>
      </section>
      <section class="settings-section" aria-labelledby="font-settings-title">
        <h3 class="settings-section-title" id="font-settings-title">Шрифт</h3>
        <label class="settings-range-label" for="font-family"><span>Гарнитура</span></label>
        <select id="font-family" class="settings-select">
          <option value="nunito">Nunito</option>
          <option value="system">Системный</option>
          <option value="arial">Arial</option>
          <option value="verdana">Verdana</option>
          <option value="tahoma">Tahoma</option>
          <option value="trebuchet">Trebuchet MS</option>
          <option value="georgia">Georgia</option>
          <option value="times">Times New Roman</option>
          <option value="palatino">Palatino</option>
          <option value="garamond">Garamond</option>
          <option value="mono">Courier New</option>
        </select>
        <label class="settings-range-label" for="font-weight"><span>Толщина текста</span><output id="font-weight-value" for="font-weight"></output></label>
        <input id="font-weight" type="range" min="400" max="800" step="100">
      </section>
      <section class="settings-section" aria-labelledby="display-settings-title">
        <h3 class="settings-section-title" id="display-settings-title">Вид страницы</h3>
        <label class="settings-range-label" for="text-size"><span>Размер текста</span><output id="text-size-value" for="text-size"></output></label>
        <input id="text-size" type="range" min="14" max="22" step="1">
        <label class="settings-range-label" for="article-width"><span>Ширина статьи</span><output id="article-width-value" for="article-width"></output></label>
        <input id="article-width" type="range" min="560" max="1000" step="20">
        <label class="settings-range-label" for="theme-choice"><span>Тема</span></label>
        <select id="theme-choice" class="settings-select">
          <option value="winter">Зимняя</option>
          <option value="dark">Тёмная</option>
          <option value="light">Светлая</option>
          <option value="editorial">Журнальная</option>
          <option value="terminal">Терминал</option>
          <option value="bento">Бенто</option>
        </select>
        <label class="settings-range-label" for="spacing-choice"><span>Отступы</span></label>
        <select id="spacing-choice" class="settings-select">
          <option value="normal">Как сейчас</option>
          <option value="roomy">Больше</option>
        </select>
      </section>
      <section class="settings-section" aria-labelledby="custom-settings-title">
        <h3 class="settings-section-title" id="custom-settings-title">Кастомизация</h3>
        <label class="settings-range-label" for="accent-choice"><span>Цвет акцентов</span></label>
        <select id="accent-choice" class="settings-select">
          <option value="ice">Ледяной</option><option value="violet">Фиолетовый</option><option value="pink">Розовый</option>
          <option value="mint">Мятный</option><option value="amber">Янтарный</option><option value="blue">Синий</option>
        </select>
        <p class="settings-hint">Меняет цвет ссылок, кнопок и выделений.</p>
        <label class="settings-range-label" for="background-choice"><span>Фон страницы</span></label>
        <select id="background-choice" class="settings-select">
          <option value="default">По теме</option><option value="soft">Мягкий градиент</option>
          <option value="plain">Однотонный</option><option value="aurora">Северное сияние</option>
        </select>
        <label class="settings-range-label" for="corners-choice"><span>Скругление</span></label>
        <select id="corners-choice" class="settings-select">
          <option value="soft">Мягкое</option><option value="round">Скруглённое</option><option value="square">Почти прямое</option>
        </select>
        <label class="settings-range-label" for="shadows-choice"><span>Тени</span></label>
        <select id="shadows-choice" class="settings-select">
          <option value="normal">Обычные</option><option value="subtle">Лёгкие</option><option value="off">Выключить</option>
        </select>
        <label class="settings-range-label" for="heading-style"><span>Стиль заголовков</span></label>
        <select id="heading-style" class="settings-select">
          <option value="normal">Обычный</option><option value="accent">Цветной</option><option value="divider">С линией</option>
        </select>
        <label class="settings-toggle settings-glow-toggle" for="glow-enabled">
          <span>Свечение ссылок и кнопок</span><input id="glow-enabled" type="checkbox">
        </label>
      </section>
      <section class="settings-section" aria-labelledby="reset-settings-title">
        <h3 class="settings-section-title" id="reset-settings-title">Сброс</h3>
        <button class="settings-reset" type="button">Вернуть настройки по умолчанию</button>
      </section>
    </div>`;
  document.body.append(dialog);

  const snowToggle = dialog.querySelector("#snow-enabled");
  const motionNote = dialog.querySelector("#snow-motion-note");
  const sizeRange = dialog.querySelector("#snow-size");
  const sizeOutput = dialog.querySelector("#snow-size-value");
  const frequencyRange = dialog.querySelector("#snow-frequency");
  const frequencyOutput = dialog.querySelector("#snow-frequency-value");
  const speedRange = dialog.querySelector("#snow-speed");
  const speedOutput = dialog.querySelector("#snow-speed-value");
  const fontSelect = dialog.querySelector("#font-family");
  const weightRange = dialog.querySelector("#font-weight");
  const weightOutput = dialog.querySelector("#font-weight-value");
  const textSizeRange = dialog.querySelector("#text-size");
  const textSizeOutput = dialog.querySelector("#text-size-value");
  const articleWidthRange = dialog.querySelector("#article-width");
  const articleWidthOutput = dialog.querySelector("#article-width-value");
  const themeSelect = dialog.querySelector("#theme-choice");
  const spacingSelect = dialog.querySelector("#spacing-choice");
  const accentSelect = dialog.querySelector("#accent-choice");
  const backgroundSelect = dialog.querySelector("#background-choice");
  const cornersSelect = dialog.querySelector("#corners-choice");
  const shadowsSelect = dialog.querySelector("#shadows-choice");
  const headingSelect = dialog.querySelector("#heading-style");
  const glowToggle = dialog.querySelector("#glow-enabled");

  const saveSettings = () => {
    try { localStorage.setItem(settingsKey, JSON.stringify({ ...settings, version: 5 })); } catch { /* Storage can be unavailable for local files. */ }
  };
  const refreshControls = () => {
    snowToggle.checked = settings.snow && !prefersReducedMotion;
    snowToggle.disabled = prefersReducedMotion;
    motionNote.hidden = !prefersReducedMotion;
    sizeRange.value = settings.snowSize;
    sizeOutput.value = `${settings.snowSize} px`;
    sizeRange.disabled = !settings.snow || prefersReducedMotion;
    frequencyRange.value = settings.snowInterval;
    frequencyOutput.value = `раз в ${settings.snowInterval} сек.`;
    speedRange.value = settings.snowDuration;
    speedOutput.value = `${settings.snowDuration} сек.`;
    frequencyRange.disabled = !settings.snow || prefersReducedMotion;
    speedRange.disabled = !settings.snow || prefersReducedMotion;
    fontSelect.value = settings.font;
    weightRange.value = settings.fontWeight;
    weightOutput.value = `${settings.fontWeight}`;
    textSizeRange.value = settings.textSize;
    textSizeOutput.value = `${settings.textSize} px`;
    articleWidthRange.value = settings.articleWidth;
    articleWidthOutput.value = `${settings.articleWidth} px`;
    themeSelect.value = settings.theme;
    spacingSelect.value = settings.spacing;
    accentSelect.value = settings.accent;
    backgroundSelect.value = settings.background;
    cornersSelect.value = settings.corners;
    shadowsSelect.value = settings.shadows;
    headingSelect.value = settings.headingStyle;
    glowToggle.checked = settings.glow;
  };

  openButton.addEventListener("click", () => {
    dialog.showModal();
    openButton.setAttribute("aria-expanded", "true");
  });
  dialog.querySelector(".settings-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    openButton.setAttribute("aria-expanded", "false");
    openButton.focus();
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  snowToggle.addEventListener("change", () => {
    settings.snow = snowToggle.checked;
    saveSettings();
    refreshControls();
    updateSnow();
  });
  sizeRange.addEventListener("input", () => {
    settings.snowSize = Number(sizeRange.value);
    sizeOutput.value = `${settings.snowSize} px`;
    saveSettings();
    updateSnow();
  });
  frequencyRange.addEventListener("input", () => {
    settings.snowInterval = Number(frequencyRange.value);
    frequencyOutput.value = `раз в ${settings.snowInterval} сек.`;
    saveSettings();
    updateSnow();
  });
  speedRange.addEventListener("input", () => {
    settings.snowDuration = Number(speedRange.value);
    speedOutput.value = `${settings.snowDuration} сек.`;
    saveSettings();
    updateSnow();
  });
  fontSelect.addEventListener("change", () => {
    settings.font = fontSelect.value;
    document.documentElement.style.setProperty("--font-body", fontChoices[settings.font]);
    saveSettings();
  });
  weightRange.addEventListener("input", () => {
    settings.fontWeight = Number(weightRange.value);
    weightOutput.value = `${settings.fontWeight}`;
    document.documentElement.style.setProperty("--font-weight", settings.fontWeight);
    saveSettings();
  });
  textSizeRange.addEventListener("input", () => {
    settings.textSize = Number(textSizeRange.value);
    textSizeOutput.value = `${settings.textSize} px`;
    document.documentElement.style.setProperty("--text-size", `${settings.textSize}px`);
    saveSettings();
  });
  articleWidthRange.addEventListener("input", () => {
    settings.articleWidth = Number(articleWidthRange.value);
    articleWidthOutput.value = `${settings.articleWidth} px`;
    document.documentElement.style.setProperty("--article-width", `${settings.articleWidth}px`);
    saveSettings();
  });
  themeSelect.addEventListener("change", () => {
    settings.theme = themeSelect.value;
    document.body.dataset.theme = settings.theme;
    saveSettings();
  });
  spacingSelect.addEventListener("change", () => {
    settings.spacing = spacingSelect.value;
    document.body.dataset.spacing = settings.spacing;
    saveSettings();
  });
  accentSelect.addEventListener("change", () => {
    settings.accent = accentSelect.value;
    document.documentElement.style.setProperty("--user-accent", accentChoices[settings.accent][0]);
    document.documentElement.style.setProperty("--user-accent-hover", accentChoices[settings.accent][1]);
    document.documentElement.style.setProperty("--user-accent-soft", accentChoices[settings.accent][2]);
    saveSettings();
  });
  backgroundSelect.addEventListener("change", () => {
    settings.background = backgroundSelect.value;
    document.body.dataset.background = settings.background;
    saveSettings();
  });
  cornersSelect.addEventListener("change", () => {
    settings.corners = cornersSelect.value;
    document.body.dataset.corners = settings.corners;
    document.documentElement.style.setProperty("--user-corner-radius", { soft: "24px", round: "16px", square: "5px" }[settings.corners]);
    saveSettings();
  });
  shadowsSelect.addEventListener("change", () => {
    settings.shadows = shadowsSelect.value;
    document.body.dataset.shadows = settings.shadows;
    document.documentElement.style.setProperty("--surface-shadow", { normal: "0 12px 34px rgba(0, 0, 0, 0.25)", subtle: "0 4px 14px rgba(0, 0, 0, 0.16)", off: "none" }[settings.shadows]);
    document.documentElement.style.setProperty("--surface-hover-shadow", { normal: "0 16px 40px rgba(96, 188, 224, 0.14)", subtle: "0 8px 20px rgba(96, 188, 224, 0.1)", off: "none" }[settings.shadows]);
    saveSettings();
  });
  headingSelect.addEventListener("change", () => {
    settings.headingStyle = headingSelect.value;
    document.body.dataset.headingStyle = settings.headingStyle;
    saveSettings();
  });
  glowToggle.addEventListener("change", () => {
    settings.glow = glowToggle.checked;
    document.body.dataset.glow = settings.glow ? "on" : "off";
    saveSettings();
  });
  dialog.querySelector(".settings-reset").addEventListener("click", () => {
    try { localStorage.removeItem(settingsKey); } catch { /* Storage can be unavailable for local files. */ }
    window.location.reload();
  });
  refreshControls();
}

function updateSnow() {
  if (!settings.snow || prefersReducedMotion) {
    window.clearTimeout(snowTimer);
    snowTimer = 0;
    snowZone?.remove();
    snowZone = null;
    return;
  }

  if (!snowZone) {
    snowZone = document.createElement("div");
    snowZone.className = "snow-zone";
    snowZone.setAttribute("aria-hidden", "true");
    document.body.append(snowZone);
  }

  window.clearTimeout(snowTimer);
  snowTimer = window.setTimeout(spawnSnowflake, 900 + Math.random() * 1800);
}

function spawnSnowflake() {
  if (!snowZone || !settings.snow || prefersReducedMotion) return;
  if (snowZone.childElementCount < 2) {
    const flake = document.createElement("span");
    const duration = (settings.snowDuration * 1000) * (0.9 + Math.random() * 0.2);

    flake.className = "snowflake";
    flake.textContent = "❄";
    flake.style.setProperty("--snow-x", `${Math.random() * Math.max(0, window.innerWidth - 48)}px`);
    flake.style.setProperty("--snow-size", `${Math.max(14, settings.snowSize - 6 + Math.random() * 12)}px`);
    flake.style.setProperty("--snow-duration", `${duration}ms`);
    flake.style.setProperty("--snow-sway", `${Math.round(Math.random() * 90 - 45)}px`);
    if (Math.random() < 0.43) flake.classList.add("is-rgb");

    snowZone.append(flake);
    window.setTimeout(() => flake.remove(), duration);
  }
  snowTimer = window.setTimeout(spawnSnowflake, settings.snowInterval * 1000 * (0.8 + Math.random() * 0.4));
}

updateSnow();
