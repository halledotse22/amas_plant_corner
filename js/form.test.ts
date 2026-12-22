import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from "@jest/globals";
import { initContactForm } from "./form.ts";
import { sendMessage } from "./send-message.ts";
import { homePagePart } from "./test-page.ts";

// Sending is the one part that would reach the network, so it is faked
jest.mock("./send-message.ts", () => ({ sendMessage: jest.fn() }));
const send = jest.mocked(sendMessage);

const formHtml = homePagePart('[data-js="contact-form"]');

function get<T extends HTMLElement>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`No ${selector}`);
  return element;
}

const form = () => get<HTMLFormElement>('[data-js="contact-form"]');
const nameBox = () => get<HTMLInputElement>('[name="name"]');
const replyBox = () => get<HTMLInputElement>('[name="reply"]');
const questionBox = () => get<HTMLTextAreaElement>('[name="message"]');
const button = () => get<HTMLButtonElement>('[type="submit"]');
const status = () => get<HTMLElement>('[data-js="contact-status"]');
const count = () => get<HTMLElement>('[data-js="contact-count"]');

function errorFor(box: HTMLElement): HTMLElement {
  return get<HTMLElement>(`#${box.id}-error`);
}

function type(box: HTMLInputElement | HTMLTextAreaElement, text: string) {
  box.value = text;
  box.dispatchEvent(new Event("input", { bubbles: true }));
}

function fillIn(name: string, reply: string, question: string): void {
  type(nameBox(), name);
  type(replyBox(), reply);
  type(questionBox(), question);
}

// Submitting is async (it waits for sendMessage), so let it finish
async function submit(): Promise<void> {
  form().dispatchEvent(new Event("submit", { cancelable: true }));
  await new Promise((resolve) => setTimeout(resolve, 0));
}

const goodQuestion = "Is the peace lily safe for cats?";

