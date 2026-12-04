// Tests from Ad Shop's suite for the hash check and the go-live gate. No network:
// each test builds a concept folder in a temporary directory. Our own domain is
// replaced with company.example and the conversion id with a made-up one; the
// budgets are test numbers. Run from the top of the repo: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkAd, copyHash, goLiveRefusals, loadConcept, sha256File } from "./approval.mjs";

const NOW = new Date("2026-12-01T12:00:00Z");
const VARIANT = {
  primary_text: "Most executives use AI like a search box.",
  ad_headline: "The Executive Catch-Up",
  description: "Four weeks, at your own pace",
  cta_button: "Learn more",
  landing_page: "https://www.company.example/executive-catch-up",
};

/** A concept folder with renders, a manifest and Ryan's approval, in a temp root. */
function fixture({ approve = true, variant = VARIANT, decidedAt = "2026-11-28T10:00:00-05:00" } = {}) {
  const root = mkdtempSync(join(tmpdir(), "launch-"));
  const id = "c101-own-agent-team";
  const dir = join(root, "creative", "concepts", id);
  mkdirSync(join(dir, "renders", "linkedin"), { recursive: true });
  mkdirSync(join(dir, "review"), { recursive: true });
  const ads = ["v1", "v2"].map((v) => `${id}__${v}__single__linkedin`);
  const manifest = [];
  const approvals = {};
  for (const [i, name] of ads.entries()) {
    const v = `v${i + 1}`;
    const file = `linkedin/${name}__1080x1080.png`;
    writeFileSync(join(dir, "renders", file), `png bytes ${v}`);
    manifest.push({ file, ad_name: name, variant: v, placement: "square", format: "single", platform: "linkedin" });
    if (approve) {
      approvals[v] = {
        decision: "approved", decided_by: "Ryan", decided_at: decidedAt, batch: "2026-11-28-a",
        files: [{ file: `${name}__1080x1080.png`, sha256: sha256File(join(dir, "renders", file)) }],
        copy_hash: copyHash(VARIANT),
      };
    }
  }
  writeFileSync(join(dir, "concept.json"), JSON.stringify({ concept_id: id, program: "catchup", variants: { v1: variant, v2: VARIANT } }));
  writeFileSync(join(dir, "renders", "manifest.json"), JSON.stringify(manifest));
  if (approve) writeFileSync(join(dir, "review", "approvals.json"), JSON.stringify(approvals));
  return { root, id, dir };
}

/** What the plan check hands the gate for one campaign of two ad sets, each
 *  carrying both ads. In production checkPlan builds this from the plan file. */
function checked(f, camp) {
  const loaded = loadConcept(f.id, f.root);
  const ads = () => ["v1", "v2"].map((variant) => checkAd({ concept_id: f.id, variant, placement: "square" }, loaded, { now: NOW }));
  return {
    problems: [],
    counts: { daily_usd: 28, groups_total_usd: 1050 },
    campaigns: [{
      name: camp,
      adSets: [
        { name: `${camp}__solo-execs__us`, daily_budget_usd: 14, ads: ads() },
        { name: `${camp}__exec-teams__us`, daily_budget_usd: 14, ads: ads() },
      ],
    }],
  };
}

test("copyHash covers the four pieces of copy and the link, letter for letter", () => {
  // GUARDS: a word changed after approval, even one capital letter, going out
  // under the approval of the old words.
  assert.equal(copyHash(VARIANT), copyHash({ ...VARIANT, headline: "words on the picture do not count here" }));
  assert.notEqual(copyHash(VARIANT), copyHash({ ...VARIANT, ad_headline: "The Executive Catch-up" }));
  assert.notEqual(copyHash(VARIANT), copyHash({ ...VARIANT, cta_button: "Register" }));
  assert.match(copyHash(VARIANT), /^[0-9a-f]{64}$/);
});

test("hash check: an approved, unchanged ad passes", () => {
  // GUARDS: the check being so strict that an approved ad never launches.
  const { root, id } = fixture();
  const r = checkAd({ concept_id: id, variant: "v1", placement: "square" }, loadConcept(id, root), { now: NOW });
  assert.deepEqual(r.reasons, []);
  assert.equal(r.button, "LEARN_MORE");
  assert.equal(r.landing, VARIANT.landing_page);
});

