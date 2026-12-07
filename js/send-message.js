// Feature 1: the ONLY file that talks to the form service.
//
// PLACEHOLDER: this does not send the question anywhere yet. It waits a
// moment, as a real send would, then says so in the Console.
// Replace it with a real form service (or Ama's choice) before develop is
// merged into main, so customers' questions actually reach her.
//
// To test the error path, open the page with ?send=fail in the address,
// for example http://localhost:5173/?send=fail#ask-ama. Customers never
// see that address, so nothing they type can make their question fail.

// form.js calls sendMessage(formData). The placeholder doesn't need the
// data, so it doesn't take it; the real service will.
export async function sendMessage() {
  await new Promise((resolve) => setTimeout(resolve, 800));

  const params = new URLSearchParams(window.location.search);
  if (params.get("send") === "fail") {
    throw new Error("Test failure (?send=fail): the question was not sent.");
  }

  // No names or phone numbers in the Console: only that it happened.
  console.info("[placeholder] Question received, but not sent anywhere yet.");
}
