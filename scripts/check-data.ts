// The rules a type cannot check, run over every product (contract section 5), so
// CI fails on a bad product before customers ever see it. Node runs this file
// directly: `npm run check:data`.
import { problemsInList } from "../js/data/checks.ts";
import { products } from "../js/data/products.ts";

const problems = problemsInList(products);

if (problems.length > 0) {
  for (const problem of problems) console.error(`- ${problem}`);
  // Throwing makes Node exit with an error, which is what fails the CI step
  throw new Error(
    `${problems.length} problem(s) in js/data/products.ts. Fix them before merging.`,
  );
}

console.log(`All ${products.length} products pass the data checks.`);
