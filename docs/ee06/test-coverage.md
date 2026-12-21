# EE-06 What my tests protect, and what they don't

**Scope:** Halle's parts of the site, 95 tests (`npm test`).

**Checked:** I broke Halle's code on purpose 21 ways. Every break made a test fail.

## Protected

- **Care tips:** every guide shows, with its title, Light, Water and Watch out for.
- **"From" prices:** always the cheapest item Ama has. Sold or withdrawn items never count.
- **In season now:** shows in-season plants that are in stock, and hides itself when there are none.
- **Stock labels:** In stock, Out of stock, Back in [month] and hidden, in the contract's order, using Accra's month.
- **Data checks:** bad prices, blank text, wrong counts, duplicate ids.
- **Dim, the phone menu, Ask about this:** each works as described in its file.
- **Older phones:** the care guides and "From" prices still show without `Object.hasOwn`.

## Not protected

- **Other older-phone gaps:** only `Object.hasOwn` is tested, and nothing runs on a real old phone.
- **Shop and message form:** still empty on older phones. Halle's tests cover them.
- **Silent failures:** a broken feature still shows no message to the customer.
- **Ama finding out:** errors stay on the customer's phone.
- **Offer banner:** its code can't be reached by a test.
- **Looks and layout:** a CSS change could hide a section and every test would pass.
- **The shop sending you to the home page for Ask about this.**
- **Out-of-stock items setting the "From" price:** unclear if intended, so a question for Halle.
- **Stale pages:** a page left open doesn't update until reloaded.
