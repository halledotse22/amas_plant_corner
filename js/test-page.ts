/// <reference types="node" />
// Parts of the real site for tests, read from the files themselves, so a test
// breaks when the page and the code stop matching.
import { readFileSync } from "node:fs";

// jsdom ignores styles.css unless a test loads it. Tests that check whether a
// customer can see something load it, so a CSS rule that overrides `hidden`
// makes them fail.
export function addSiteStyles(): void {
  const style = document.createElement("style");
  style.textContent = readFileSync("styles.css", "utf8");
  document.head.append(style);
}

// One part of index.html, as it is on the home page
export function homePagePart(selector: string): string {
  const page = new DOMParser().parseFromString(
    readFileSync("index.html", "utf8"),
    "text/html",
  );
  const part = page.querySelector(selector);
  if (!part) throw new Error(`index.html has no ${selector}`);
  return part.outerHTML;
}
