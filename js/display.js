// Feature 2: the "Dim this page" button.
//
// One button turns Dim on or off at any time. The choice is saved in
// localStorage, so it is still there on the next visit. Until the visitor
// chooses, the page follows the phone's own light or dark setting.
//
// The small script in <head> applies a saved choice before the page paints.
// This file only handles the button.

const storageKey = "apc-theme";

export function initDisplayOptions() {
  const button = document.querySelector('[data-js="theme-toggle"]');
  if (!button) {
    return;
  }
  const status = document.querySelector('[data-js="theme-status"]');
  // Asked here, not when the file loads: only the init function does work
  const phoneIsDark = window.matchMedia("(prefers-color-scheme: dark)");

  button.hidden = false;
  showState();

  button.addEventListener("click", () => {
    const theme = isDim(phoneIsDark) ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    const saved = save(theme);
    showState();
    // Only promise to remember it if it was really saved
    const message = theme === "dark" ? "Dim is on." : "Dim is off.";
    status.textContent = saved
      ? `${message} This device will remember it.`
      : message;
  });

  // With no saved choice, the page follows the phone. If the phone
  // switches between light and dark, keep the button in step.
  phoneIsDark.addEventListener("change", showState);

  function showState() {
    button.setAttribute("aria-pressed", String(isDim(phoneIsDark)));
  }
}

// The visitor's choice wins. With no choice, follow the phone.
function isDim(phoneIsDark) {
  const chosen = document.documentElement.dataset.theme;
  if (chosen) {
    return chosen === "dark";
  }
  return phoneIsDark.matches;
}

// Returns true if the choice was saved, false if storage is blocked
// (some private modes). Dim still works either way until the page is closed.
function save(theme) {
  try {
    localStorage.setItem(storageKey, theme);
    return true;
  } catch {
    return false;
  }
}
