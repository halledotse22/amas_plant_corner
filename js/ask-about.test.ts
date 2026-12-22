import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from "@jest/globals";
import { initAskAbout } from "./ask-about.ts";

// initAskAbout listens for clicks on the whole document. Those listeners are
// removed after each test, so a click is never handled twice.
const added: [string, EventListenerOrEventListenerObject][] = [];
const addToDocument = document.addEventListener.bind(document);

function message(): HTMLTextAreaElement {
  const box = document.querySelector<HTMLTextAreaElement>(
    '[data-js="contact-message"]',
  );
  if (!box) throw new Error("No question box");
  return box;
}

function askAbout(product: string): void {
  document
    .querySelector<HTMLButtonElement>(`[data-product="${product}"]`)
    ?.click();
}

beforeEach(() => {
  document.addEventListener = ((
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ) => {
    added.push([type, listener]);
    addToDocument(type, listener, options);
  }) as typeof document.addEventListener;

  // jsdom cannot scroll
  Element.prototype.scrollIntoView = () => {};
  window.history.replaceState(null, "", "/");
  document.documentElement.classList.remove("ask-about-ready");

  document.body.innerHTML = `
    <ul>
      <li><button data-js="ask-about" data-product="Snake plant">Ask about this</button></li>
      <li><button data-js="ask-about" data-product="Monstera">Ask about this</button></li>
    </ul>
    <form data-js="contact-form">
      <textarea data-js="contact-message"></textarea>
    </form>`;
});

afterEach(() => {
  for (const [type, listener] of added.splice(0)) {
    document.removeEventListener(type, listener);
  }
  document.addEventListener = addToDocument;
  jest.restoreAllMocks();
});

describe("the Ask about this button", () => {
  test("is shown once its script is running", () => {
    initAskAbout();

    expect(document.documentElement.classList.contains("ask-about-ready")).toBe(
      true,
    );
  });

  test("starts the question in the form, naming the item", () => {
    initAskAbout();

    askAbout("Snake plant");

    expect(message().value).toBe(
      "Hi Ama, I have a question about the snake plant. ",
    );
  });

  test("puts the cursor in the question box, after the words", () => {
    initAskAbout();

    askAbout("Snake plant");

    expect(document.activeElement).toBe(message());
    expect(message().selectionStart).toBe(message().value.length);
  });

  test("never wipes what the customer has already typed", () => {
    initAskAbout();
    message().value = "Do you deliver to Tema?";

    askAbout("Monstera");

    expect(message().value).toBe(
      "Do you deliver to Tema?\nAlso, about the monstera: ",
    );
  });

  test("does not add the same item twice", () => {
    initAskAbout();

    askAbout("Snake plant");
    askAbout("Snake plant");

    expect(message().value).toBe(
      "Hi Ama, I have a question about the snake plant. ",
    );
  });

  test("tells the form the box has changed, so an old error can clear", () => {
    initAskAbout();
    const changed = jest.fn();
    message().addEventListener("input", changed);

    askAbout("Snake plant");

    expect(changed).toHaveBeenCalled();
  });

  test("opens WhatsApp with the same words when the form is not working", () => {
    const open = jest.spyOn(window, "open").mockImplementation(() => null);
    document.querySelector<HTMLFormElement>("form")?.setAttribute("hidden", "");
    initAskAbout();

    askAbout("Snake plant");

    expect(open).toHaveBeenCalledWith(
      `https://wa.me/233244000000?text=${encodeURIComponent(
        "Hi Ama, I have a question about the snake plant.",
      )}`,
      "_blank",
      "noopener,noreferrer",
    );
    expect(message().value).toBe("");
  });

  test("ignores clicks on anything else", () => {
    initAskAbout();

    document.body.click();

    expect(message().value).toBe("");
  });

  test("fills in the question on arrival from the shop with ?ask=", () => {
    window.history.replaceState(null, "", "/?ask=Peace%20lily#ask-ama");

    initAskAbout();

    expect(message().value).toBe(
      "Hi Ama, I have a question about the peace lily. ",
    );
  });

  test("takes ?ask= out of the address, so a reload does not add it again", () => {
    window.history.replaceState(null, "", "/?ask=Peace%20lily#ask-ama");

    initAskAbout();

    expect(window.location.search).toBe("");
    expect(window.location.hash).toBe("#ask-ama");
  });
});
