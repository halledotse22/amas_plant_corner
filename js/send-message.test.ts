import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from "@jest/globals";
import { sendMessage } from "./send-message.ts";

beforeEach(() => {
  jest.useFakeTimers();
  window.history.replaceState(null, "", "/");
});

afterEach(() => {
  jest.useRealTimers();
});

describe("sendMessage, the placeholder until a form service is chosen", () => {
  test("takes a moment, as a real send would", async () => {
    let done = false;
    const sending = sendMessage(new FormData()).then(() => {
      done = true;
    });

    await jest.advanceTimersByTimeAsync(999);
    expect(done).toBe(false);

    await jest.advanceTimersByTimeAsync(1);
    await sending;
    expect(done).toBe(true);
  });

  test("fails when the address has ?send=fail, so the failure message can be tried", async () => {
    window.history.replaceState(null, "", "/?send=fail");

    const sending = sendMessage(new FormData());
    const failed = expect(sending).rejects.toThrow("the message was not sent");
    await jest.advanceTimersByTimeAsync(1000);

    await failed;
  });
});
