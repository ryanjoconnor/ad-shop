// Tests from Ad Shop's suite for the word rules, run through lintWords instead of
// production's lintSet (which also reads the landing page, prices and quotes).
// Competitors are made up and prices are test numbers. Run from the top of the
// repo: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { lintWords, piecesOf, pricesIn, hookOf, propositionPriceHits } from "./words.mjs";

const ctx = { program: "catchup", funnelStage: "cold" };

const clean = {
  primary_text: "Your company bought Copilot. Nobody showed you what to build on your own work.",
  image_words: { lead: "Copilot on your laptop.", support: "", button: "See the training" },
  ad_headline: "Four weeks of doing, not watching",
  description: "",
  cta_button: "Learn more",
  claims: [{ claim: "four weeks, doing", page_line: "Four weeks of doing, not watching." }],
};
const rules = (r) => r.errors.map((e) => e.rule);

test("a clean set passes", () => {
  // GUARDS: rules so broad that plain, specific copy cannot get through.
  const r = lintWords(clean, ctx);
  assert.deepEqual(r.errors, []);
  assert.equal(r.pass, true);
});

test("banned words fail in every piece", () => {
  // GUARDS: the category's stock phrases, and the words Ryan ruled out on
  // 3 December 2026 ("training", never "program" or "course"; nobody masters
  // AI; never sell the credential), reaching a reviewer, let alone a buyer.
  for (const [word, piece] of [["upskill", "primary_text"], ["Unlock", "ad_headline"], ["leveraging", "primary_text"], ["game changer", "ad_headline"], ["AI readiness", "primary_text"], ["worth", "primary_text"], ["future-proof", "ad_headline"], ["program", "primary_text"], ["course", "primary_text"], ["helpers", "primary_text"], ["mastered", "primary_text"], ["mastery", "ad_headline"], ["credential", "primary_text"], ["certificate", "ad_headline"]]) {
    const set = piece === "ad_headline" ? { ...clean, ad_headline: `A ${word} line` } : { ...clean, primary_text: `A ${word} line.` };
    assert.ok(rules(lintWords(set, ctx)).includes("banned_word"), word);
  }
});

test("buyer-language words fail on the picture and in headlines, warn in the intro", () => {
  // GUARDS: our own vocabulary ("transformation", "framework") in the places a
  // buyer reads first, where it reads as a vendor talking.
  const head = lintWords({ ...clean, ad_headline: "Your transformation, in six weeks" }, ctx);
  assert.ok(rules(head).includes("banned_word"));
  const pic = lintWords({ ...clean, image_words: { lead: "A framework for agents" } }, ctx);
  assert.ok(rules(pic).includes("banned_word"));
  const intro = lintWords({ ...clean, primary_text: "Not another transformation training." }, ctx);
  assert.equal(intro.pass, true);
  assert.ok(intro.warnings.some((w) => w.rule === "banned_word"));
});

test("agentic is a warning, not a failure", () => {
  // GUARDS: a word buyers type but never say slipping into headlines unnoticed.
  const r = lintWords({ ...clean, primary_text: "Agentic work, on your own." }, ctx);
  assert.equal(r.pass, true);
  assert.ok(r.warnings.some((w) => w.rule === "watch_word"));
});

test("no em dash, typed or real, and no exclamation point", () => {
  // GUARDS: the two marks that make copy read as machine-written or as shouting.
  assert.ok(rules(lintWords({ ...clean, primary_text: "Four weeks — your own work." }, ctx)).includes("em_dash"));
  assert.ok(rules(lintWords({ ...clean, primary_text: "Four weeks -- your own work." }, ctx)).includes("em_dash"));
  assert.ok(rules(lintWords({ ...clean, ad_headline: "Start today!" }, ctx)).includes("exclamation"));
  // A hyphen and an en dash in a range are fine.
  assert.equal(lintWords({ ...clean, primary_text: "Self-paced, 3–5 hours." }, ctx).pass, true);
});

test("named competitors and vendor courses fail; the reader's own tool does not", () => {
  // GUARDS: an ad that advertises a competitor by arguing with it.
  for (const text of ["Unlike Pinnacle, you build.", "Skip the Acme Academy course list.", "More than Northwind Learning."]) {
    assert.ok(rules(lintWords({ ...clean, primary_text: text }, ctx)).includes("competitor"), text);
  }
  assert.equal(lintWords({ ...clean, primary_text: "In Claude, Copilot, ChatGPT or Gemini. Reach the pinnacle." }, ctx).pass, true);
});

test("The AI Daily Brief in cold copy needs its standing beside it", () => {
  // GUARDS: a stranger reading the podcast's name with nothing to say why it matters.
  const bare = { ...clean, primary_text: "From the team behind The AI Daily Brief." };
  assert.ok(rules(lintWords(bare, ctx)).includes("aidb_standing"));
  assert.ok(rules(lintWords(bare, { ...ctx, funnelStage: undefined })).includes("aidb_standing"));
  assert.equal(lintWords(bare, { ...ctx, funnelStage: "warm" }).pass, true);
  assert.equal(lintWords({ ...clean, primary_text: "From The AI Daily Brief, the #1 AI podcast." }, ctx).pass, true);
});

