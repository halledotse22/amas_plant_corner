// Feature 2: one Dim on/off button that remembers the choice across reloads.
// The inline script in <head> has already applied the saved theme before the
// page was drawn; this keeps the button, the page and the saved choice in step.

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

  function applyTheme(theme) {
    root.dataset.theme = theme;
    button.setAttribute("aria-pressed", String(theme === "dark"));
  }

  applyTheme(root.dataset.theme === "dark" ? "dark" : "light");

  button.addEventListener("click", () => {
    const theme = root.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(theme);
    saveTheme(theme);
    if (status) {
      status.textContent =
        theme === "dark"
          ? "Dim is on. The page now uses softer, darker colours."
          : "Dim is off. The page now uses its usual light colours.";
    }
  });
}
