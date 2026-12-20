// The one script every page loads. Each feature has its own init function,
// which does nothing if its part of the page isn't there.

import { initNav } from "./nav.ts";
import { initDisplayOptions } from "./display.ts";
import { initShop } from "./shop.ts";
import { initCareTips } from "./care-tips.ts";
import { initInSeason } from "./in-season.ts";
import { initContactForm } from "./form.ts";
import { initAskAbout } from "./ask-about.ts";
import { initEasyCare } from "./easy-care.ts";
import { initFromPrices } from "./from-prices.ts";

// Lets CSS hide the no-JavaScript fallbacks once this script is running.
document.documentElement.classList.add("js");

// Run each feature on its own, so an error in one can't stop the others.
for (const init of [
  initDisplayOptions,
  initShop,
  initInSeason,
  initCareTips,
  initNav,
  initContactForm,
  initAskAbout,
  initEasyCare,
  initFromPrices,
]) {
  try {
    init();
  } catch (error) {
    console.error(error);
  }
}
