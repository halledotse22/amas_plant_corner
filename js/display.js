// Feature 2: the "Dim this page" button.
//
// One button turns Dim on or off at any time. The choice is saved in
// localStorage, so it is still there on the next visit. Until the visitor
// chooses, the page follows the phone's own light or dark setting.
//
// The small script in <head> applies a saved choice before the page paints.
// This file only handles the button.

const storageKey = "apc-theme";
const phoneIsDark = window.matchMedia("(prefers-color-scheme: dark)");

export function initDisplayOptions() {
  const button = document.querySelector('[data-js="theme-toggle"]');
  if (!button) {
    return;
  }
  const status = document.querySelector('[data-js="theme-status"]');

  button.hidden = false;
  showState();

  button.addEventListener("click", () => {
    const theme = isDim() ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    save(theme);
    showState();
    status.textContent =
      theme === "dark"
        ? "Dim is on. This device will remember it."
        : "Dim is off. This device will remember it.";
  });

  // With no saved choice, the page follows the phone. If the phone
  // switches between light and dark, keep the button in step.
  phoneIsDark.addEventListener("change", showState);

  function showState() {
    button.setAttribute("aria-pressed", String(isDim()));
  }
}

// The visitor's choice wins. With no choice, follow the phone.
function isDim() {
  const chosen = document.documentElement.dataset.theme;
  if (chosen) {
    return chosen === "dark";
  }
  return phoneIsDark.matches;
}

function save(theme) {
  try {
    localStorage.setItem(storageKey, theme);
  } catch {
    // Storage is blocked: Dim still works until the page is closed.
  }
}
