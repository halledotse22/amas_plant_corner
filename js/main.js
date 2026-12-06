// Entry point for both pages: imports each feature and calls its init function.
// Each init function returns early when its elements are not on the page.
import { initShop } from "./shop.js";

document.documentElement.classList.add("js");

initShop();
