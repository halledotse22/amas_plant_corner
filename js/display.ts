// Feature 2: the "Dim this page" button.
//
// One button turns Dim on or off at any time. The choice is saved in
// localStorage, so it is still there on the next visit. Until the visitor
// chooses, the page follows the phone's own light or dark setting.
//
// The small script in <head> applies a saved choice before the page paints.
// This file only handles the button. It is set up once per page load, so its
// listeners stay for the life of the page and are never removed.
// The status line has role="status" in index.html, so screen readers announce it.

const THEME_STORAGE_KEY = "apc-theme";

type Theme = "light" | "dark";

export function initDisplayOptions(): void {
  const button = document.querySelector<HTMLButtonElement>(
    '[data-js="theme-toggle"]',
  );
  if (!button) {
    return;
  }
  // The line that says "Dim is on." Optional: Dim still works without it
  const status = document.querySelector<HTMLElement>(
    '[data-js="theme-status"]',
  );
  // Asked here, not when the file loads: only the init function does work
  const phoneIsDark = window.matchMedia("(prefers-color-scheme: dark)");

  // An arrow function made after the check above, so TypeScript knows the button is there
  const showState = (): void => {
    button.setAttribute("aria-pressed", String(isDimActive(phoneIsDark)));
  };

  button.hidden = false;
  showState();

  button.addEventListener("click", () => {
    const theme: Theme = isDimActive(phoneIsDark) ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    const saved = save(theme);
    showState();
    // Only promise to remember it if it was really saved
    const message = theme === "dark" ? "Dim is on." : "Dim is off.";
    if (status) {
      status.textContent = saved
        ? `${message} This device will remember it.`
        : message;
    }
  });

  // With no saved choice, the page follows the phone. If the phone
  // switches between light and dark, keep the button in step. The listener
  // lasts as long as the page, so initDisplayOptions must only run once
  // (main.ts calls it once); a second call would add a second listener.
  phoneIsDark.addEventListener("change", showState);
}

// The visitor's choice wins. With no choice, follow the phone.
function isDimActive(phoneIsDark: MediaQueryList): boolean {
  const chosen = document.documentElement.dataset.theme;
  if (chosen) {
    return chosen === "dark";
  }
  return phoneIsDark.matches;
}

// Returns true if the choice was saved, false if storage is blocked
// (some private modes). Dim still works either way until the page is closed.
function save(theme: Theme): boolean {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    return true;
  } catch {
    return false;
  }
}
