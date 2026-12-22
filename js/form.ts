import { whatsappLink } from "./contact.ts";
import { sendMessage } from "./send-message.ts";

const MIN_QUESTION_LENGTH = 10;
const MAX_QUESTION_LENGTH = 500; // matches maxlength on the textarea

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_CHARACTERS = /^\+?[\d\s()-]+$/;

function isPhone(value: string): boolean {
  if (!PHONE_CHARACTERS.test(value)) return false;
  const digits = value.replace(/\D/g, "").length;
  return digits >= 9 && digits <= 15;
}

// Each rule gets the trimmed value and returns an error message, or "" when it is fine
const rules = {
  name(value: string): string {
    return value ? "" : "Enter your name, so Ama knows who to reply to.";
  },
  reply(value: string): string {
    if (!value) return "Enter a phone number or email, so Ama can reply.";
    if (value.includes("@")) {
      return EMAIL_PATTERN.test(value)
        ? ""
        : "This email looks incomplete. It should look like ama@example.com.";
    }
    return isPhone(value)
      ? ""
      : "Enter a phone number like 024 400 0000, or an email address.";
  },
  message(value: string): string {
    if (!value) return "Type your question for Ama.";
    if (value.length < MIN_QUESTION_LENGTH) {
      return `Your question needs at least ${MIN_QUESTION_LENGTH} characters. You have ${value.length}.`;
    }
    if (value.length > MAX_QUESTION_LENGTH) {
      return `Your question can be up to ${MAX_QUESTION_LENGTH} characters. You have ${value.length}.`;
    }
    return "";
  },
};

// The names of the fields that have a rule: "name", "reply" and "message"
type FieldName = keyof typeof rules;

// A box in the form that has a rule, so it can be checked
type CheckedField = (HTMLInputElement | HTMLTextAreaElement) & {
  name: FieldName;
};

function isCheckedField(element: unknown): element is CheckedField {
  return (
    (element instanceof HTMLInputElement ||
      element instanceof HTMLTextAreaElement) &&
    // Not Object.hasOwn: Safari before 15.4 and Chrome before 93 don't have it.
    Object.prototype.hasOwnProperty.call(rules, element.name)
  );
}

type Tone = "" | "sending" | "success" | "error";

// The parts of the Ask Ama form this file works with. All of them are needed,
// so the form either runs fully or is left as it is.
interface ContactForm {
  form: HTMLFormElement;
  status: HTMLElement;
  submit: HTMLButtonElement;
  question: HTMLTextAreaElement;
  count: HTMLElement;
}

function findContactForm(): ContactForm | null {
  const form = document.querySelector<HTMLFormElement>(
    '[data-js="contact-form"]',
  );
  if (!form) return null;
  const status = form.querySelector<HTMLElement>('[data-js="contact-status"]');
  const submit = form.querySelector<HTMLButtonElement>('[type="submit"]');
  const question = form.querySelector<HTMLTextAreaElement>(
    '[data-js="contact-message"]',
  );
  const count = form.querySelector<HTMLElement>('[data-js="contact-count"]');
  if (!status || !submit || !question || !count) {
    // The form is how most customers reach Ama, so don't fail silently
    console.error(
      "The Ask Ama form is missing a part it needs, so it stays hidden.",
    );
    return null;
  }
  return { form, status, submit, question, count };
}

export function initContactForm(): void {
  const parts = findContactForm();
  if (!parts) return;
  const { form, status, submit, question, count } = parts;

  const submitLabel = (submit.textContent ?? "").trim();
  const fields = [...form.elements].filter(isCheckedField);
  let sending = false;

  function showError(field: CheckedField, message: string): void {
    field.setAttribute("aria-invalid", String(Boolean(message)));
    const error = document.getElementById(`${field.id}-error`);
    if (error) {
      error.textContent = message;
      error.hidden = !message;
    }
  }

  function check(field: CheckedField): boolean {
    const message = rules[field.name](field.value.trim());
    showError(field, message);
    return !message;
  }

  // The status line has role="status" in index.html, so screen readers announce each message
  function setStatus(message: string, tone: Tone): void {
    status.textContent = message;
    status.dataset.tone = tone;
  }

  function setSending(isSending: boolean): void {
    sending = isSending;
    // aria-disabled keeps keyboard focus on the button; a disabled button would drop it to the page
    submit.setAttribute("aria-disabled", String(isSending));
    submit.textContent = isSending ? "Sending…" : submitLabel;
  }

  function showCount(): void {
    count.textContent = `${question.value.length} / ${MAX_QUESTION_LENGTH}`;
  }

  form.hidden = false;
  count.hidden = false;
  showCount();

  // A field already marked wrong is checked again as it is fixed, so the error clears straight away
  form.addEventListener("input", (event) => {
    const field = event.target;
    if (
      isCheckedField(field) &&
      field.getAttribute("aria-invalid") === "true"
    ) {
      check(field);
    }
    showCount();
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending) return;

    // Each wrong field shows its own error and focus moves to the first one, so the
    // status line stays empty here; an earlier message there would no longer apply
    const wrong = fields.filter((field) => !check(field));
    const firstWrong = wrong[0];
    if (firstWrong) {
      setStatus("", "");
      firstWrong.focus();
      return;
    }

    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    setSending(true);
    setStatus("Sending your message…", "sending");

    try {
      await sendMessage(data);
      form.reset();
      for (const field of fields) field.removeAttribute("aria-invalid");
      showCount();
      setStatus(
        `Thank you, ${name}. Ama has your message and will reply soon.`,
        "success",
      );
    } catch (error) {
      console.error(error);
      // A whole sentence first, so the message makes sense even without the link
      setStatus(
        "Sorry, your message did not send. Everything you typed is still here, so you can try again. ",
        "error",
      );
      const backup = document.createElement("a");
      backup.href = whatsappLink(`Hello Ama,\n\n${message}`);
      backup.target = "_blank";
      backup.rel = "noopener noreferrer";
      backup.textContent = "Or send the same question to Ama on WhatsApp.";
      status.append(backup);
    } finally {
      setSending(false);
    }
  });
}
