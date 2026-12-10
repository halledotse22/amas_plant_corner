import { sendMessage } from "./send-message.js";

const WHATSAPP_NUMBER = "233244000000";
const MIN_QUESTION_LENGTH = 10;
const MAX_QUESTION_LENGTH = 500; // matches maxlength on the textarea

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_CHARACTERS = /^\+?[\d\s()-]+$/;

function isPhone(value) {
  if (!PHONE_CHARACTERS.test(value)) return false;
  const digits = value.replace(/\D/g, "").length;
  return digits >= 9 && digits <= 15;
}

// Each rule gets the trimmed value and returns an error message, or "" when it is fine
const rules = {
  name(value) {
    return value ? "" : "Enter your name, so Ama knows who to reply to.";
  },
  reply(value) {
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
  message(value) {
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

// How the status message names each field, in page order
const fieldNames = {
  name: "your name",
  reply: "your phone number or email",
  message: "your question",
};

// ["a"] -> "a", ["a", "b"] -> "a and b", ["a", "b", "c"] -> "a, b, and c".
// The comma before "and" keeps "phone number or email" from running into the next name.
function joinNames(names) {
  if (names.length <= 2) return names.join(" and ");
  return `${names.slice(0, -1).join(", ")}, and ${names.at(-1)}`;
}

// Empty fields need to be provided; filled but wrong ones need checking.
// For example "provide your name, then check your question".
function whatToFix(wrong) {
  const namesOf = (list) =>
    joinNames(list.map((field) => fieldNames[field.name]));
  const empty = wrong.filter((field) => !field.value.trim());
  const filled = wrong.filter((field) => field.value.trim());
  const parts = [];
  if (empty.length > 0) parts.push(`provide ${namesOf(empty)}`);
  if (filled.length > 0) parts.push(`check ${namesOf(filled)}`);
  return parts.join(", then ");
}

function whatsappLink(message) {
  const text = `Hello Ama,\n\n${message}`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

export function initContactForm() {
  const form = document.querySelector('[data-js="contact-form"]');
  if (!form) return;

  const status = form.querySelector('[data-js="contact-status"]');
  const submit = form.querySelector('[type="submit"]');
  const question = form.querySelector('[data-js="contact-message"]');
  const count = form.querySelector('[data-js="contact-count"]');
  const submitLabel = submit.textContent.trim();
  const fields = [...form.elements].filter((field) =>
    Object.hasOwn(rules, field.name),
  );
  let sending = false;

  function showError(field, message) {
    const error = document.getElementById(`${field.id}-error`);
    field.setAttribute("aria-invalid", String(Boolean(message)));
    error.textContent = message;
    error.hidden = !message;
  }

  function check(field) {
    const message = rules[field.name](field.value.trim());
    showError(field, message);
    return !message;
  }

  function setStatus(message, tone) {
    status.textContent = message;
    status.dataset.tone = tone;
  }

  // Looks unavailable while sending or while a field is empty. aria-disabled, not disabled:
  // the button keeps focus, and a click still runs the checks, so it says what is missing.
  function updateSubmit() {
    const empty = fields.some((field) => !field.value.trim());
    submit.setAttribute("aria-disabled", String(sending || empty));
  }

  function setSending(isSending) {
    sending = isSending;
    submit.dataset.sending = String(isSending);
    submit.textContent = isSending ? "Sending..." : submitLabel;
    updateSubmit();
  }

  function showCount() {
    count.textContent = `${question.value.length} / ${MAX_QUESTION_LENGTH}`;
  }

  form.hidden = false;
  count.hidden = false;
  showCount();
  updateSubmit();

  // A field already marked wrong is checked again as it is fixed, so the error clears straight away
  form.addEventListener("input", (event) => {
    if (event.target.getAttribute("aria-invalid") === "true") {
      check(event.target);
    }
    showCount();
    updateSubmit();
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending) return;

    const wrong = fields.filter((field) => !check(field));
    if (wrong.length > 0) {
      setStatus(`Please ${whatToFix(wrong)} before sending.`, "error");
      wrong[0].focus();
      return;
    }

    const data = new FormData(form);
    const name = String(data.get("name")).trim();
    const message = String(data.get("message")).trim();

    setSending(true);
    setStatus("Sending your message...", "sending");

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
      setStatus(
        "Sorry, your message did not send. Everything you typed is still here, so you can try again, or ",
        "error",
      );
      const backup = document.createElement("a");
      backup.href = whatsappLink(message);
      backup.target = "_blank";
      backup.rel = "noopener noreferrer";
      backup.textContent = "send the same question on WhatsApp";
      status.append(backup, ".");
    } finally {
      setSending(false);
    }
  });
}
