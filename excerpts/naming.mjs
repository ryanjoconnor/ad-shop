// Builds and parses every campaign, ad set, ad and tracking link name.
//
// Excerpt from Ad Shop's production code (lib/naming.mjs), unchanged apart
// from this header, one comment that named a private repo, and the command
// line, which is left out. The naming rules are a document in the private
// repo; this file is their one implementation. No dependencies.
//
// Why it matters: every result Ad Shop reads back (LinkedIn's spend and
// clicks, the site's sessions, HubSpot's paid enrollments) is joined on the
// three names this file builds, carried in the link's UTM parameters. A name
// typed by hand would break the join, so nobody types one.

export const SEP = "__";

export const PROGRAMS = ["leadership", "catchup", "champions", "bundle", "general"];
export const OBJECTIVES = ["conv", "lead", "traffic", "aware"];
export const GEOS = ["us", "na", "uk", "eu", "anz", "global"];
export const FORMATS = ["single", "carousel", "video", "doc", "text", "convo", "story", "short"];
export const PLATFORMS = ["linkedin", "meta", "youtube", "tiktok"];

/** utm_medium per platform. */
export const MEDIUM = {
  linkedin: "paid_social",
  meta: "paid_social",
  tiktok: "paid_social",
  youtube: "paid_video",
};

/** Our sites cut each campaign field at 100 characters. */
export const UTM_MAX = 100;
export const AUDIENCE_MAX = 24;
export const CONCEPT_MAX = 28;

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const CONCEPT = /^c\d{3}-[a-z0-9]+(-[a-z0-9]+)*$/;
const VARIANT = /^v[1-9]\d*$/;
const MONTH = /^20\d{2}(0[1-9]|1[0-2])$/;
const TEST = /^t[1-9]\d*$/;

function oneOf(name, value, list) {
  if (!list.includes(value)) throw new Error(`${name} "${value}" is not one of: ${list.join(", ")}`);
}

function matches(name, value, re, max) {
  if (typeof value !== "string" || !re.test(value)) throw new Error(`${name} "${value}" is not in the right format`);
  if (max && value.length > max) throw new Error(`${name} "${value}" is longer than ${max} characters`);
}

function capped(label, value) {
  if (value.length > UTM_MAX) throw new Error(`${label} "${value}" is longer than ${UTM_MAX} characters`);
  return value;
}

export function campaignName({ program, objective, month }) {
  oneOf("program", program, PROGRAMS);
  oneOf("objective", objective, OBJECTIVES);
  matches("month", month, MONTH);
  return capped("campaign name", [program, objective, month].join(SEP));
}

/** The ad set's own part: {audience}__{geo}[__tN]. Also the utm_term. */
export function adSetTerm({ audience, geo, test }) {
  matches("audience", audience, SLUG, AUDIENCE_MAX);
  oneOf("geo", geo, GEOS);
  const parts = [audience, geo];
  if (test !== undefined && test !== null && test !== "") {
    matches("test", test, TEST);
    parts.push(test);
  }
  return parts.join(SEP);
}

export function adSetName(fields) {
  return capped("ad set name", campaignName(fields) + SEP + adSetTerm(fields));
}

export function adName({ concept, variant, format, platform }) {
  matches("concept_id", concept, CONCEPT, CONCEPT_MAX);
  matches("variant", variant, VARIANT);
  oneOf("format", format, FORMATS);
  oneOf("platform", platform, PLATFORMS);
  return capped("ad name", [concept, variant, format, platform].join(SEP));
}

/** The ad's link: the landing page plus the five UTM parameters. */
export function trackingUrl(fields) {
  const { landing } = fields;
  let url;
  try {
    url = new URL(landing);
  } catch {
    throw new Error(`landing "${landing}" is not a full URL`);
  }
  if (url.protocol !== "https:") throw new Error("landing must be https");
  for (const key of [...url.searchParams.keys()]) {
    if (key.startsWith("utm_")) throw new Error(`landing already carries ${key}`);
  }
  const ad = adName(fields);
  url.searchParams.set("utm_source", fields.platform);
  url.searchParams.set("utm_medium", MEDIUM[fields.platform]);
  url.searchParams.set("utm_campaign", campaignName(fields));
  url.searchParams.set("utm_term", adSetTerm(fields));
  url.searchParams.set("utm_content", ad);
  return url.toString();
}

/** Lead-form hidden fields: the same values the link would carry. */
export function leadFormFields(fields) {
  return {
    utm_campaign: campaignName(fields),
    utm_term: adSetTerm(fields),
    utm_content: adName(fields),
  };
}

function tryParse(fn) {
  try {
    return fn();
  } catch {
    return null;
  }
}

/** Parses an ad name, or returns null. Never guesses. */
export function parseAdName(name) {
  const p = String(name || "").split(SEP);
  if (p.length !== 4) return null;
  const [concept, variant, format, platform] = p;
  const fields = { concept, variant, format, platform };
  return tryParse(() => adName(fields) === name && fields);
}

export function parseCampaignName(name) {
  const p = String(name || "").split(SEP);
  if (p.length !== 3) return null;
  const [program, objective, month] = p;
  const fields = { program, objective, month };
  return tryParse(() => campaignName(fields) === name && fields);
}

export function parseAdSetName(name) {
  const p = String(name || "").split(SEP);
  if (p.length !== 5 && p.length !== 6) return null;
  const [program, objective, month, audience, geo, test] = p;
  const fields = { program, objective, month, audience, geo };
  if (test !== undefined) fields.test = test;
  return tryParse(() => adSetName(fields) === name && fields);
}
