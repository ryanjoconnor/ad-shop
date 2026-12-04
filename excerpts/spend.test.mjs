// Tests from Ad Shop's suite for the image spend ledger, unchanged apart from
// the notes. No network, no files. Run from the top of the repo: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { spent, creditLeft, record, guard, correctTo, summary, STAGES } from "./spend.mjs";

const ledger = () => ({ credit_usd: 50, margin_usd: 2, concept_cap_usd: 5, entries: [{ stage: "before-ledger", concept: null, cost_usd: 11.8 }] });

test("the ledger adds up in all and per concept", () => {
  // GUARDS: 20 November 2026. $11.80 went on images before any ledger existed.
  // Now every call is a line, and the totals per ad must add up.
  const l = ledger();
  record(l, { stage: "art-direction", concept: "c001-a", cost_usd: 0.15 });
  record(l, { stage: "production", concept: "c001-a", cost_usd: 0.018 });
  record(l, { stage: "production", concept: "c002-b", cost_usd: 0.3 });
  assert.equal(spent(l, "c001-a"), 0.17);
  assert.equal(spent(l), 12.27);
  assert.equal(creditLeft(l), 37.73);
  assert.deepEqual(summary(l).byConcept, { "c001-a": 0.17, "c002-b": 0.3 });
  assert.ok(STAGES.includes("art-direction") && STAGES.includes("production"));
});

test("every line needs a known stage and a cost", () => {
  // GUARDS: a call recorded with no cost, which would make the totals look lower than the bill.
  assert.throws(() => record(ledger(), { stage: "launch", cost_usd: 1 }));
  assert.throws(() => record(ledger(), { stage: "production" }));
});

test("guard stops a batch over the run limit, the concept cap or the credit left", () => {
  // GUARDS: one ad's pictures costing more than the $5 Ryan set per ad, and a
  // batch running out of credit half-way, leaving half a set of pictures.
  const l = ledger();
  assert.deepEqual(guard(l, { concept: "c001-a", estimate: 0.6, maxRun: 1 }), []);
  assert.equal(guard(l, { concept: "c001-a", estimate: 1.2, maxRun: 1 }).length, 1);
  record(l, { stage: "art-direction", concept: "c001-a", cost_usd: 4.5 });
  const capped = guard(l, { concept: "c001-a", estimate: 0.6, maxRun: 1 });
  assert.equal(capped.length, 1);
  assert.match(capped[0], /cap/);
  record(l, { stage: "research", cost_usd: 32 });
  const broke = guard(l, { concept: "c002-b", estimate: 0.6, maxRun: 1 });
  assert.match(broke.join(" "), /credit left/);
});

test("correctTo brings the ledger to the dashboard's balance", () => {
  // GUARDS: the ledger drifting from the real balance, since some models bill
  // by usage and the price shown before a call is an estimate.
  const l = ledger();
  const line = correctTo(l, 36.5);
  assert.equal(line.stage, "correction");
  assert.equal(creditLeft(l), 36.5);
  assert.equal(correctTo(l, 36.5), null);
});
