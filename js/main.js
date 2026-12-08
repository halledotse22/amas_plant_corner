// The one script every page loads. Each feature has its own init function,
// which does nothing if its part of the page isn't there.

import { initNav } from "./nav.js";
import { initDisplayOptions } from "./display.js";
import { initShop } from "./shop.js";
import { initContactForm } from "./form.js";

// Lets CSS hide the no-JavaScript fallbacks once this script is running.
document.documentElement.classList.add("js");

// Run each feature on its own, so an error in one can't stop the others.
for (const init of [initDisplayOptions, initShop, initNav, initContactForm]) {
  try {
    init();
  } catch (error) {
    console.error(error);
  }
}