beforeEach(() => {
  document.body.innerHTML = formHtml;
  send.mockReset();
  send.mockResolvedValue(undefined);
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("the Ask Ama form", () => {
  test("appears once its script is running, with the character count", () => {
    initContactForm();

    expect(form().hidden).toBe(false);
    expect(count().hidden).toBe(false);
    expect(count().textContent).toBe("0 / 500");
  });

  test("appears on an older phone, whose browser has no Object.hasOwn", () => {
    // Safari before 15.4 and Chrome before 93 do not have it
    const hasOwn = Object.hasOwn;
    Reflect.deleteProperty(Object, "hasOwn");
    try {
      initContactForm();
    } finally {
      Object.hasOwn = hasOwn;
    }

    expect(form().hidden).toBe(false);
  });

  test("counts the characters as the customer types", () => {
    initContactForm();

    type(questionBox(), "Hello Ama");

    expect(count().textContent).toBe("9 / 500");
  });

  test("sends nothing when every box is empty, and says what each one needs", async () => {
    initContactForm();

    await submit();

    expect(send).not.toHaveBeenCalled();
    expect(errorFor(nameBox()).textContent).toBe(
      "Enter your name, so Ama knows who to reply to.",
    );
    expect(errorFor(replyBox()).textContent).toBe(
      "Enter a phone number or email, so Ama can reply.",
    );
    expect(errorFor(questionBox()).textContent).toBe(
      "Type your question for Ama.",
    );
    expect(nameBox().getAttribute("aria-invalid")).toBe("true");
    expect(errorFor(nameBox()).hidden).toBe(false);
  });

  test("moves focus to the first box that needs fixing", async () => {
    initContactForm();
    type(nameBox(), "Akosua");

    await submit();

    expect(document.activeElement).toBe(replyBox());
  });

  test("treats a question of only spaces as empty", async () => {
    initContactForm();
    fillIn("Akosua", "024 400 0000", "          ");

    await submit();

    expect(send).not.toHaveBeenCalled();
    expect(errorFor(questionBox()).textContent).toBe(
      "Type your question for Ama.",
    );
  });

  test.each(["024 400 0000", "+233 24 400 0000", "ama@example.com"])(
    "accepts %p as a way to reply",
    async (reply) => {
      initContactForm();
      fillIn("Akosua", reply, goodQuestion);

      await submit();

      expect(send).toHaveBeenCalledTimes(1);
    },
  );

  test.each([
    ["abc", "Enter a phone number like 024 400 0000, or an email address."],
    ["12345", "Enter a phone number like 024 400 0000, or an email address."],
    [
      "ama@example",
      "This email looks incomplete. It should look like ama@example.com.",
    ],
  ])("rejects %p as a way to reply", async (reply, message) => {
    initContactForm();
    fillIn("Akosua", reply, goodQuestion);

    await submit();

    expect(send).not.toHaveBeenCalled();
    expect(errorFor(replyBox()).textContent).toBe(message);
  });

  test("rejects a question under 10 characters, saying how many it has", async () => {
    initContactForm();
    fillIn("Akosua", "024 400 0000", "Price?");

    await submit();

    expect(send).not.toHaveBeenCalled();
    expect(errorFor(questionBox()).textContent).toBe(
      "Your question needs at least 10 characters. You have 6.",
    );
  });

  test("rejects a question over 500 characters", async () => {
    initContactForm();
    fillIn("Akosua", "024 400 0000", "a".repeat(501));

    await submit();

    expect(send).not.toHaveBeenCalled();
    expect(errorFor(questionBox()).textContent).toBe(
      "Your question can be up to 500 characters. You have 501.",
    );
  });

  test("clears a box's error as soon as it is fixed", async () => {
    initContactForm();
    await submit();

    type(nameBox(), "Akosua");

    expect(nameBox().getAttribute("aria-invalid")).toBe("false");
    expect(errorFor(nameBox()).hidden).toBe(true);
  });

  test("does not show an error while the customer is still typing", () => {
    initContactForm();

    type(replyBox(), "02");

    expect(replyBox().hasAttribute("aria-invalid")).toBe(false);
    expect(errorFor(replyBox()).hidden).toBe(true);
  });

  test("sends the message and thanks the customer by name", async () => {
    initContactForm();
    fillIn("Akosua", "024 400 0000", goodQuestion);

    await submit();

    expect(send).toHaveBeenCalledTimes(1);
    const sent = send.mock.calls[0]?.[0];
    expect(sent?.get("name")).toBe("Akosua");
    expect(sent?.get("message")).toBe(goodQuestion);
    expect(status().textContent).toBe(
      "Thank you, Akosua. Ama has your message and will reply soon.",
    );
  });

  test("empties the form after sending, ready for another question", async () => {
    initContactForm();
    fillIn("Akosua", "024 400 0000", goodQuestion);

    await submit();

    expect(nameBox().value).toBe("");
    expect(questionBox().value).toBe("");
    expect(count().textContent).toBe("0 / 500");
  });

  test("says it is sending, and ignores a second press until it has finished", async () => {
    let finishSending: () => void = () => {};
    send.mockReturnValue(
      new Promise<void>((resolve) => {
        finishSending = resolve;
      }),
    );
    initContactForm();
    fillIn("Akosua", "024 400 0000", goodQuestion);

    await submit();
    expect(button().textContent).toBe("Sending…");
    expect(button().getAttribute("aria-disabled")).toBe("true");
    await submit();
    expect(send).toHaveBeenCalledTimes(1);

    finishSending();
    await submit();
    expect(button().textContent).toBe("Send message");
    expect(button().getAttribute("aria-disabled")).toBe("false");
  });

  test("when sending fails, keeps what was typed and offers WhatsApp with the same question", async () => {
    send.mockRejectedValue(new Error("No connection"));
    jest.spyOn(console, "error").mockImplementation(() => {});
    initContactForm();
    fillIn("Akosua", "024 400 0000", goodQuestion);

    await submit();

    expect(status().textContent).toContain(
      "Sorry, your message did not send. Everything you typed is still here",
    );
    expect(questionBox().value).toBe(goodQuestion);
    expect(status().querySelector("a")?.href).toBe(
      `https://wa.me/233244000000?text=${encodeURIComponent(
        `Hello Ama,\n\n${goodQuestion}`,
      )}`,
    );
    expect(button().textContent).toBe("Send message");
  });

  test("stays hidden, and says why in the console, when a part of it is missing", () => {
    const logged = jest.spyOn(console, "error").mockImplementation(() => {});
    get('[data-js="contact-count"]').remove();

    initContactForm();

    expect(form().hidden).toBe(true);
    expect(logged).toHaveBeenCalledWith(
      "The Ask Ama form is missing a part it needs, so it stays hidden.",
    );
  });

  test("does nothing on a page without the form", () => {
    document.body.innerHTML = "<main></main>";

    expect(() => initContactForm()).not.toThrow();
  });
});
