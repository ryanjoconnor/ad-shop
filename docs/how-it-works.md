# How Ad Shop works

The detail behind [the overview](../README.md): the six stages one at a time, then the LinkedIn integration, how results are measured, and the guards around money.

Each stage is a role you would find at an agency, and each role is a written brief an agent works from. Every stage hands its output to the next as files in the repository, and every decision I make is recorded there too, so the state of any ad can be read from the repository alone.

## The six stages

### 1. Message: the strategist

Reads the live landing pages, every lesson of the training being advertised, end to end, and buyers' own words, and writes one messaging framework per training: a set of angles, each a single idea an ad can carry, with a control and a challenger angle for each ad set. A second strategist who did not write them scores every angle on nine criteria, and the stricter score stands. A script also checks that no angle's proposition sells the price ([the check](../excerpts/words.mjs), `propositionPriceHits`).

**My call:** Keep, Change or Kill on each angle.

### 2. Copy: the copywriter

Writes many complete ads from each approved angle, each in one of six named techniques (such as the buyer's own symptoms, or a number set against a number). Each ad is an intro, the words on the picture, a headline, a description and a button, and every claim in it names the landing-page line it rests on.

Then three gates, in order:

1. **A script.** Banned words, punctuation, a named competitor, syllabus voice, a price where the reader decides to read on, lengths, and every claim, price, date and quote checked word for word against the landing page, the registration site and our quote file. A set that fails is dropped before anyone reads it ([the word rules](../excerpts/words.mjs)).
2. **Three blind reviews.** Each pass sees the ads in its own shuffled order, without the writer, the technique or the notes, and scores seven measures out of 35, with 13 ways to fail outright. The script recomputes every total.
3. **A shortlist.** An ad needs a median of at least 24 of 35 and no outright fail in any pass, with at most two ads per technique and five in all. The shortlist will not build unless the reviewer has passed a calibration run on its current instructions.

**My call:** which ads to keep. The 21 I approved were locked on 4 December 2026.

### 3. Art direction: the art director

Finds a look for each approved ad, the way an agency would: an audit of what competitors run, boards of reference ads from outside the category, a few territories, then a pilot on one ad. For each ad it writes a one-line proposition, three visual ideas, six to eight directions and a wild card, draws square explorations with an image model, and brings me two finalists. The approved words are frozen: art direction cannot edit them.

Every call to the image service is a line in a ledger, and a batch runs only if it fits the run's limit, a $5 cap per ad and the credit left ([the ledger](../excerpts/spend.mjs)). Only image models with a commercial licence are allowed, none is ever called from CI, and no picture shows an AI-drawn person.

**My call:** I pick the look.

### 4. Production: the producer

Renders every ad to LinkedIn's exact pixel sizes. Each layout is an HTML template; the words are filled in, the brand's fonts and colours are embedded, and a fitting script shrinks a headline in small steps until nothing overflows and no word sits alone on the last line. A headless Chromium takes the picture.

Every file is then checked: fit, a lone last word, words inside the zones LinkedIn covers with its own buttons, type too small to read on a phone, a picture upscaled too far, file size, an ad name that does not parse, and the word rules again. Each file's sha256 goes into a manifest.

**No call from me.** Production is checked by script only.

### 5. Review: the reviewer

Checks the facts and prices again against the live sites, frames each ad in a LinkedIn feed as a phone would show it, recompressed, and then hands it to a reviewer who did not make it. That reviewer is new every round, and must first pass a test set with eight kinds of planted defect and at least two clean ads, catching every defect by kind and passing every clean ad. Only ads that pass every check reach me.

**My call:** Keep, Change or Kill on the finished ad. A Keep records the sha256 of every file and of the words and link ([the hash check](../excerpts/approval.mjs)).

### 6. Launch: the media buyer

Builds the round on LinkedIn from a launch plan in the repository, in three steps: a dry run that writes nothing, then everything made as drafts, then one campaign group switched on. The last step needs my go-ahead, recorded in the plan with who, when, where and my words, and merged to the main branch. The gate then checks that every ad still matches the files I approved, that the budget is within what I approved, that everything was built and checked as a draft, and that every ad set has a conversion attached. Then the ads go live, then the ad sets, the campaign group last ([the gate](../excerpts/approval.mjs)).

**My call:** I say go, in writing. Pausing a single ad that breaks a rule is the only change the media buyer may make without me.

## How I decide

Every decision, at every stage, is made in one Google Sheet: one tab per batch, at most about twelve cards, and three answers, Keep, Change or Kill, with a note. A Change goes back to the stage that owns the miss. The sheet is read back into the repository, so the record of what I approved sits next to the files it approved.

## LinkedIn

- **The API.** LinkedIn's Marketing APIs at a pinned version, with retries and backoff when LinkedIn is busy. Advertising, conversions and matched audiences are approved for the account.
- **Everything starts as a draft.** Campaign groups, campaigns and ads are created as drafts. Ads are dark posts on the company page, never shown on its feed, and creating one is safe to repeat: an ad that already exists by name is found, not made twice.
- **Targeting.** Every ad set is limited to its region and language, excludes our own staff, and has LinkedIn's audience expansion and partner network switched off.
- **Audiences.** The list of past-buyer companies streams to LinkedIn every morning, in batches, and is re-sent in full every 30 days.
- **Test drafts.** API access was proven with drafts labelled "test only, never live", scheduled months out as a second guard, then archived.

## Measuring

- **Our numbers, not LinkedIn's.** An ad is judged on paid enrollments in our own CRM, joined to the ad by the UTMs on its link. LinkedIn's conversion count is shown only to check that tracking works. Revenue is money received, less refunds.
- **One name, joined everywhere.** The campaign, ad set and ad names are built by [one function](../excerpts/naming.mjs) and carried in the link, so LinkedIn's spend, the site's sessions and the CRM's enrollments join on the same three names. A result that matches no ad goes to "unattributed", never to the nearest-looking ad.
- **Honest about volume.** Each question waits until there is enough data to answer it: is it running and tracked (day 3), does it get attention (3,000 impressions), is it reaching the right people ($300 spent), does it sell (four weeks plus 14 days).
- **Keep or stop.** The bar is a cost per paid enrollment set in the marketing strategy: under it an ad keeps running and I am asked for more budget, in a middle band the weaker ads are swapped, above it the ad stops. December and January are learning rounds, so nothing stops for cost before the mid-February review. An ad set always keeps at least two live ads.
- **A quiet morning email.** A daily job joins the three sources and emails me only when something is wrong: an ad set over its daily budget, an ad rejected or not delivering, clicks with no sessions, an enrollment that matches no ad, an ad name that does not parse, or a pull that failed. It never changes anything, and says so. It is written and tested, and switched on when I say so.

## Guards

- Nothing goes live without my yes, recorded in the repository and merged to main. The yes names the campaign, the daily amount and the total.
- Approval is of exact files: change one word or one pixel and that ad goes back to review. An approval lapses after 30 days if the ad never launched.
- A mismatched ad stops that ad, never the whole round.
- A ledger line for every AI picture, a cap per ad, and no image calls from CI.
- Every claim traced to a line on the landing page, every price and date checked against the registration site, at copy and again at review.
- No AI-drawn people.
- Nothing merges to main until the tests pass, for admins too.
- Keys are never committed or printed.

## What it would take to run elsewhere

A LinkedIn ad account with Marketing API access, a CRM that records paid orders with the UTMs they arrived with, an image service account, and a Google Sheet for the client's decisions. The pieces that are specific to us are the word rules, the brand, the strategy each stage reads, and the briefs themselves; the structure, the gates and the measurement carry over as they are.
