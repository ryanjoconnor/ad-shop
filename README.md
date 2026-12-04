<img src="assets/hero.svg" width="100%" alt="Ad Shop: an ad agency run by agents, with me as the client. A LinkedIn ad drawn as a specification and marked with six rules it must pass: the hook fits before LinkedIn's see more; every claim is a line from the landing page; no price where the reader decides to read on; words kept clear of LinkedIn's own buttons; approved as these exact files, by hash; a draft until my yes is recorded.">

Ad Shop is the paid-ads operation I built for Superintelligent, LinkedIn first. It is set up the way a good agency is: a strategist, a copywriter, an art director, a producer, a reviewer who did not make the ad, and a media buyer, each an agent working from a written brief. I am the client. No stage starts from anything I have not kept, and no money moves without my yes, recorded in writing and checked by code.

> **Where it stands, 4 December 2026.** Every stage is built, from the brief to the launch tooling and the reporting. Nothing has launched yet, so there are no results to show: 21 ad texts are approved, their pictures are in art direction, and the first round is planned to start on 7 December 2026. This page describes the system, not its performance.

> **Published as a reference, not a package.** Ad Shop runs against our LinkedIn ad account, our CRM and an image service, so it will not run as-is. The [excerpts](excerpts/) run on their own with nothing installed: `npm test`, with Node 20 or later.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://github.com/ryanjoconnor/ad-shop/raw/main/assets/stats-dark.svg">
  <img src="assets/stats-light.svg" alt="6 stages, from the brief to the live campaign. 21 ad texts approved and locked so far. 26 rules, each from a real failure. 292 tests, required before every merge. 112 pull requests in 17 days." width="100%">
</picture>

<details>
<summary><b>The systems, and the rest of the numbers</b></summary>

| | |
|---|---|
| **Built** | 18 November to 4 December 2026: 114 commits through 112 pull requests, none merged until the tests passed |
| **Code** | About 11,500 lines of JavaScript on Node, and 3,700 more of tests: 292 tests in 28 files |
| **Systems** | LinkedIn's Marketing APIs (campaigns, ads, conversions, analytics, audiences), an image service limited to models with a commercial licence, headless Chromium for rendering, Google Sheets for my decisions, Google Analytics and HubSpot for results, Gmail for alerts |
| **So far** | 28 angles written and 15 put to me: 7 kept, 6 changed, 2 killed. 21 ad texts approved and locked. No finished ad approved yet, none launched, nothing spent on LinkedIn. Round 1 is 3 campaign groups and 5 ad sets, planned from 7 December |
| **Reviewers, calibrated** | The copy reviewer's latest run put the stronger ad first in 210 of 210 pairs and caught 15 of 15 planted failures. The ad reviewer's counted run caught 8 of 8 planted defects and passed 3 of 3 clean ads |
| **Research** | 98 competitor ads sorted by look, and 136 reference ads from 13 brands outside the category |

</details>

## The problem it solves

Superintelligent runs its marketing without a marketing hire. The strategy (who we sell to, how we position, the stories we tell) lives in CMO Office, and agents do the work. Paid ads are where that is riskiest: an agent that writes a claim the landing page does not make, quotes a price that changed last week, or switches a campaign on by itself is spending real money in public.

So Ad Shop is built like an agency with a demanding client. Every stage produces something I can look at, I make one of three calls on it (Keep, Change or Kill), and the next stage starts only from what I kept. What I approve is locked: the picture and the words are fingerprinted, and a launch refuses any ad that no longer matches. The rules that keep the work honest, from banned words to how a sale is counted, are code with their source attached, and each one traces back to something that went wrong: [the log](docs/rules-from-failures.md).

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://github.com/ryanjoconnor/ad-shop/raw/main/assets/stages-dark.svg">
  <img src="assets/stages-light.svg" alt="Six stages, each an agent in an agency role, each ending in a gate. 01 Message, the strategist: one angle per ad, checked against every lesson of the training; I approve the angles. 02 Copy, the copywriter: many ads per angle, each scored blind by three reviewers; I approve the words. 03 Art direction, the art director: a look for each ad, pictures drawn under a $5 cap; I pick the look. 04 Production, the producer: every LinkedIn size rendered, checked and fingerprinted; checked by script only. 05 Review, the reviewer: facts and prices checked again, then a reviewer who did not make it; I approve the exact files. 06 Launch, the media buyer: built on LinkedIn as drafts, live only on my written yes. What sold, counted as paid enrollments in our own CRM and never by LinkedIn's count, goes into the next brief." width="100%">
</picture>

