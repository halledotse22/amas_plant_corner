// Entry point: imports each feature and calls its init function.
// Each init function returns early when its elements are not on the page.
import { initNav } from "./nav.js";

document.documentElement.classList.add("js");

initNav();
