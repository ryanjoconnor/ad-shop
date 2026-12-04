// Approval is of exact files, and money moves only on a recorded yes.
//
// Excerpt from Ad Shop's production code: copyHash and checkAd from
// platforms/linkedin/plan.mjs, goLiveRefusals from platforms/linkedin/launch.mjs.
// Lightly edited for publication: LinkedIn's button labels are inlined (in
// production they sit in a targeting file beside our audience ids), and the
// default root is the current folder. The logic is unchanged.
//
// The hash check (docs/pipeline/6-launch-and-learn.md, owned by stage 6):
// an ad goes into the build only if
//   - creative/concepts/<concept_id>/review/approvals.json has its variant
//     with decision "approved";
//   - the render it launches (the plan's placement, found in
//     renders/manifest.json) is one of the approved files, and the file on
//     disk still has the approved sha256;
//   - the variant's copy in concept.json still has the approved copy_hash;
//   - the approval is no more than 30 days old, unless the ad is already live.
// A mismatch stops that ad, never the whole build.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { adName } from "./naming.mjs";

export const ROOT = process.cwd();
/** LinkedIn's call-to-action buttons, by the label an ad's copy uses. */
export const TARGETING = {
  buttons: {
    "Learn more": "LEARN_MORE", Register: "REGISTER", "Sign up": "SIGN_UP", Apply: "APPLY", Download: "DOWNLOAD",
    "Request demo": "REQUEST_DEMO", Subscribe: "SUBSCRIBE", Join: "JOIN", Attend: "ATTEND", "View quote": "VIEW_QUOTE",
  },
};

export const PLATFORM = "linkedin";
export const APPROVAL_LAPSES_DAYS = 30; // stage 5: approved but not launched for 30 days

/** The copy fields an approval covers, in this order. */
export const COPY_FIELDS = ["primary_text", "ad_headline", "description", "cta_button", "landing_page"];

/** The hash of a variant's copy: what Ryan approved, letter for letter. */
export function copyHash(variant) {
  const values = COPY_FIELDS.map((k) => String(variant?.[k] ?? ""));
  return createHash("sha256").update(JSON.stringify(values)).digest("hex");
}

export const sha256File = (path) => createHash("sha256").update(readFileSync(path)).digest("hex");

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
const readIf = (path) => (existsSync(path) ? readJson(path) : null);

/** concept.json, review/approvals.json and renders/manifest.json of one concept. */
export function loadConcept(conceptId, root = ROOT) {
  const dir = join(root, "creative", "concepts", conceptId);
  return {
    dir,
    concept: readIf(join(dir, "concept.json")),
    approvals: readIf(join(dir, "review", "approvals.json")),
    manifest: readIf(join(dir, "renders", "manifest.json")) ?? [],
  };
}

/**
 * One ad against its approval. Returns { ok, reasons, file, copy, landing }.
 * now: a Date; live: true when the ad already runs (no lapse then).
 */
export function checkAd(ad, loaded, { now = new Date(), live = false } = {}) {
  const reasons = [];
  const { dir, concept, approvals, manifest } = loaded;
  const name = adName({ concept: ad.concept_id, variant: ad.variant, format: ad.format ?? "single", platform: PLATFORM });
  const variant = concept?.variants?.[ad.variant];
  if (!concept) reasons.push(`no concept.json for ${ad.concept_id}`);
  else if (!variant) reasons.push(`${ad.concept_id} has no variant ${ad.variant}`);
  const entry = approvals?.[ad.variant];
  if (!approvals) reasons.push("no review/approvals.json: not approved");
  else if (!entry) reasons.push(`${ad.variant} is not in approvals.json: not approved`);
  else if (entry.decision !== "approved") reasons.push(`${ad.variant} decision is "${entry.decision}", not approved`);
  else if (!entry.decided_by || !entry.decided_at) reasons.push("approval has no decided_by or decided_at");

  const row = manifest.find((r) => r.ad_name === name && r.placement === ad.placement);
  let file = null;
  if (!row) reasons.push(`no ${ad.placement} render of ${name} in renders/manifest.json`);
  else {
    file = join(dir, "renders", row.file);
    const approved = (entry?.files ?? []).find((f) => basename(f.file) === basename(row.file));
    if (entry?.decision === "approved" && !approved) reasons.push(`${basename(row.file)} is not one of the approved files`);
    if (!existsSync(file)) reasons.push(`${row.file} is missing on disk`);
    else if (approved && sha256File(file) !== approved.sha256) {
      reasons.push(`${basename(row.file)} changed since approval (sha256 differs): back to review`);
    }
  }
  if (variant && entry?.decision === "approved" && copyHash(variant) !== entry.copy_hash) {
    reasons.push("the copy changed since approval (copy_hash differs): back to review");
  }
  if (entry?.decided_at && !live) {
    const days = (now - new Date(entry.decided_at)) / 86_400_000;
    if (days > APPROVAL_LAPSES_DAYS) reasons.push(`approved ${Math.floor(days)} days ago and never launched: lapsed, back to review`);
  }
  if (variant && !variant.landing_page) reasons.push("the variant has no landing_page");

  let button = "";
  if (variant) {
    const label = variant.cta_button ?? "";
    button = TARGETING.buttons[label] ?? "";
    if (!label) reasons.push("the variant has no cta_button (LinkedIn's button)");
    else if (!button) reasons.push(`cta_button "${label}" is not one of LinkedIn's buttons (targeting.json "buttons")`);
  }
  return {
    ok: reasons.length === 0,
    reasons,
    name,
    file,
    copy: variant ? { primary_text: variant.primary_text ?? "", ad_headline: variant.ad_headline ?? "", description: variant.description ?? "" } : null,
    button,
    landing: variant?.landing_page ?? "",
  };
}

