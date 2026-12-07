// Feature 1: the ONLY file that talks to the form service.
//
// PLACEHOLDER: this does not send the message anywhere yet. It waits a
// moment, as a real send would, then logs the message to the Console.
//
// To test the error path, put "test-fail" anywhere in the question.

export async function sendMessage(formData) {
  await new Promise((resolve) => setTimeout(resolve, 800));

  const message = String(formData.get("message") ?? "");
  if (message.toLowerCase().includes("test-fail")) {
    throw new Error("Test failure: the question was not sent.");
  }

  console.info(
    "[placeholder] Not sent anywhere yet:",
    Object.fromEntries(formData),
  );
}