1. **Message.** The strategist reads the live landing pages, every lesson of the training and buyers' own words, and writes the angles: one idea for each ad to carry. A second strategist scores them, and I keep, change or kill each one.
2. **Copy.** Copywriters write many complete ads from each angle I kept. A script drops any ad with a banned word, a named competitor, a claim the landing page does not make, a price that does not match the registration site, or a price where the reader decides to read on ([the word rules](excerpts/words.mjs)). Three blind reviews score the rest, and a shortlist reaches me.
3. **Art direction.** A look for each ad, found by studying the competition first (below). Pictures are drawn by image models under a $5 cap per ad, with every call a line in a ledger ([the ledger](excerpts/spend.mjs)). The words I approved are frozen; art direction cannot touch them.
4. **Production.** Every LinkedIn size rendered from HTML in a headless browser, checked for overflow, type too small for a phone and words under LinkedIn's own buttons, then fingerprinted. Every campaign, ad set and ad name, and every tracking link, comes from one function, so the results can be joined later ([the names](excerpts/naming.mjs)).
5. **Review.** Facts and prices checked again against the live sites, then a reviewer that did not make the ad and has just passed a test of planted defects. Then me, on the finished files.
6. **Launch.** Built on LinkedIn as drafts. A campaign goes live only when my yes is recorded in the repository and merged, and every check in the go-live gate passes ([the gate](excerpts/approval.mjs)).
7. **Learn.** Ads are judged on paid enrollments in our own CRM, never on LinkedIn's count, and what sold goes into the next brief. A morning email reaches me only when something is wrong.

[The full write-up, stage by stage](docs/how-it-works.md).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://github.com/ryanjoconnor/ad-shop/raw/main/assets/approval-dark.svg">
  <img src="assets/approval-light.svg" alt="Approved means these exact files. I approve an ad as two fingerprints: the sha256 of the picture and the sha256 of the words and link, recorded as Keep, Ryan, in the approval sheet. Changing one word, re-rendering one pixel or letting 30 days pass sends that ad back to review; the rest of the round still launches. The go-live gate: my yes is recorded with who, when, where and my words; merged to main and unchanged since; daily and total budget within what I approved; every ad still matches its approved files; everything was built and checked as a draft; a conversion is attached to every ad set. Then one campaign goes live: the ads, then the ad sets, the campaign group last." width="100%">
</picture>

## How a look is chosen

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://github.com/ryanjoconnor/ad-shop/raw/main/assets/audit-dark.svg">
  <img src="assets/audit-light.svg" alt="98 competitor ads, sorted by look; 52 show a person. One tile per ad: stock photo of people or a campus 30, talking-head video 22, branded type template 13, abstract AI imagery 9, report or dashboard mock-up 8, dark product promo card 6, one big statistic 5, flat corporate vector illustration 4, removed by LinkedIn before sorting 1. The open space: a light, calm, paper-coloured ground with one quiet accent. None of the 98 looks like that, and it is already our brand." width="100%">
</picture>

Before proposing any look, the art director read the newest ads of 13 competitors in LinkedIn's public Ad Library and sorted them. More than half show a person and almost all sit on a dark or saturated ground; none sits on a light, calm, paper-coloured ground with one quiet accent. That gap is already our brand, so it became the brief. From there the look is built the way an agency builds one: reference ads from outside the category, a few territories, then a pilot on a single ad before any other is drawn. The chart shows counts only; no competitor or ad is reproduced here.

## What it will never do

- Go live, raise a budget or start a new round without my yes.
- Launch an ad that has changed since I approved it, by one word or one pixel.
- Name a competitor, lead with price, or make a claim the landing page does not make.
- Draw a person with AI.
- Count LinkedIn's own conversions as results.
- Guess. A result that matches no ad goes to "unattributed", and a failed data pull never falls back to an old export.

## Design choices that carry over to other systems

- **Approve files, not ideas.** A yes is attached to a fingerprint, so it cannot drift onto something else.
- **Draft first, live last.** Build everything in a state that cannot spend, check it there, then switch on one thing.
- **A recorded yes, checked by code.** The go-ahead is data with a name, a time and the client's own words, and the launch reads it.
- **Test the reviewer before you trust it.** A reviewer that has not just caught planted defects does not get to pass anything.
- **Rules carry their source.** Each banned word and each check names the date and the case it came from, so anyone can see why it is there and argue with it.
- **Your numbers, not the platform's.** An ad platform's conversion count is a claim. A paid order in your own system is a result.
- **One name for everything.** Build every name in one place and every number joins.

## Where it fits

Ad Shop is one part of CMO Office, the marketing strategy and agent team I run for Superintelligent, and takes its audiences, positioning and storylines from there. The people it brings in meet the other systems in this series: an enquiry through the website form gets a reply from [Front Desk](https://github.com/ryanjoconnor/front-desk), and if it came from a personal address, [Name Tag](https://github.com/ryanjoconnor/name-tag) has found the person's employer first.

## How I built it

I am not an engineer by training. I designed Ad Shop, set every rule in it and make every call as its client, and Claude Code wrote the code under that direction, starting on 18 November 2026. Each rule traces back to a real case: [the dated log](docs/rules-from-failures.md) has all of them.

[The excerpts](excerpts/) are lightly edited copies of the production code: competitors are replaced with invented ones and our own domains with example ones. The logic is unchanged.

The graphics on this page are drawn by code as well, so they rebuild when the numbers change: [graphics/](graphics/).