const isDeepEqual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Why --go-live must refuse, or [] when it may go ahead.
 * plan: the plan file now. onMain: the same file as merged to origin/main (or null).
 * checked: checkPlan(plan). made: the <plan>.made.json record (or null).
 */
export function goLiveRefusals(plan, onMain, checked, made, campaign) {
  const no = [];
  const g = plan.go_ahead;
  if (!g) return [`no go-ahead from Ryan is recorded in the plan (go_ahead is empty)`];
  if (g.by !== "Ryan") no.push(`the go-ahead is from "${g.by}", not Ryan`);
  if (!g.at || Number.isNaN(Date.parse(g.at))) no.push("the go-ahead has no date and time (at)");
  if (!String(g.quote ?? "").trim()) no.push("the go-ahead does not quote Ryan's words (quote)");
  if (!String(g.where ?? "").trim()) no.push("the go-ahead does not say where Ryan said yes (where)");
  if (!Array.isArray(g.campaigns) || !g.campaigns.includes(campaign)) no.push(`Ryan's yes does not name ${campaign}`);
  if (!onMain) no.push("the plan is not on main: the go-ahead goes in through a PR first");
  else if (!isDeepEqual(onMain.go_ahead, g)) no.push("the go-ahead here differs from the one merged to main");
  if (checked.problems.length) no.push(...checked.problems.map((p) => `plan problem: ${p}`));
  const camp = checked.campaigns.find((c) => c.name === campaign);
  if (!camp) return [...no, `${campaign} is not in the plan`];
  const daily = camp.adSets.reduce((a, s) => a + s.daily_budget_usd, 0);
  const allDaily = checked.counts.daily_usd;
  if (!(g.daily_usd >= allDaily)) no.push(`the plan's daily budgets add up to $${allDaily}, more than the $${g.daily_usd} a day Ryan approved`);
  if (!(g.groups_total_usd >= checked.counts.groups_total_usd)) {
    no.push(`campaign group totals add up to $${checked.counts.groups_total_usd}, more than the $${g.groups_total_usd} Ryan approved`);
  }
  for (const s of camp.adSets) {
    for (const a of s.ads) if (!a.ok) no.push(`${s.name}: ${a.name} fails the hash check: ${a.reasons.join("; ")}`);
  }
  const m = made?.campaigns?.[campaign];
  if (!m?.id) no.push(`${campaign} was never made as a draft (no id in the .made.json record)`);
  else {
    for (const s of camp.adSets) {
      const ms = m.ad_sets?.[s.name];
      if (!ms?.id) no.push(`${s.name} was never made as a draft`);
      else if (!ms.conversions?.length) no.push(`${s.name} has no conversion attached (LinkedIn will not run it)`);
      for (const a of s.ads.filter((x) => x.ok)) if (!ms?.ads?.[a.name]?.id) no.push(`${s.name}: ${a.name} was never made as a draft`);
    }
  }
  if (daily <= 0) no.push(`${campaign} has no daily budget`);
  return no;
}
