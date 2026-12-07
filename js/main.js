// Entry point: imports each feature and calls its init function.
// Each init function returns early when its elements are not on the page.
import { initDisplayOptions } from "./display.js";

document.documentElement.classList.add("js");

// The js class has already hidden the no-JavaScript fallbacks, so one
// feature's error must not stop the others from starting.
for (const init of [initDisplayOptions]) {
  try {
    init();
  } catch (error) {
    console.error(error);
  }
}
