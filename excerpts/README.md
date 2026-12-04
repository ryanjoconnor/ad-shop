# The excerpts

Four pieces of Ad Shop's production code, each with the tests that guard it. They need nothing installed: Node 20 or later, then `npm test` from the top of the repo. 31 tests, all offline.

| File | What it decides | Why it exists |
|---|---|---|
| [words.mjs](words.mjs) | Whether a piece of ad copy may go to a reviewer at all: banned words, punctuation, a named competitor, syllabus voice, and a price or a way to pay in the place a reader decides to read on | I killed one ad and sent another back for leading with price, and rejected a set of copy that talked about the training like a course catalogue |
| [approval.mjs](approval.mjs) | Whether an ad is still, byte for byte, what I approved, and whether a campaign may go live | Money should move only on my recorded yes, and only for the exact files I said yes to |
| [naming.mjs](naming.mjs) | The name of every campaign, ad set and ad, and the tracking link that carries them | Every result is joined on those names, so a typo would file a sale under no ad, or the wrong one |
| [spend.mjs](spend.mjs) | Whether a batch of AI pictures may run: the run's limit, the $5 cap per ad and the credit left | $11.80 went on pictures before any ledger existed |

## What is edited

These are copies of the production code, not rewrites, and the logic is unchanged. What differs:

- Our domains are replaced with `company.example`, and the conversion id in the tests with an invented one.
- In `words.mjs` the competitor list is replaced with made-up names, internal product codes and retired product names are taken out of the banned words, and the checks that read files (prices and dates against the registration site, quotes, claims against the landing page) are left out. `lintWords` at the end is added so the checks that remain run together, in production's order.
- In `approval.mjs` LinkedIn's button labels are inlined; in production they sit in a file beside our audience ids.
- In `spend.mjs` and `naming.mjs` the file handling and the command line are left out.
- Budgets in the tests are test numbers.

Two tests were written for this excerpt, where production covers the same rule inside a larger test; each is marked "Added for this excerpt".

Each test says, in a `GUARDS:` comment, the real failure it exists to catch. If nobody can say what a test guards, it goes.

## What is not here

Everything that touches a real system or a real customer: the LinkedIn client, the image service, the renderer, the approval sheet, the reporting jobs, the agent briefs and the strategy they read. The [design write-up](../docs/how-it-works.md) covers those, and [the failure log](../docs/rules-from-failures.md) covers why each rule exists.
