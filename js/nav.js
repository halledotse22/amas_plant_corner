// Feature 5: the phone menu.
//
// Without JavaScript, the menu still opens and closes with links and CSS
// :target. With it, buttons take over, so the menu can:
// - say whether it's open (aria-expanded) to screen readers
// - close on Escape, a click outside it, or a choice from the list
// - send focus back to the Menu button when it closes
// It also underlines the section that's on screen now (aria-current).

export function initNav() {
  const toggle = document.querySelector('[data-js="nav-toggle"]');
  const menu = document.querySelector('[data-js="nav-menu"]');
  if (!toggle || !menu) {
    return;
  }
  const close = menu.querySelector('[data-js="nav-close"]');
  const links = [...menu.querySelectorAll('a[href^="#"]:not(.menu-close)')];

  toggle.hidden = false;
  close.hidden = false;

  const isOpen = () => toggle.getAttribute("aria-expanded") === "true";

  function open() {
    menu.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    // The open panel covers the Menu button, so move focus into it.
    close.focus();
  }

  function shut(returnFocus) {
    if (!isOpen()) {
      return;
    }
    menu.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    if (returnFocus) {
      toggle.focus();
    }
  }

  toggle.addEventListener("click", () => (isOpen() ? shut(true) : open()));
  close.addEventListener("click", () => shut(true));

  // Choosing a section: close the menu and let the browser go there.
  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      shut(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) {
      shut(true);
    }
  });

  // A click or tap anywhere outside the menu closes it.
  document.addEventListener("click", (event) => {
    if (
      isOpen() &&
      !menu.contains(event.target) &&
      !toggle.contains(event.target)
    ) {
      shut(false);
    }
  });

  // Tabbing out of the open menu closes it too, so it never hides the page.
  menu.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !menu.contains(event.relatedTarget)) {
      shut(false);
    }
  });

  highlightCurrentSection(links);
}

// Marks the link of the section crossing the middle of the screen.
function highlightCurrentSection(links) {
  if (!("IntersectionObserver" in window)) {
    return; // older browsers: the menu still works, without the underline
  }

  const linkFor = new Map(links.map((link) => [link.hash.slice(1), link]));

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const link = linkFor.get(entry.target.id);
        if (entry.isIntersecting) {
          for (const other of links) {
            other.removeAttribute("aria-current");
          }
          link.setAttribute("aria-current", "true");
        } else {
          link.removeAttribute("aria-current");
        }
      }
    },
    // Only a thin band across the middle of the screen counts.
    { rootMargin: "-45% 0px -50% 0px" },
  );

  for (const id of linkFor.keys()) {
    const section = document.getElementById(id);
    if (section) {
      observer.observe(section);
    }
  }
}
