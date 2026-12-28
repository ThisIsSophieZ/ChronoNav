/**
 * 设置页：读写 chrome.storage.local 中的时间戳显示开关与精度。
 * 与 content.js 共享同一组键，storage.onChanged 会把变更实时同步到 Gemini 标签页。
 */
(function () {
  const SK_ENABLED = "timeInjectionEnabled";
  const SK_PRECISION = "timePrecision";

  function t(key) {
    try {
      return chrome.i18n.getMessage(key) || key;
    } catch (_) {
      return key;
    }
  }

  function localize() {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const msg = t(el.getAttribute("data-i18n"));
      if (msg) el.textContent = msg;
    });
    try {
      document.documentElement.lang = (chrome.i18n.getUILanguage() || "en").split("-")[0];
    } catch (_) {}
  }

  const enabledEl = document.getElementById("enabled");
  const segButtons = Array.from(document.querySelectorAll("#precision .seg-btn"));

  function renderPrecision(value) {
    const active = value === "second" ? "second" : "minute";
    segButtons.forEach((btn) => {
      const isSelected = btn.getAttribute("data-value") === active;
      btn.classList.toggle("is-active", isSelected);
      btn.setAttribute("aria-checked", isSelected ? "true" : "false");
    });
  }

  function savePrecision(value) {
    const next = value === "second" ? "second" : "minute";
    renderPrecision(next);
    try {
      chrome.storage.local.set({ [SK_PRECISION]: next });
    } catch (_) {}
  }

  function load() {
    try {
      chrome.storage.local.get([SK_ENABLED, SK_PRECISION], (res) => {
        enabledEl.checked = res && res[SK_ENABLED] === true;
        renderPrecision(res && res[SK_PRECISION] === "second" ? "second" : "minute");
      });
    } catch (_) {}
  }

  enabledEl.addEventListener("change", () => {
    try {
      chrome.storage.local.set({ [SK_ENABLED]: enabledEl.checked });
    } catch (_) {}
  });

  segButtons.forEach((btn, index) => {
    btn.addEventListener("click", () => {
      savePrecision(btn.getAttribute("data-value"));
    });
    btn.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const nextIdx = (index + 1) % segButtons.length;
      const target = segButtons[nextIdx];
      target.focus();
      savePrecision(target.getAttribute("data-value"));
    });
  });

  localize();
  load();
})();