test("prices: found in any form", () => {
  // GUARDS: a price written as "$2,500" or "$80k" slipping past the price rules.
  assert.deepEqual(pricesIn("$500, $2,500 a seat, $7,500.00, $80k").map((p) => p.dollars), [500, 2500, 7500, 80000]);
});

test("a price or how to pay never leads; cheap-option words fail anywhere", () => {
  // GUARDS: 1 December 2026. Ryan killed one ad and sent another back for
  // leading with price: "I never want to lead with price."
  const fails = [
    { ...clean, ad_headline: "Executive Catch-Up for your team: $500 a person" },
    { ...clean, image_words: { lead: "One training. One price.", support: "", button: "See the training" } },
    { ...clean, ad_headline: "Register and pay online, PO supported" },
    { ...clean, ad_headline: "Card, invoice or purchase order, all online" },
    { ...clean, primary_text: "Four seats cost what three do: $2,000 for a team of four. Send your team." },
    { ...clean, primary_text: `${clean.primary_text} An affordable way to start.` },
    { ...clean, primary_text: `${clean.primary_text} Four seats cost what three do.` },
  ];
  for (const set of fails) assert.ok(rules(lintWords(set, ctx)).includes("price_lead"), JSON.stringify(set).slice(0, 120));
  // Later in the intro, after the problem, a price is allowed (production also checks it against the registration site).
  const later = { ...clean, primary_text: `${clean.primary_text} Four weeks, $500.` };
  assert.ok(!rules(lintWords(later, ctx)).includes("price_lead"));
  assert.equal(lintWords(later, ctx).pass, true);
  // A cost the buyer carries is a problem, not a price: fine.
  assert.ok(!rules(lintWords({ ...clean, ad_headline: "What a stalled pilot costs you" }, ctx)).includes("price_lead"));
});

test("an angle whose proposition sells the price is caught before any copy is written", () => {
  // Added for this excerpt: production tests this through the framework check.
  // GUARDS: the same 1 December 2026 miss, one stage earlier, at the brief.
  assert.deepEqual(propositionPriceHits("One price, $500 a person, card, invoice or PO, all online."), ["$500", "price", "invoice", "PO", "card, invoice"]);
  assert.deepEqual(propositionPriceHits("In four weeks you put the AI tool you already pay for to work on your own decisions."), []);
});

test("syllabus voice fails; plain talk about the training passes (Ryan, 2026-12-03)", () => {
  // GUARDS: 3 December 2026. Copy that talked about the training like a course
  // catalogue (week numbers, phases, "the curriculum") instead of like a person.
  for (const line of [
    "Week three of Executive Agent Leadership: every step gets a connection.",
    "One rule from week six: no owner, no deploy.",
    "In week 6 you write the rules.",
    "Every phase ends with a checkpoint.",
    "Phase 2 covers integration.",
    "The curriculum covers context, skills and evals.",
  ]) assert.ok(rules(lintWords({ ...clean, primary_text: `Connecting an agent is the easy part. ${line}` }, ctx)).includes("syllabus"), line);
  for (const line of [
    "In four weeks you put it to work on your own decisions.",
    "Fifteen hours back this week.",
    "The Executive Agent Leadership training shows you when a step needs AI judgment and when it is routine.",
    "Step 1: Do we even need AI?",
    "By week two you have an agent built on your own work.",
  ]) assert.ok(!rules(lintWords({ ...clean, primary_text: `Connecting an agent is the easy part. ${line}` }, ctx)).includes("syllabus"), line);
  assert.ok(rules(lintWords({ ...clean, image_words: { ...clean.image_words, lead: "Week one: your inbox." } }, ctx)).includes("syllabus"), "on the picture too");
});

test("the hook is the first sentence or line", () => {
  // GUARDS: a price hiding in the first sentence, the only one LinkedIn shows
  // before "see more", being read as part of the body.
  assert.equal(hookOf("First sentence here. Second one."), "First sentence here.");
  assert.equal(hookOf("First line\nSecond line"), "First line");
});

test("pieces are read from a copy set and a calibration item", () => {
  // GUARDS: a piece of the ad (the words on the picture, the button) never
  // checked because it arrived under another field name.
  assert.deepEqual(Object.keys(piecesOf(clean)), ["primary_text", "image_words.lead", "image_words.button", "ad_headline"]);
  const item = piecesOf({ intro_text: "Intro.", image_words: "On the picture", headline: "Under it" });
  assert.deepEqual(item, { primary_text: "Intro.", "image_words.lead": "On the picture", ad_headline: "Under it" });
});
