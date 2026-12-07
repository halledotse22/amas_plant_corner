import { sendMessage } from "./send-message.js";

// One rule per field name. Each returns an error message, or "" if the
// answer is fine. Values are trimmed first, so spaces alone count as empty.
const rules = {
  name: (value) => (value === "" ? "Please enter your name." : ""),

  reply: (value) => {
    if (value === "") {
      return "Please enter a phone number or email, so Ama can reply.";
    }
    if (looksLikePhone(value) || looksLikeEmail(value)) {
      return "";
    }
    return "Enter a phone number like 024 400 0000, or an email like ama@example.com.";
  },

  message: (value) => (value === "" ? "Please type your question." : ""),
};

export function initContactForm() {
  const form = document.querySelector('[data-js="contact-form"]');
  if (!form) {
    return;
  }

  const status = form.querySelector('[data-js="contact-status"]');
  const submit = form.querySelector('button[type="submit"]');
  const submitText = submit.textContent;
  const whatsapp = document.querySelector('[data-js="contact-whatsapp"]');
  const whatsappHref = whatsapp?.href;
  let sending = false;

  form.hidden = false;

  // Once a field has been marked wrong, check it again as the customer
  // fixes it, so the error goes away as soon as it's right.
  form.addEventListener("input", (event) => {
    const field = event.target;
    if (field.getAttribute("aria-invalid") === "true") {
      check(field);
    }
  });

  form.addEventListener("submit", async (event) => {
    // Stay on the page. The old form reloaded it and put the customer's
    // name and phone number in the address bar.
    event.preventDefault();
    if (sending) {
      return; // a second click while sending does nothing
    }

    const fields = [...form.elements].filter((field) =>
      Object.hasOwn(rules, field.name),
    );
    const wrong = fields.filter((field) => !check(field));
    if (wrong.length > 0) {
      status.textContent =
        wrong.length === 1
          ? "Please check the box above."
          : "Please check the boxes above.";
      wrong[0].focus();
      return;
    }

    const data = new FormData(form);
    const name = data.get("name").trim();
    const question = data.get("message").trim();

    // aria-disabled instead of disabled: a disabled button drops keyboard
    // focus to the top of the page. The sending flag above blocks repeats.
    sending = true;
    submit.setAttribute("aria-disabled", "true");
    submit.textContent = "Sending…";
    status.textContent = "Sending your question…";

    try {
      await sendMessage(data);
      status.textContent = `Thank you, ${name}. Ama will reply soon.`;
      form.reset();
      if (whatsapp) {
        whatsapp.href = whatsappHref; // back to its usual message
      }
      for (const field of fields) {
        field.removeAttribute("aria-invalid");
      }
    } catch (error) {
      console.error(error);
      // Keep what they typed, and make the WhatsApp button above a real
      // backup: it now opens WhatsApp with their question already in it.
      if (whatsapp) {
        const chat = whatsappHref.split("?")[0]; // the link without its usual text
        const text = encodeURIComponent(`Hi Ama, this is ${name}. ${question}`);
        whatsapp.href = `${chat}?text=${text}`;
      }
      status.textContent =
        "Sorry, your question didn't send. Your answers are still here, so you can try again, or tap Chat with Ama on WhatsApp above: your question will already be typed in.";
    } finally {
      // Always ready for another try.
      sending = false;
      submit.removeAttribute("aria-disabled");
      submit.textContent = submitText;
    }
  });
}

// Shows or clears one field's error. Returns true if the answer is fine.
function check(field) {
  const message = rules[field.name](field.value.trim());
  const error = document.getElementById(`${field.id}-error`);
  field.setAttribute("aria-invalid", String(message !== ""));
  error.textContent = message;
  error.hidden = message === "";
  return message === "";
}

// 9 to 15 digits, allowing spaces, dashes, brackets and a leading +.
function looksLikePhone(value) {
  if (!/^\+?[\d\s()-]+$/.test(value)) {
    return false;
  }
  const digits = value.replace(/\D/g, "");
  return digits.length >= 9 && digits.length <= 15;
}

// Something@something.something, with no spaces.
function looksLikeEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
