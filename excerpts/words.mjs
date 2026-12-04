// The word rules for ad copy: the checks a script does better than a person
// reading. Every copy set is run through them before any reviewer sees it,
// and a set that fails is dropped.
//
// Excerpt from Ad Shop's production code (lib/words.mjs). Lightly edited for
// publication: the competitor list is replaced with made-up names, two
// internal product codes and three retired product names are removed from
// the banned words, and the checks that read files (prices and dates against
// the registration site, quotes, claims against the landing page, lengths)
// are left out. lintWords at the end is added so the remaining checks run
// together, in production's order. The logic is unchanged. No dependencies.

// ---------------------------------------------------------------------------
// The words. Each entry: what to show, the pattern, where it fails, the source.
// where: "all" fails in every piece; "headline" fails on the picture, in the
// headline and description, and is a warning in the intro text.

const w = (word, re, where, source) => ({ word, re, where, source });
const STANDARD = "docs/copy-standard.md";

export const BANNED = [
  // Brand-voice failures (our voice guides), "Words that fail on sight".
  w("game-changing", /\bgame[- ]chang(?:ing|er|ers)\b/i, "all", `${STANDARD}, words that fail on sight`),
  w("revolutionary", /\brevolutionar(?:y|ies|ise|ize)\b/i, "all", `${STANDARD}, words that fail on sight`),
  w("mind-blowing", /\bmind[- ]?blowing\b/i, "all", `${STANDARD}, words that fail on sight`),
  w("cutting-edge", /\bcutting[- ]edge\b/i, "all", `${STANDARD}, words that fail on sight`),
  w("best-in-class", /\bbest[- ]in[- ]class\b/i, "all", `${STANDARD}, words that fail on sight`),
  w("leverage", /\bleverag(?:e|es|ed|ing)\b/i, "all", `${STANDARD}, words that fail on sight`),
  w("synergy", /\bsynerg(?:y|ies|istic)\b/i, "all", `${STANDARD}, words that fail on sight`),
  w("unlock", /\bunlock(?:s|ed|ing)?\b/i, "all", `${STANDARD}, words that fail on sight`),
  w("unleash", /\bunleash(?:es|ed|ing)?\b/i, "all", `${STANDARD}, words that fail on sight`),
  w("harness", /\bharness(?:es|ed|ing)?\b/i, "all", `${STANDARD}, words that fail on sight`),
  w("empower", /\bempower(?:s|ed|ing|ment)?\b/i, "all", `${STANDARD}, words that fail on sight`),
  w("supercharge", /\bsupercharg(?:e|es|ed|ing)\b/i, "all", `${STANDARD}, words that fail on sight`),
  w("next-level", /\bnext[- ]level\b/i, "all", `${STANDARD}, words that fail on sight`),
  w("in today's fast-paced", /\bin today'?s fast[- ]paced\b/i, "all", `${STANDARD}, words that fail on sight`),
  w("the power of AI", /\bthe power of AI\b/i, "all", `${STANDARD}, words that fail on sight`),
  w("your AI journey", /\byour AI journey\b/i, "all", `${STANDARD}, words that fail on sight`),
  w("future-proof", /\bfuture[- ]proof(?:ed|ing)?\b/i, "all", `${STANDARD}, words that fail on sight`),
  // Category cliches: a competitor already owns each.
  w("AI readiness", /\bAI[- ]read(?:iness|y)\b/i, "all", `${STANDARD}, category cliches`),
  w("upskill", /\bupskill(?:s|ed|ing)?\b/i, "all", `${STANDARD}, category cliches`),
  w("access is not adoption", /\baccess (?:is not|isn'?t) adoption\b/i, "all", `${STANDARD}, category cliches`),
  w("your people aren't confident with AI yet", /\byour people (?:are not|aren'?t) confident with AI\b/i, "all", `${STANDARD}, category cliches`),
  w("transform your organization", /\btransform your organi[sz]ation\b/i, "all", `${STANDARD}, category cliches`),
  w("AI-powered future", /\bAI[- ]powered future\b/i, "all", `${STANDARD}, category cliches`),
  // voice-ryan.
  w("worth", /\bworth(?:while|y)?\b/i, "all", `${STANDARD}, voice-ryan`),
  // Ryan, 2026-12-03 (rules 24 and 29): "training", never "program" or "course"; "AI system", never "helpers".
  w("program", /\bprogram(?:me)?s?\b/i, "all", `${STANDARD}, rule 24: say training`),
  w("course", /\bcourses?\b/i, "all", `${STANDARD}, rule 24: say training`),
  w("helpers", /\bhelpers?\b/i, "all", `${STANDARD}, rule 29: say AI system`),
  w("master", /\bmaster(?:s|y|ed|ing|ful|class|classes)?\b/i, "all", `${STANDARD}, rule 30: nobody masters AI`),
  w("credential", /\b(?:credential(?:ed|s)?|certificates?|certified|certification|credits you)\b/i, "all", `${STANDARD}, rule 31: never sell the credential`),
  // Never in the buyers' words, so never in our headlines.
  w("transformation", /\btransformations?\b/i, "headline", `${STANDARD}, never in the buyers' words`),
  w("excellence", /\bexcellence\b/i, "headline", `${STANDARD}, never in the buyers' words`),
  w("reskill", /\breskill(?:s|ed|ing)?\b/i, "headline", `${STANDARD}, never in the buyers' words`),
  w("AI-native", /\bAI[- ]native\b/i, "headline", `${STANDARD}, never in the buyers' words`),
  w("literacy", /\bliteracy\b/i, "headline", `${STANDARD}, never in the buyers' words`),
  w("future of work", /\bfuture of work\b/i, "headline", `${STANDARD}, never in the buyers' words`),
  w("framework", /\bframeworks?\b/i, "headline", `${STANDARD}, never in the buyers' words`),
  w("orchestration", /\borchestrat(?:ion|e|es|ed|ing)\b/i, "headline", `${STANDARD}, never in the buyers' words`),
  w("10x", /\b10x\b/i, "headline", `${STANDARD}, never in the buyers' words`),
];

/** Words that are not banned but are ours, not the buyers': a warning. */
export const WATCH = [
  w("agentic", /\bagentic\b/i, "all", `${STANDARD}: typed twice by buyers, never spoken; our word, not theirs`),
];

/** Named competitors and the AI vendors' own courses: never named in an ad.
 *  Case matters: "Pinnacle" the company, not "pinnacle" the word. The AI tools
 *  themselves (Claude, Copilot, ChatGPT, Gemini) are not here: naming the
 *  reader's tool is encouraged. In production this list holds the 23 real
 *  names; these are made up. */
export const COMPETITORS = [
  ["Pinnacle", /\bPinnacle\b/],
  ["Acme Academy", /\bAcme Academy\b/i],
  ["Northwind Learning", /\bNorthwind Learning\b/i],
  ["Contoso University", /\bContoso\b/i],
];

// ---------------------------------------------------------------------------
// Text helpers.

/** Straight quotes and apostrophes, one space for any run of white space. */
export function normalize(text) {
  return String(text ?? "")
    .replace(/[‘’ʼ]/g, "'")
    .replace(/[“”„«»]/g, '"')
    .replace(/–/g, "-")
    .replace(/ /g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Each piece of a copy set, by name. Takes a copy set (copy.json,
 *  options.json: image_words as an object or a string) or a concept.json
 *  variant (eyebrow, headline, subline, cta). */
export function piecesOf(set) {
  const out = {};
  const put = (name, value) => { if (String(value ?? "").trim()) out[name] = String(value); };
  if (set.intro_text !== undefined) {
    // research/copy-calibration.json: intro_text, image_words, headline (the ad headline).
    put("primary_text", set.intro_text);
    put("image_words.lead", set.image_words);
    put("ad_headline", set.headline);
    return out;
  }
  put("primary_text", set.primary_text);
  if (set.image_words && typeof set.image_words === "object") {
    put("image_words.lead", set.image_words.lead);
    put("image_words.support", set.image_words.support);
    put("image_words.button", set.image_words.button);
  } else if (typeof set.image_words === "string") {
    put("image_words.lead", set.image_words);
  } else {
    // A concept.json variant: the layout's fields carry the image words.
    put("image_words.eyebrow", set.eyebrow);
    put("image_words.lead", set.headline);
    put("image_words.support", set.subline);
    put("image_words.button", set.cta);
  }
  put("ad_headline", set.ad_headline);
  put("description", set.description);
  return out;
}

const isHeadline = (piece) => piece !== "primary_text";

// ---------------------------------------------------------------------------
// The checks. Each returns a list of findings: { rule, piece, detail }.

/** Banned words, the watch list and named competitors. */
export function wordFindings(pieces) {
  const errors = [];
  const warnings = [];
  for (const [piece, text] of Object.entries(pieces)) {
    const t = normalize(text);
    for (const b of BANNED) {
      const m = t.match(b.re);
      if (!m) continue;
      const finding = { rule: "banned_word", piece, detail: `"${m[0]}" (${b.source})` };
      if (b.where === "all" || isHeadline(piece)) errors.push(finding);
      else warnings.push({ ...finding, detail: `${finding.detail}: never in a headline, avoid in the intro text` });
    }
    for (const b of WATCH) {
      const m = t.match(b.re);
      if (m) warnings.push({ rule: "watch_word", piece, detail: `"${m[0]}" (${b.source})` });
    }
    for (const [name, re] of COMPETITORS) {
      const m = t.match(re);
      if (m) errors.push({ rule: "competitor", piece, detail: `names ${name} ("${m[0]}"): never name a competitor or a vendor's course` });
    }
  }
  return { errors, warnings };
}

/** No em dash (or a typed one), no exclamation point (voice-ryan). */
export function punctuationFindings(pieces) {
  const errors = [];
  for (const [piece, text] of Object.entries(pieces)) {
    if (/[\u2014\u2015]|(?<!-)--(?!-)/.test(text)) errors.push({ rule: "em_dash", piece, detail: "an em dash: use a full stop, a comma or a colon" });
    if (text.includes("!")) errors.push({ rule: "exclamation", piece, detail: "an exclamation point" });
  }
  return { errors, warnings: [] };
}

/** The AI Daily Brief in cold copy carries "the #1 AI podcast" beside it
 *  (CMO Office, 2026-11-30). Unknown funnel stage counts as cold. */
export function dailyBriefFindings(pieces, { funnelStage } = {}) {
  const all = Object.values(pieces).map(normalize).join(" \n ");
  if (!/\bAI Daily Brief\b/i.test(all)) return { errors: [], warnings: [] };
  const warm = /^(warm|hot|retargeting)/i.test(funnelStage ?? "");
  if (warm || /#1 AI podcast/i.test(all)) return { errors: [], warnings: [] };
  return {
    errors: [{ rule: "aidb_standing", piece: "set", detail: `names The AI Daily Brief in ${funnelStage ? "cold" : "cold (funnel stage not given)"} copy without "the #1 AI podcast" beside it` }],
    warnings: [],
  };
}

// --- Never lead with price (Ryan, 2026-12-01) --------------------------------
// "I never want to lead with price. I don't want us to be viewed as the
// affordable option, the cheap option. We have to solve a problem they have."
// The buyer's problem leads. A price, or how to pay, never sits where the
// reader decides whether to read on: the words on the picture, the headline,
// the description or the intro's first sentence. A price may follow later in
// the intro, once the problem and what they leave with are said. Words that
// sell us as the cheap option fail anywhere.

const RYAN_PRICE = "Ryan, 2026-12-01: never lead with price";

/** Price and how-to-pay words: fail in a leading piece, fine further down. */
export const PAYMENT_WORDS = [
  ["price", /\b(?:prices?|priced|pricing)\b/i],
  ["invoice", /\binvoic(?:e|es|ed|ing)\b/i],
  ["purchase order", /\bpurchase orders?\b/i],
  ["PO", /\bPOs?\b/],
  ["card", /\b(?:credit|debit) cards?\b|\bby card\b|\bcard, invoice\b/i],
  ["pay online", /\bpay(?:ment)? (?:online|by card|by invoice)\b|\bpay online\b/i],
];

/** Words that sell us as the cheap option: fail in every piece. */
export const CHEAP_WORDS = [
  ["affordable", /\baffordab(?:le|ly|ility)\b/i],
  ["cheap", /\bcheap(?:er|est|ly)?\b/i],
  ["inexpensive", /\binexpensive\b/i],
  ["low-cost", /\blow[- ]cost\b/i],
  ["budget-friendly", /\bbudget[- ]friendly\b/i],
  ["bargain", /\bbargains?\b/i],
  ["discount", /\bdiscount(?:s|ed)?\b/i],
  ["only $ / just $", /\b(?:only|just) \$\s?\d/i],
  ["save $", /\bsav(?:e|ing) (?:up to )?\$\s?\d/i],
  ["for less", /\bfor less\b/i],
  ["a fraction of the cost", /\bfraction of the (?:cost|price)\b/i],
  ["for the price of", /\bfor the price of\b/i],
  ["costs what fewer seats do", /\bcosts? what (?:one|two|three|four|five|\d+) (?:seats? )?do\b/i],
  ["free seat", /\bfree seats?\b/i],
];

/** The pieces a reader meets first: everything but the intro, plus its hook. */
export function leadingPieces(pieces) {
  const out = {};
  for (const [piece, text] of Object.entries(pieces)) {
    if (piece === "primary_text") out["primary_text (first sentence)"] = hookOf(text);
    else out[piece] = text;
  }
  return out;
}

/** A price or payment word where the reader decides to read on, or a word
 *  that sells us as the cheap option anywhere. */
export function priceLeadFindings(pieces) {
  const errors = [];
  for (const [piece, text] of Object.entries(leadingPieces(pieces))) {
    const t = normalize(text);
    for (const p of pricesIn(t)) errors.push({ rule: "price_lead", piece, detail: `${p.text}: a price never leads (${RYAN_PRICE}); lead with the buyer's problem, and if the price goes in, put it later in the intro` });
    for (const [word, re] of PAYMENT_WORDS) {
      const m = t.match(re);
      if (m) errors.push({ rule: "price_lead", piece, detail: `"${m[0]}" (${word}): how to pay never leads (${RYAN_PRICE})` });
    }
  }
  for (const [piece, text] of Object.entries(pieces)) {
    const t = normalize(text);
    for (const [word, re] of CHEAP_WORDS) {
      const m = t.match(re);
      if (m) errors.push({ rule: "price_lead", piece, detail: `"${m[0]}" (${word}): sells us as the cheap option (${RYAN_PRICE})` });
    }
  }
  return { errors, warnings: [] };
}

/** The price and payment words in an angle's proposition (stage 1): any hit
 *  means the angle sells the price or how to pay, not a solved problem. */
export function propositionPriceHits(text) {
  const t = normalize(text);
  return [...new Set([
    ...pricesIn(t).map((p) => p.text),
    ...PAYMENT_WORDS.map(([, re]) => t.match(re)?.[0]).filter(Boolean),
    ...CHEAP_WORDS.map(([, re]) => t.match(re)?.[0]).filter(Boolean),
  ])];
}

// --- Prices and dates -------------------------------------------------------

/** Every dollar amount: "$500", "$2,500", "$7,500.00", "$80k". */
export function pricesIn(text) {
  const out = [];
  for (const m of normalize(text).matchAll(/\$\s?(\d{1,3}(?:,\d{3})+|\d+)(\.\d{1,2})?\s?([kKmM])?\b/g)) {
    let dollars = Number(m[1].replace(/,/g, "") + (m[2] ?? ""));
    if (m[3]) dollars *= m[3].toLowerCase() === "k" ? 1000 : 1000000;
    out.push({ text: m[0].trim(), dollars });
  }
  return out;
}

/** The hook: the intro text up to the end of its first sentence or line. */
export function hookOf(text) {
  const t = String(text ?? "").trim();
  const m = t.match(/^[\s\S]*?(?:[.?!](?=\s|$)|\n|$)/);
  return (m ? m[0] : t).trim();
}

/** Syllabus voice (Ryan, 2026-12-03; the standard, rules 5 and 17): the
 *  program talked about like a course catalogue. A week, phase, module or
 *  lesson by its number, "every phase", "each week you", "the syllabus",
 *  "the curriculum". "In four weeks", "this week" and "by week two" (when the
 *  reader has something, a time, rule 3) do not match. */
const NUMBER_WORD = "(?:\\d+|one|two|three|four|five|six|seven|eight|nine|ten|zero)";
export const SYLLABUS_PATTERNS = [
  new RegExp(`(?<!\\bby\\s)\\b(?:week|phase|module|lesson|unit|session)\\s+${NUMBER_WORD}\\b`, "i"),
  new RegExp(`\\b(?:first|second|third|fourth|fifth|sixth|final|last)\\s+(?:week|phase|module)\\s+of\\b`, "i"),
  /\b(?:every|each)\s+(?:phase|module|lesson)\b/i,
  /\beach\s+week\s+(?:you|your|covers)\b/i,
  /\b(?:the\s+)?(?:syllabus|curriculum)\b/i,
];

export function syllabusFindings(pieces) {
  const errors = [];
  const warnings = [];
  for (const [piece, text] of Object.entries(pieces)) {
    for (const re of SYLLABUS_PATTERNS) {
      const m = String(text ?? "").match(re);
      if (m) { errors.push({ rule: "syllabus", piece, detail: `"${m[0]}": talk about the program like a person, not a course catalogue (no week, phase or lesson numbers, no syllabus)` }); break; }
    }
    // "By week two you have..." gives a time, which rule 3 allows once; a
    // week-by-week list of builds is syllabus voice (copy review's call,
    // calibration of 2026-12-03), so it is flagged for the reviewer.
    const by = String(text ?? "").match(new RegExp(`\\bby\\s+week\\s+${NUMBER_WORD}\\b`, "i"));
    if (by) warnings.push({ rule: "syllabus", piece, detail: `"${by[0]}": a time is fine once; a week-by-week walk through the program is syllabus voice` });
  }
  return { errors, warnings };
}

// ---------------------------------------------------------------------------

/** Added for this excerpt: the checks above, run in the order production's
 *  lintSet runs them. lintSet also checks prices and dates against the
 *  registration site, quotes, claims, site lines and lengths, which read files.
 *  Returns { pass, errors, warnings }, each finding { rule, piece, detail }. */
export function lintWords(set, ctx = {}) {
  const pieces = piecesOf(set);
  const results = [
    wordFindings(pieces),
    punctuationFindings(pieces),
    syllabusFindings(pieces),
    dailyBriefFindings(pieces, ctx),
    priceLeadFindings(pieces),
  ];
  const errors = results.flatMap((r) => r.errors);
  const warnings = results.flatMap((r) => r.warnings);
  return { pass: errors.length === 0, errors, warnings };
}
