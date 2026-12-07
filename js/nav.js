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

  // A click or tap anywhere outside the menu closes it. If they clicked
  // something that takes focus (a link, a form box), leave focus there.
  // Otherwise the browser has dropped focus to the page, so send it back
  // to the Menu button.
  document.addEventListener("click", (event) => {
    if (
      isOpen() &&
      !menu.contains(event.target) &&
      !toggle.contains(event.target)
    ) {
      shut(document.activeElement === document.body);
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
  const lastLink = links.at(-1);
  let crossing = null; // the link of the section crossing the middle band

  function markCurrent() {
    // The last section (Ask Ama) can be too short to reach the middle of a
    // tall screen, so once the page is scrolled to the bottom it counts.
    const atBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 2;
    const current = atBottom ? lastLink : crossing;

    for (const link of links) {
      if (link === current) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    }
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const link = linkFor.get(entry.target.id);
        if (entry.isIntersecting) {
          crossing = link;
        } else if (crossing === link) {
          crossing = null;
        }
      }
      markCurrent();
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

  // Reaching the bottom doesn't always move a section across the band, so
  // check on scroll too, at most once per frame.
  let queued = false;
  window.addEventListener(
    "scroll",
    () => {
      if (queued) {
        return;
      }
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        markCurrent();
      });
    },
    { passive: true },
  );
}
