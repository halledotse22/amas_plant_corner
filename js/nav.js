// Matches the 768px breakpoint in styles.css, where the menu is always shown in the top bar
const WIDE_SCREEN = window.matchMedia("(min-width: 768px)");

export function initNav() {
  const button = document.querySelector('[data-js="nav-toggle"]');
  const menu = document.querySelector('[data-js="nav-menu"]');
  if (!button || !menu) return;

  const closeLink = menu.querySelector('[data-js="nav-close"]');
  const sectionLinks = [...menu.querySelectorAll("li > a")];

  const isOpen = () => button.getAttribute("aria-expanded") === "true";

  function openMenu() {
    button.setAttribute("aria-expanded", "true");
    menu.classList.add("is-open");
    // The open panel covers the button, so focus moves into the menu
    sectionLinks[0]?.focus();
  }

  function closeMenu({ returnFocus = false } = {}) {
    if (!isOpen()) return;
    button.setAttribute("aria-expanded", "false");
    menu.classList.remove("is-open");
    if (returnFocus) button.focus();
  }

  button.addEventListener("click", () => {
    if (isOpen()) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  closeLink?.addEventListener("click", (event) => {
    event.preventDefault();
    closeMenu({ returnFocus: true });
  });

  // Focus is left alone, so the browser moves it to the chosen section
  for (const link of sectionLinks) {
    link.addEventListener("click", () => closeMenu());
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) {
      closeMenu({ returnFocus: true });
    }
  });

  document.addEventListener("click", (event) => {
    if (
      isOpen() &&
      !menu.contains(event.target) &&
      !button.contains(event.target)
    ) {
      closeMenu();
    }
  });

  // Tabbing out of the panel closes it, so it never hides the page behind it
  menu.addEventListener("focusout", (event) => {
    const next = event.relatedTarget;
    if (isOpen() && next && !menu.contains(next) && next !== button) {
      closeMenu();
    }
  });

  WIDE_SCREEN.addEventListener("change", (event) => {
    if (event.matches) closeMenu();
  });
}
