// Feature 7: "Ask about this".
//
// Every item in the shop has an "Ask about this" button. Whichever shop we
// keep, the button is <button data-js="ask-about" data-product="Item name">
// (shared contract, section 3), so this file doesn't depend on how the shop
// is built.
//
// Clicking it starts the customer's question in the Ask Ama form, naming the
// item, and puts the cursor at the end so they can carry on typing:
// - form on this page: fill it in straight away
// - form on the home page (shop on its own page): go there with ?ask=<item>,
//   and fill it in on arrival
// - form there but its JavaScript failed: open WhatsApp with the same words

import { whatsappLink } from "./contact.ts";

export function initAskAbout(): void {
  // Lets CSS show the "Ask about this" buttons, now that clicks are handled.
  document.documentElement.classList.add("ask-about-ready");
  // One listener for the whole page, not one per button. Shop items are
  // built and rebuilt by JavaScript, and this still catches their clicks
  // (event delegation).
  document.addEventListener("click", (event) => {
    const button =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>('[data-js="ask-about"]')
        : null;
    if (button?.dataset.product) {
      askAbout(button.dataset.product);
    }
  });

  // Arriving from the shop page with ?ask=<item>. Fill the form in once the page
  // has finished loading: by then every feature has started, so the form is
  // showing, and the browser has finished its own jump to #ask-ama, which would
  // otherwise take the cursor back out of the question box.
  const asked = new URLSearchParams(window.location.search).get("ask");
  if (asked) {
    if (document.readyState === "complete") {
      startQuestion(asked);
    } else {
      window.addEventListener("load", () => startQuestion(asked), {
        once: true,
      });
    }
    // Take ?ask= out of the address, so a reload doesn't add it again.
    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.hash,
    );
  }
}

function askAbout(productName: string): void {
  if (startQuestion(productName)) {
    return;
  }

  if (!document.querySelector('[data-js="contact-form"]')) {
    // The form is on the home page: go there and fill it in on arrival.
    const item = encodeURIComponent(productName);
    window.location.href = `index.html?ask=${item}#ask-ama`;
    return;
  }

  // The form is here but couldn't start: use WhatsApp instead.
  window.open(
    whatsappLink(questionOpening(productName).trim()),
    "_blank",
    "noopener,noreferrer",
  );
}

// Fills in the form's question box. Returns false if there's no form to use.
function startQuestion(productName: string): boolean {
  const form = document.querySelector<HTMLFormElement>(
    '[data-js="contact-form"]',
  );
  const message = document.querySelector<HTMLTextAreaElement>(
    '[data-js="contact-message"]',
  );
  if (!form || form.hidden || !message) {
    return false;
  }

  const item = productName.toLowerCase();

  // Never wipe what the customer has already typed: add to it instead,
  // unless this item is already mentioned.
  if (message.value.trim() === "") {
    message.value = questionOpening(productName);
  } else if (!message.value.includes(`the ${item}`)) {
    message.value = `${message.value.trimEnd()}\nAlso, about the ${item}: `;
  }

  // Let the form re-check the box, so an old "Please type your question"
  // error disappears now that there's text in it.
  message.dispatchEvent(new Event("input", { bubbles: true }));

  // Bring the question box to the top of the screen (scroll-margin-top in
  // styles.css keeps its label below the top bar), then put the cursor in it.
  message.scrollIntoView({ block: "start" });
  message.focus({ preventScroll: true });
  message.setSelectionRange(message.value.length, message.value.length);
  return true;
}

function questionOpening(productName: string): string {
  return `Hi Ama, I have a question about the ${productName.toLowerCase()}. `;
}
