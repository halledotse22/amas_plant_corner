/// <reference types="node" />
// jsdom ignores styles.css unless a test loads it. Tests that check whether a
// customer can see something load it with this, so a CSS rule that overrides
// `hidden` makes them fail.
import { readFileSync } from "node:fs";

export function addSiteStyles(): void {
  const style = document.createElement("style");
  style.textContent = readFileSync("styles.css", "utf8");
  document.head.append(style);
}
