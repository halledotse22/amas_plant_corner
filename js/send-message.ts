// Feature 1: the ONLY file that talks to the form service.
// Placeholder until we choose a service: it waits as a real send would and
// sends nothing. Add ?send=fail to the address to try the failure message.

const FAKE_DELAY_MS = 1000;

export async function sendMessage(formData: FormData): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, FAKE_DELAY_MS));

  if (new URLSearchParams(window.location.search).get("send") === "fail") {
    throw new Error("Placeholder failure: the message was not sent.");
  }

  // Only while developing (npm start): Vite removes this from the built site
  if (import.meta.env.DEV) {
    console.info("[placeholder] Not sent anywhere yet:", [...formData.keys()]);
  }
}
