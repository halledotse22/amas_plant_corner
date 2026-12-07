// Feature 5: on phones the menu opens with a real button, and closes on Escape,
// a click outside it or a section link. The link for the section on screen is
// marked with aria-current, on phones and wider screens.
// Without JavaScript, the :target link menu in index.html still works.

function highlightCurrentSection(menu) {
  // Only the section links in the list; "Close menu" is not a section
  const items = [...menu.querySelectorAll('li > a[href^="#"]')]
    .map((link) => ({
      link,
      section: document.getElementById(link.hash.slice(1)),
    }))
    .filter(({ section }) => section);
  if (items.length === 0) return;

  // A section is "on screen" while it crosses the middle of the window. The last
  // section is too short to reach the middle, so it also counts once the page is
  // scrolled to the bottom.
  function update() {
    const middle = window.innerHeight / 2;
    const atBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 2;

    let current = atBottom ? items.at(-1) : null;
    if (!current) {
      current = items.find(({ section }) => {
        const { top, bottom } = section.getBoundingClientRect();
        return top <= middle && bottom > middle;
      });
    }

    for (const { link } of items) {
      if (link === current?.link) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    }
  }

  // At most one update per frame while scrolling
  let queued = false;
  function queueUpdate() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      update();
    });
  }

  window.addEventListener("scroll", queueUpdate, { passive: true });
  window.addEventListener("resize", queueUpdate);
  update();
}

export function initNav() {
  const button = document.querySelector('[data-js="nav-toggle"]');
  const menu = document.querySelector('[data-js="nav-menu"]');
  if (!button || !menu) return; // not on this page, so do nothing

  const isOpen = () => button.getAttribute("aria-expanded") === "true";

  function setOpen(open) {
    button.setAttribute("aria-expanded", String(open));
    menu.classList.toggle("is-open", open);
  }

  function close({ returnFocus = false } = {}) {
    if (!isOpen()) return;
    setOpen(false);
    if (returnFocus) button.focus();
  }

  button.addEventListener("click", () => setOpen(!isOpen()));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close({ returnFocus: true });
  });

  // A click anywhere outside the menu and its button
  document.addEventListener("click", (event) => {
    if (!menu.contains(event.target) && !button.contains(event.target)) {
      close();
    }
  });

  // Choosing a section: the browser then moves to that section, so focus is not sent back
  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) close();
  });

  // Tabbing out of the open menu closes it, so it never covers the page unseen.
  // relatedTarget is null when nothing new takes focus, for example a tap on plain text.
  menu.addEventListener("focusout", (event) => {
    const next = event.relatedTarget;
    if (next && !menu.contains(next) && next !== button) close();
  });

  highlightCurrentSection(menu);
}
