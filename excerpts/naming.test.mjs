// Tests from Ad Shop's suite for names and tracking links. No network, no files.
// Our own domain is replaced with company.example. Run from the top of the repo: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  campaignName,
  adSetName,
  adName,
  trackingUrl,
  leadFormFields,
  parseAdName,
  parseCampaignName,
  parseAdSetName,
  UTM_MAX,
} from "./naming.mjs";

const f = {
  program: "leadership",
  objective: "conv",
  month: "202612",
  audience: "exec-ent",
  geo: "us",
  concept: "c001-agent-roi",
  variant: "v2",
  format: "single",
  platform: "linkedin",
  landing: "https://www.company.example/executive-agent-leadership",
};

test("builds the names in docs/naming.md", () => {
  // GUARDS: two people naming the same thing two ways, so LinkedIn's numbers
  // and our own never line up.
  assert.equal(campaignName(f), "leadership__conv__202612");
  assert.equal(adSetName(f), "leadership__conv__202612__exec-ent__us");
  assert.equal(adSetName({ ...f, test: "t2" }), "leadership__conv__202612__exec-ent__us__t2");
  assert.equal(adName(f), "c001-agent-roi__v2__single__linkedin");
});

test("the link carries the five UTMs, lowercase", () => {
  // GUARDS: a sale traced to a campaign but not to the ad set or the ad. On
  // 18 November 2026 the site's cookie turned out to keep no utm_term.
  const url = new URL(trackingUrl(f));
  assert.equal(url.searchParams.get("utm_source"), "linkedin");
  assert.equal(url.searchParams.get("utm_medium"), "paid_social");
  assert.equal(url.searchParams.get("utm_campaign"), "leadership__conv__202612");
  assert.equal(url.searchParams.get("utm_term"), "exec-ent__us");
  assert.equal(url.searchParams.get("utm_content"), "c001-agent-roi__v2__single__linkedin");
  assert.equal(url.toString(), url.toString().toLowerCase());
});

test("youtube is paid_video, the rest paid_social", () => {
  // GUARDS: video and feed spend reported as one channel once a second platform starts.
  const medium = (platform) => new URL(trackingUrl({ ...f, platform })).searchParams.get("utm_medium");
  assert.equal(medium("youtube"), "paid_video");
  assert.equal(medium("meta"), "paid_social");
  assert.equal(medium("tiktok"), "paid_social");
});

test("the same campaign on two platforms shares utm_campaign", () => {
  // GUARDS: one message tested on two platforms counted as two campaigns.
  const camp = (platform) => new URL(trackingUrl({ ...f, platform })).searchParams.get("utm_campaign");
  assert.equal(camp("linkedin"), camp("meta"));
});

test("keeps a landing page's own query, refuses one with UTMs", () => {
  // GUARDS: a landing page that already carries UTMs, which would give one
  // visit two sources, and a link that is not https.
  const url = new URL(trackingUrl({ ...f, landing: "https://register.company.example/register?program=leadership" }));
  assert.equal(url.searchParams.get("program"), "leadership");
  assert.throws(() => trackingUrl({ ...f, landing: "https://www.company.example/?utm_source=x" }));
  assert.throws(() => trackingUrl({ ...f, landing: "http://www.company.example/" }));
});

test("lead forms get the link's values", () => {
  // GUARDS: a lead from a LinkedIn form arriving with no ad attached, because
  // a form has no link to carry the UTMs.
  assert.deepEqual(leadFormFields(f), {
    utm_campaign: "leadership__conv__202612",
    utm_term: "exec-ent__us",
    utm_content: "c001-agent-roi__v2__single__linkedin",
  });
});

test("refuses bad pieces", () => {
  // GUARDS: a typo becoming a new campaign in every report.
  assert.throws(() => adName({ ...f, platform: "LinkedIn" }));
  assert.throws(() => adName({ ...f, concept: "agent-roi" }));
  assert.throws(() => adName({ ...f, concept: "c001-agent__roi" }));
  assert.throws(() => adName({ ...f, variant: "v0" }));
  assert.throws(() => campaignName({ ...f, program: "intensive" }));
  assert.throws(() => campaignName({ ...f, month: "202613" }));
  assert.throws(() => adSetName({ ...f, audience: "Exec_Ent" }));
  assert.throws(() => adSetName({ ...f, test: "2" }));
});

test("length caps keep every name under the cookie's 100", () => {
  // GUARDS: our sites keep 100 characters of each campaign field, so a longer
  // name would arrive cut and match no ad.
  assert.throws(() => adName({ ...f, concept: "c001-" + "a".repeat(30) }));
  assert.throws(() => adSetName({ ...f, audience: "a".repeat(25) }));
  const longest = {
    ...f,
    program: "leadership",
    objective: "traffic",
    audience: "a".repeat(24),
    geo: "global",
    test: "t99",
    concept: "c999-" + "b".repeat(23),
    format: "carousel",
    platform: "linkedin",
  };
  assert.ok(adSetName(longest).length <= UTM_MAX);
  assert.ok(adName(longest).length <= UTM_MAX);
});

test("parses what it builds, and nothing else", () => {
  // GUARDS: a report filing a result under the nearest-looking ad. A name that
  // does not parse goes to "unattributed" instead.
  assert.deepEqual(parseAdName(adName(f)), {
    concept: "c001-agent-roi",
    variant: "v2",
    format: "single",
    platform: "linkedin",
  });
  assert.deepEqual(parseCampaignName("leadership__conv__202612"), {
    program: "leadership",
    objective: "conv",
    month: "202612",
  });
  assert.equal(parseAdSetName("leadership__conv__202612__exec-ent__us__t2").test, "t2");
  assert.equal(parseAdName("c001-agent-roi__v2__single"), null);
  assert.equal(parseAdName("C001-agent-roi__v2__single__linkedin"), null);
  assert.equal(parseAdName("Spring promo ad 3"), null);
  assert.equal(parseCampaignName("leadership__conv__202612__extra"), null);
  assert.equal(parseAdSetName(""), null);
});
