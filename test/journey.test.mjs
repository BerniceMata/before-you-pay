// Bill-journey changes (2026-10-14): verified credit-report wording, working EOB source, appeal letter, EOB explainer. node --test, no network.
import { test } from "node:test";
import assert from "node:assert/strict";
import { rightsFor, SOURCES, RULES_CHECKED } from "../web/rules.js";

const base = { state: "TX", setting: "hospital", insured: true, amount: 1200, billDate: "2026-09-20", itemized: true,
  nonprofit: "yes", gfe: false, gfeAmount: 0, surprise: "no", denied: false, collections: true, collectorNotice: "2026-10-01" };
const card = (a, id, lang = "en") => rightsFor(a, "2026-10-14", lang).find((x) => x.id === id);

test("credit-report wording: bureau policy, not law; paid and under $500 left off; one-year wait; the federal rule was vacated; no unverified state clause", () => {
  for (const lang of ["en", "es"]) {
    const c = card(base, "collections", lang);
    assert.match(c.why, lang === "en" ? /a policy of their own, not a law/ : /tienen una política propia, no una ley/);
    assert.match(c.why, lang === "en" ? /paid or that started under \$500/ : /ya se pagaron.*menos de \$500/);
    assert.match(c.why, lang === "en" ? /wait a year/ : /Esperan un año/);
    assert.match(c.why, /2025/);
    assert.ok(!/state may go further|su estado puede ir más lejos/.test(c.why));
    const urls = c.sources.map((s) => s.url);
    assert.ok(urls.some((u) => u.includes("consumerfinance.gov/rules-policy/final-rules/prohibition-on-creditors")));
    assert.ok(urls.some((u) => u.includes("newsroom.transunion.com")));
  }
});

test("EOB source points at the CMS terms page (the old HealthCare.gov glossary URL is a 404)", () => {
  for (const k of ["eob", "eob_es"]) {
    assert.match(SOURCES[k].url, /cms\.gov\/medical-bill-rights\/help\/guides\/health-insurance-terms/);
    assert.ok(!SOURCES[k].url.includes("healthcare.gov/glossary/explanation-of-benefits"));
  }
});

test("rules-checked date was bumped after the 2026-10-14 re-verification", () => {
  assert.equal(RULES_CHECKED, "2026-10-14");
});
