# Every rule came from a real case

Ad Shop was not designed up front and then built. Each stage was built, tried on real work, and corrected the day something went wrong, whether a test, a vendor or I caught it. This is that log, oldest first: 26 dated cases, then five more found along the way. Customer details, account ids and budgets are left out; the dates and the rules are real.

Rules marked **(in code)** are enforced by the program itself. The rest live in the written briefs each stage works from.

---

**18 November. Screenshots failed in CI.**
The test runner's shared memory is 64 MB, too small for a headless browser rendering ads.
*Rule now:* Chromium is told not to use shared memory, and runs with a fresh page context per ad and one retry in a fresh browser **(in code)**.

**18 November. A tool was judged "not connected".**
Clay looked unavailable because it was checked through a directory connector rather than its own API.
*Rule now:* a tool is ready when its API key exists, and work goes through the vendor's own API.

**18 November. The CRM dropped the attribution fields.**
HubSpot's forms API silently discarded 20 tracking fields that were not on the form, so an enquiry arrived with no record of the ad that brought it.
*Rule now:* every attribution field is a hidden field on the form, proven by a test enquiry two days later.

**18 November. The site's cookie kept no `utm_term`.**
A sale could be traced to a campaign but not to the ad set inside it.
*Rule now:* the site's cookie must keep all five UTMs, and every tracking link carries all five, built by one function **(the link is in code: [naming.mjs](../excerpts/naming.mjs))**.

**18 November. Competitor research from the cloud was blocked.**
Reading LinkedIn's public Ad Library from a server got refused and rate-limited.
*Rule now:* research runs in a browser on my own machine, one page at a time.

**19 November. The buyer figures were wrong.**
They came from scripts kept outside the repository, and overstated how many seats were bought by teams rather than individuals.
*Rule now:* buyer figures come from a read-only, tested script in the repository, which also refuses to write any output that contains an email address or a long id **(in code)**.

**19 November. The company list had junk in it.**
A hand review of the list of past-buyer companies found placeholders, people's own names entered as companies, a placeholder domain and wrong LinkedIn pages.
*Rule now:* fixed exclusion lists, so every re-run drops the same rows **(in code)**.

**19 November. The notes were stale within a day.**
Working notes outside the repository already disagreed with the code.
*Rule now:* the repository wins over any note, and nothing merges until the tests pass, a rule enforced for admins too **(in code)**.

**19 November. A connector setting vanished.**
A LinkedIn connector entry added while the Claude app was running was silently dropped.
*Rule now:* that entry is written only with the app closed.

**20 November, then 23 November. Angles checked against summaries.**
The first review of the messaging checked what the training teaches against summaries of it. Reading the actual lessons later contradicted one angle, put another on hold and corrected eight more.
*Rule now:* every lesson of a training is read end to end before any angle is written.

**20 November. Money spent before anyone counted it.**
$11.80 went on AI pictures before any spend ledger existed.
*Rule now:* every call to the image service is a line in a ledger, and a batch runs only if it fits the run's limit, a $5 cap per ad and the credit left, minus a margin **(in code: [spend.mjs](../excerpts/spend.mjs))**.

**20 November. The image models did what they were told not to.**
In a comparison of image models, one drew a "15" into a picture despite a no-text instruction, and another added a man nobody asked for.
*Rule now:* no AI-drawn people, ever. Every picture prompt ends with a no-text, no-faces sentence, a check rejects people words in an art direction **(in code)**, and every picture is looked at before it is used.

**20 November. The reviewer could not tell good from bad.**
In the first calibration of the copy reviewer, it scored a strong ad below our own fill-in template.
*Rule now:* no shortlist reaches me unless the reviewer has passed a calibration run on its current instructions **(in code)**.

**23 November, then 30 November. My review page opened on one account only.**
The hosted page I reviewed ads on was tied to the Claude account that published it, and I work across two accounts and with other people.
*Rule now:* I decide everything, at every stage, in one Google Sheet that both my accounts can open.

**30 November, then 1 December. The reviewer's answer key was wrong.**
The test set for the ad reviewer is a mix of clean ads and ads with planted defects. In one run, two items shared words and pictures; in the next, a "clean" item was flawed and the answer key named the wrong owner.
*Rule now:* no two items may draw on the same ad, a flawed run does not count, and only a passing run on the current checklist opens the gate **(in code)**.