test("hash check: a re-rendered file, changed copy, no approval or a lapsed approval stops the ad", () => {
  // GUARDS: an ad reaching LinkedIn that is not, byte for byte, what Ryan
  // approved, or that he approved so long ago the page or price may have moved.
  const changedFile = fixture();
  writeFileSync(join(changedFile.dir, "renders", "linkedin", `${changedFile.id}__v1__single__linkedin__1080x1080.png`), "re-rendered");
  const r1 = checkAd({ concept_id: changedFile.id, variant: "v1", placement: "square" }, loadConcept(changedFile.id, changedFile.root), { now: NOW });
  assert.match(r1.reasons.join(), /changed since approval \(sha256 differs\)/);

  const changedCopy = fixture({ variant: { ...VARIANT, primary_text: "A different hook." } });
  const r2 = checkAd({ concept_id: changedCopy.id, variant: "v1", placement: "square" }, loadConcept(changedCopy.id, changedCopy.root), { now: NOW });
  assert.match(r2.reasons.join(), /copy changed since approval/);

  const none = fixture({ approve: false });
  const r3 = checkAd({ concept_id: none.id, variant: "v1", placement: "square" }, loadConcept(none.id, none.root), { now: NOW });
  assert.match(r3.reasons.join(), /not approved/);

  const old = fixture({ decidedAt: "2026-10-01T10:00:00Z" });
  const r4 = checkAd({ concept_id: old.id, variant: "v1", placement: "square" }, loadConcept(old.id, old.root), { now: NOW });
  assert.match(r4.reasons.join(), /never launched: lapsed/);
  const r5 = checkAd({ concept_id: old.id, variant: "v1", placement: "square" }, loadConcept(old.id, old.root), { now: NOW, live: true });
  assert.deepEqual(r5.reasons, [], "an ad already live does not lapse");

  const wrongShape = checkAd({ concept_id: none.id, variant: "v1", placement: "landscape" }, loadConcept(none.id, none.root), { now: NOW });
  assert.match(wrongShape.reasons.join(), /no landscape render/);
});

test("--go-live refuses without Ryan's yes recorded on main, and only then goes ahead", () => {
  // GUARDS: money moving on anything less than Ryan's own yes: no yes, a yes
  // from someone else, a yes not yet merged, a yes for a smaller budget, a yes
  // for another campaign, or ads that were never built and checked as drafts.
  const f = fixture();
  const camp = "catchup__conv__202612";
  const p = { round: "202612-r1", go_ahead: null };
  const c = checked(f, camp);
  assert.match(goLiveRefusals(p, p, c, null, camp)[0], /no go-ahead from Ryan/);

  const yes = { by: "Ryan", at: "2026-12-06T09:12:00-05:00", where: "Ad Shop thread", quote: "Go.", campaigns: [camp], daily_usd: 50, groups_total_usd: 1500 };
  const withYes = { ...p, go_ahead: yes };
  const made = { campaigns: { [camp]: { id: "1", ad_sets: Object.fromEntries(c.campaigns[0].adSets.map((s, i) => [s.name, {
    id: String(10 + i), conversions: ["urn:lla:llaPartnerConversion:1000001"],
    ads: Object.fromEntries(s.ads.map((a, j) => [a.name, { id: String(100 + i * 10 + j) }])),
  }])) } } };

  assert.ok(goLiveRefusals(withYes, null, c, made, camp).some((r) => /not on main/.test(r)));
  assert.ok(goLiveRefusals(withYes, p, c, made, camp).some((r) => /differs from the one merged to main/.test(r)));
  assert.ok(goLiveRefusals({ ...withYes, go_ahead: { ...yes, by: "Account lead" } }, { ...withYes, go_ahead: { ...yes, by: "Account lead" } }, c, made, camp).some((r) => /not Ryan/.test(r)));
  assert.ok(goLiveRefusals({ ...withYes, go_ahead: { ...yes, daily_usd: 20 } }, { ...withYes, go_ahead: { ...yes, daily_usd: 20 } }, c, made, camp).some((r) => /more than the \$20 a day/.test(r)));
  assert.ok(goLiveRefusals(withYes, withYes, c, null, camp).some((r) => /never made as a draft/.test(r)));
  assert.ok(goLiveRefusals(withYes, withYes, c, made, "leadership__conv__202612").some((r) => /does not name/.test(r)));
  assert.deepEqual(goLiveRefusals(withYes, withYes, c, made, camp), []);

  const changed = fixture({ variant: { ...VARIANT, primary_text: "Edited after approval." } });
  assert.ok(goLiveRefusals(withYes, withYes, checked(changed, camp), made, camp).some((r) => /fails the hash check/.test(r)));
});

test("an ad set with no conversion attached cannot go live", () => {
  // Added for this excerpt: the production suite covers this refusal inside
  // the end-to-end launch tests.
  // GUARDS: an ad set going live that LinkedIn will not run. In the first draft
  // tests (30 November and 1 December 2026) LinkedIn's API refused to attach a
  // conversion, so that step is done by hand and the gate checks it was.
  const f = fixture();
  const camp = "catchup__conv__202612";
  const c = checked(f, camp);
  const yes = { by: "Ryan", at: "2026-12-06T09:12:00-05:00", where: "Ad Shop thread", quote: "Go.", campaigns: [camp], daily_usd: 50, groups_total_usd: 1500 };
  const p = { round: "202612-r1", go_ahead: yes };
  const made = { campaigns: { [camp]: { id: "1", ad_sets: Object.fromEntries(c.campaigns[0].adSets.map((s, i) => [s.name, {
    id: String(10 + i), conversions: [],
    ads: Object.fromEntries(s.ads.map((a, j) => [a.name, { id: String(100 + i * 10 + j) }])),
  }])) } } };
  assert.ok(goLiveRefusals(p, p, c, made, camp).some((r) => /no conversion attached/.test(r)));
});
