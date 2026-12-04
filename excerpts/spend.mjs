// The running total of AI image spend across art direction and production:
// one ledger, with a line for every call to the image service (fal.ai) either
// stage makes. Before any batch, guard() adds the batch's estimate to what is
// already spent and stops the batch if it would pass the run's limit, the
// concept's cap or the credit left (with a margin), so a batch never runs out
// of credit half-way.
//
// Excerpt from Ad Shop's production code (scripts/creative/spend.mjs). The
// file reading and writing and the command line are left out; the ledger is
// passed in. The logic is unchanged. No dependencies.

export const STAGES = ["before-ledger", "art-direction", "production", "research", "correction"];

const cents = (n) => Math.round(n * 100) / 100;
const today = () => new Date().toISOString().slice(0, 10);

/** Dollars spent in all, or on one concept (stages 3 and 4 together). */
export function spent(ledger, concept) {
  return cents(ledger.entries.filter((e) => concept === undefined || e.concept === concept).reduce((s, e) => s + (e.cost_usd ?? 0), 0));
}

export const creditLeft = (ledger) => cents(ledger.credit_usd - spent(ledger));

/** One line per fal.ai call. `cost_usd` is the price shown before the call
 *  (fal.ai bills some models by usage, so the dashboard is the final word). */
export function record(ledger, { stage, concept = null, model = null, endpoint = null, request_id = null, cost_usd, what = "" }) {
  if (!STAGES.includes(stage)) throw new Error(`stage "${stage}" is not one of ${STAGES.join(", ")}`);
  if (typeof cost_usd !== "number" || Number.isNaN(cost_usd)) throw new Error("every ledger line needs a cost in dollars");
  const line = { date: today(), stage, concept, model, endpoint, request_id, cost_usd: Math.round(cost_usd * 10000) / 10000, what };
  ledger.entries.push(line);
  return line;
}

/** Why a batch must not run; empty when it may. `conceptCap` is Ryan's cap
 *  for stages 3 and 4 together ($5, 2026-11-30); raising it needs him. */
export function guard(ledger, { concept, estimate, maxRun, conceptCap = ledger.concept_cap_usd }) {
  const stops = [];
  if (estimate > maxRun) stops.push(`the estimate $${estimate.toFixed(2)} is over this run's limit of $${maxRun.toFixed(2)}; re-run with --max-dollars ${Math.ceil(estimate)} if that is intended`);
  if (concept && conceptCap !== undefined) {
    const already = spent(ledger, concept);
    if (already + estimate > conceptCap + 1e-9) stops.push(`${concept} has used $${already.toFixed(2)} of its $${conceptCap.toFixed(2)} cap (art direction and production together); this batch would take it to $${(already + estimate).toFixed(2)}. Raising the cap needs Ryan`);
  }
  const left = creditLeft(ledger);
  const margin = ledger.margin_usd ?? 0;
  if (estimate > left - margin) stops.push(`the fal.ai credit left is about $${left.toFixed(2)}; with a $${margin.toFixed(2)} margin this $${estimate.toFixed(2)} batch could run out half-way. Topping up the credit needs Ryan`);
  return stops;
}

/** A line that brings the ledger to the balance fal.ai's dashboard shows. */
export function correctTo(ledger, balance, what = "corrected to fal.ai's dashboard") {
  const diff = cents(creditLeft(ledger) - balance);
  if (Math.abs(diff) < 0.005) return null;
  return record(ledger, { stage: "correction", cost_usd: diff, what: `${what}: balance $${balance.toFixed(2)}` });
}

export function summary(ledger) {
  const byConcept = {};
  for (const e of ledger.entries) if (e.concept) byConcept[e.concept] = cents((byConcept[e.concept] ?? 0) + e.cost_usd);
  return { credit: ledger.credit_usd, spent: spent(ledger), left: creditLeft(ledger), cap: ledger.concept_cap_usd, byConcept };
}