**30 November. The audience was frozen.**
The list of past-buyer companies uploaded to LinkedIn on 19 November never changed, so companies that bought later were missing from the team ads.
*Rule now:* the list streams to LinkedIn daily, and is re-sent in full every 30 days or when LinkedIn expires it **(in code)**.

**30 November and 1 December. The first drafts on LinkedIn.**
Building paused test drafts through LinkedIn's API found four problems: creation was refused until the ad account was added to the developer app; an ad on the company page needs an image the page owns; attaching a conversion was refused with a 404, cause still unknown; and ads created inline came back with an empty id.
*Rule now:* images are uploaded as the page, the id is read from the response body or the ad is found by name, conversions are attached by hand, and the go-live command refuses any ad set with no conversion attached **(in code: [approval.mjs](../excerpts/approval.mjs))**.

**1 December. A smaller sign-in would have cut a permission.**
A LinkedIn sign-in with fewer permissions would have cancelled the one that lets the daily audience job write.
*Rule now:* that job stops with a distinct error when the permission is missing, and its schedule is installed only after one real run succeeds **(in code)**.

**1 December. An ad led with price.**
I killed one ad and sent another back: "I never want to lead with price."
*Rule now:* no price or payment term on the picture, in the headline or description, or in the first sentence, and words that sell the cheap option fail anywhere. The same check runs on the brief, one stage earlier, before any copy is written **(in code: [words.mjs](../excerpts/words.mjs))**.

**1 December. Tabs named for the process, not the content.**
The approval sheet's tabs were called batches, which told me nothing about what was in them.
*Rule now:* every tab is named for what it holds **(in code)**.

**2 December. The copy read like another basic AI course.**
I rejected most of the December copy. The cause was in Ad Shop's own rules: only the basic lessons could be used, and lines from the website were rewritten rather than used.
*Rule now:* a fact may come from any lesson at any level, labelled as such, and a website line runs word for word **(the word-for-word check is in code)**.

**3 December. Too advanced, and in the wrong voice.**
Six of nine ads for the introductory training drew on advanced lessons. I added nine rules, among them: write to the reader's level; "training", never "program" or "course"; "AI system", never "helpers"; nobody masters AI; never sell the credential; no week numbers or "curriculum"; at most one quote from a lesson.
*Rule now:* the word rules are checked by script and the rest by the reviewers **(partly in code: [words.mjs](../excerpts/words.mjs))**.

**3 December. The ad for both trainings did not work.**
I rejected it outright.
*Rule now:* it was replaced, and the pitch for both trainings together now goes to people who buy for a team.

**4 December. A look with no method behind it.**
The first visual style was made before the strategy existed and was never approved, and a style shootout that followed had no method either.
*Rule now:* the look is found the way an agency finds one: an audit of what competitors run, boards of reference ads from outside the category, a few territories, then a pilot on a single ad before any other.

**4 December. Too many ad sets to learn from.**
Eight ad sets on the first round's budget would each have been too thin to read a result from.
*Rule now:* five ad sets, with audiences that get the same pitch merged.

**4 December. The accent colour as text.**
A pilot picture set words in the brand's accent colour.
*Rule now:* emphasis on a picture is a yellow highlighter behind the words.

## Found along the way

**Email traffic counted as ad traffic.** Newsletter and email links carry UTMs too, and looked like ads in the results. *Rule now:* only UTMs shaped like an ad's name are counted **(in code)**.

**Sessions on the wrong day.** Google Analytics reports in our time zone and LinkedIn in UTC. *Rule now:* the tracking check matches by name, not by date **(in code)**.

**A square picture cropped to a band.** Cropping a square picture to LinkedIn's wide shape kept only the middle 44%. *Rule now:* each shape is drawn on its own **(in code)**.

**Banding after upload.** LinkedIn re-compresses images, and smooth areas show bands. *Rule now:* every ad is also previewed as a recompressed JPEG, the way LinkedIn will show it **(in code)**.

**A pasted key, wrapped or cut short.** Twice, an API key was pasted wrapped across lines or cut short. *Rule now:* a key is cleaned and checked when saved, and only its length is ever shown **(in code)**.
