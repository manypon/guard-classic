(() => {
  "use strict";

  const api = globalThis.browser || globalThis.chrome;
  const toggle = document.getElementById("enabled");
  const status = document.getElementById("state-label");
  let saved = true;
  let writing = false;
  let changedDuringLoad = false;

  function render(enabled, error = false) {
    toggle.checked = enabled;
    document.body.dataset.mode = error ? "error" : enabled ? "classic" : "native";
    status.textContent = error ? "Не удалось сохранить настройку. Повтори попытку."
      : enabled ? "Активно · применяется ко всем вкладкам форума"
        : "Выключено · используется новый дизайн";
  }

  async function init() {
    if (!api?.storage?.local) {
      document.body.dataset.mode = "error";
      status.textContent = "Хранилище расширения недоступно.";
      return;
    }
    api.storage.onChanged.addListener((changes, area) => {
      if (area !== "local" || !Object.hasOwn(changes, "enabled")) return;
      changedDuringLoad = true;
      saved = changes.enabled.newValue !== false;
      if (!writing) render(saved);
    });
    try {
      const result = await api.storage.local.get({ enabled: true });
      if (!changedDuringLoad) saved = result.enabled !== false;
      render(saved);
      toggle.disabled = false;
    } catch {
      document.body.dataset.mode = "error";
      status.textContent = "Не удалось загрузить настройку. Открой меню снова.";
      return;
    }

    toggle.addEventListener("change", async () => {
      const next = toggle.checked;
      toggle.disabled = true;
      writing = true;
      try {
        await api.storage.local.set({ enabled: next });
        saved = next;
        render(saved);
      } catch {
        render(saved, true);
      } finally {
        writing = false;
        toggle.disabled = false;
      }
    });
  }

  void init();
})();
