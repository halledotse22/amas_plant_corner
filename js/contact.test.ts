import { describe, expect, test } from "@jest/globals";
import { whatsappLink } from "./contact.ts";

describe("whatsappLink", () => {
  test("opens a chat with Ama's number", () => {
    expect(whatsappLink("Hi").startsWith("https://wa.me/233244000000?")).toBe(
      true,
    );
  });

  test("carries the whole message, even with spaces, new lines and symbols", () => {
    const message = "Hello Ama,\n\nPots & soil: 50% off? Ask #1";
    const text = new URL(whatsappLink(message)).searchParams.get("text");

    expect(text).toBe(message);
  });
});
