// Jest runs the tests (npm test). ts-jest compiles each TypeScript file and
// type-checks it first, so a test with a type error fails instead of running.
// jsdom gives the tests a document, like a browser tab with no screen.
import { createDefaultPreset } from "ts-jest";

/** @type {import("jest").Config} */
export default {
  ...createDefaultPreset({
    tsconfig: "tsconfig.jest.json",
    // Jest runs the tests as CommonJS, which has no import.meta. js/send-message.ts
    // reads import.meta.env.DEV, so in tests it becomes { env: { DEV: false } },
    // as on the built site, and TypeScript's message about it (1343) is skipped.
    diagnostics: { ignoreCodes: [1343] },
    astTransformers: {
      before: [
        {
          path: "ts-jest-mock-import-meta",
          options: { metaObjectReplacement: { env: { DEV: false } } },
        },
      ],
    },
  }),
  testEnvironment: "jsdom",
};
