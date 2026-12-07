// Feature 2: one Dim on/off button that remembers the choice across reloads.
// The inline script in <head> has already applied the saved theme before the
// page was drawn; this keeps the button, the page and the saved choice in step.
// Until the visitor chooses, the page follows the phone's light or dark setting.

const STORAGE_KEY = "apc-theme";

function saveTheme(theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage can be blocked (for example in some private windows): Dim still
    // works, it just is not remembered after a reload.
  }
}

export function initDisplayOptions() {
  const button = document.querySelector('[data-js="theme-toggle"]');
  const status = document.querySelector('[data-js="theme-status"]');
  if (!button) return; // not on this page, so do nothing

  const root = document.documentElement;
  const phoneIsDark = window.matchMedia("(prefers-color-scheme: dark)");

  // A saved choice wins. With none, the page follows the phone.
  function isDim() {
    if (root.dataset.theme) return root.dataset.theme === "dark";
    return phoneIsDark.matches;
  }

  function showState() {
    button.setAttribute("aria-pressed", String(isDim()));
  }

  showState();
  phoneIsDark.addEventListener("change", showState);

  button.addEventListener("click", () => {
    const theme = isDim() ? "light" : "dark";
    root.dataset.theme = theme;
    showState();
    saveTheme(theme);
    if (status) {
      status.textContent =
        theme === "dark"
          ? "Dim is on. The page now uses softer, darker colours."
          : "Dim is off. The page now uses its usual light colours.";
    }
  });
}
