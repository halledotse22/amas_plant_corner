// Feature 5: the phone menu.
//
// Without JavaScript, the menu still opens and closes with links and CSS
// :target. With it, buttons take over, so the menu can:
// - say whether it's open (aria-expanded) to screen readers
// - close on Escape, a click outside it, or a choice from the list
// - send focus back to the Menu button when it closes
// It also underlines the section that's on screen now (aria-current).
//
// Focus is not trapped inside the open menu: tabbing past its last link closes
// it instead, so the menu never hides the page from a keyboard user.
// Set up once per page load, so the observer and listeners stay for the life
// of the page and are never removed.

export function initNav(): void {
  const toggle = document.querySelector<HTMLButtonElement>(
    '[data-js="nav-toggle"]',
  );
  const menu = document.querySelector<HTMLElement>('[data-js="nav-menu"]');
  const close = menu?.querySelector<HTMLButtonElement>('[data-js="nav-close"]');
  if (!toggle || !menu || !close) {
    return;
  }
  const links = [
    ...menu.querySelectorAll<HTMLAnchorElement>(
      'a[href^="#"]:not(.menu-close)',
    ),
  ];

  toggle.hidden = false;
  close.hidden = false;

  const isOpen = (): boolean => toggle.getAttribute("aria-expanded") === "true";

  const open = (): void => {
    menu.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    // The open panel covers the Menu button, so move focus into it.
    close.focus();
  };

  const shut = (returnFocus: boolean): void => {
    if (!isOpen()) {
      return;
    }
    menu.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    if (returnFocus) {
      toggle.focus();
    }
  };

  toggle.addEventListener("click", () => (isOpen() ? shut(true) : open()));
  close.addEventListener("click", () => shut(true));

  // Choosing a section: close the menu and let the browser go there.
  menu.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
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
    const clicked = event.target;
    if (
      isOpen() &&
      clicked instanceof Node &&
      !menu.contains(clicked) &&
      !toggle.contains(clicked)
    ) {
      shut(document.activeElement === document.body);
    }
  });

  // Tabbing out of the open menu closes it too, so it never hides the page.
  menu.addEventListener("focusout", (event) => {
    const next = event.relatedTarget;
    if (next instanceof Node && !menu.contains(next)) {
      shut(false);
    }
  });

  highlightCurrentSection(links);
}

// Marks the link of the section crossing the middle of the screen.
function highlightCurrentSection(links: HTMLAnchorElement[]): void {
  if (!("IntersectionObserver" in window)) {
    return; // older browsers: the menu still works, without the underline
  }

  const linkFor = new Map(links.map((link) => [link.hash.slice(1), link]));
  const lastLink = links.at(-1);
  // The link of the section crossing the middle band, if any
  let crossing: HTMLAnchorElement | undefined;

  function markCurrent(): void {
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
          crossing = undefined;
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
