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

test("EOB source points at the CMS page on reading an EOB (the old HealthCare.gov glossary URL is a 404); the Spanish labels are flagged as Spanish", () => {
  for (const k of ["eob", "eob_es"]) {
    assert.match(SOURCES[k].url, /cms\.gov\/initiatives\/your-patient-rights\/medical-bill-rights\/get-help\/medical-bill-guides-resources\/how-read-health-insurance-explanation-benefits$/);
    assert.ok(!SOURCES[k].url.includes("healthcare.gov/glossary/explanation-of-benefits"));
  }
  for (const k of ["rights_es", "eob_es", "eobsample_es", "eobterms_es"]) assert.equal(SOURCES[k].es, true, k + " has a Spanish label");
  for (const k of ["eob", "eobsample", "eobterms", "rights"]) assert.ok(!SOURCES[k].es, k);
});

test("balance-billing claims keep a citation that says it: the CMS terms page stays on the EOB cards and the EOB FAQ answer, next to the how-to-read page (2026-10-19)", () => {
  const terms = "https://www.cms.gov/medical-bill-rights/help/guides/health-insurance-terms";
  assert.equal(SOURCES.eobterms.url, terms);
  assert.equal(SOURCES.eobterms_es.url, terms);
  for (const lang of ["en", "es"]) {
    for (const o of [{}, { eobOwe: 250 }]) {
      const c = card({ ...eobBase, ...o }, "eob", lang);
      const urls = c.sources.map((s) => s.url);
      assert.ok(urls.includes(terms), lang + " eob card cites the terms page");
      assert.ok(urls.some((u) => u.includes("how-read-health-insurance-explanation-benefits")), lang + " eob card cites the how-to-read page");
    }
    assert.ok(FAQ[lang].find((f) => f.id === "eob").src.some((k) => SOURCES[k].url === terms), lang + " FAQ eob");
  }
});

test("rules-checked date was bumped after the 2026-10-19 re-verification", () => {
  assert.equal(RULES_CHECKED, "2026-10-19");
});

// ---- insurance denial appeal -------------------------------------------------------------------------------------------
import fs from "node:fs";
import { letter, LETTER_NAMES } from "../web/letters.js";
import { addDays, FAQ, STR } from "../web/rules.js";

const ins = { ...base, collections: false, denied: true, surprise: "no", denialDate: "2026-10-01" };

test("denied claim: the appeal card has a letter, a 180-day deadline from the notice date, and the HealthCare.gov appeal and external review sources", () => {
  const c = card(ins, "appeal");
  assert.equal(c.letter, "appeal");
  assert.equal(c.deadline, addDays("2026-10-01", 180));
  assert.equal(c.daysLeft, 167);
  assert.ok(!c.soft, "180 days is a hard deadline");
  const urls = c.sources.map((s) => s.url);
  assert.ok(urls.includes("https://www.healthcare.gov/appeal-insurance-company-decision/internal-appeals/"));
  assert.ok(urls.includes("https://www.healthcare.gov/appeal-insurance-company-decision/external-review/"));
  for (const part of [/180 days/, /30 days/, /60 days/, /external review/, /must accept/, /Medicare and Medicaid/]) assert.match(c.why, part);
});

test("denied claim: no notice date means no countdown; a future or junk date is ignored", () => {
  assert.equal(card({ ...ins, denialDate: "" }, "appeal").deadline, null);
  assert.equal(card({ ...ins, denialDate: "2027-01-01" }, "appeal").deadline, null);
  assert.equal(card({ ...ins, denialDate: "not a date" }, "appeal").deadline, null);
});

test("denied claim, Spanish: same card, same deadline, Spanish words", () => {
  const es = card(ins, "appeal", "es");
  assert.equal(es.deadline, addDays("2026-10-01", 180));
  assert.match(es.title, /Apele/);
  assert.match(es.why, /apelación interna/);
  assert.match(es.why, /revisión externa/);
});

test("uninsured or not denied: no appeal card", () => {
  assert.ok(!card({ ...ins, denied: false }, "appeal"));
  assert.ok(!card({ ...ins, insured: false }, "appeal"));
});

test("appeal letter goes to the health plan, carries the member and claim numbers, quotes the real timelines, and leaves blanks instead of inventing", () => {
  const t = letter("appeal", { name: "Ana Ruiz", plan: "Acme Health", planAddress: "PO Box 1", memberId: "ZX123", claimNumber: "C-9", denialDate: "2026-10-01", denialReason: "not medically necessary", today: "October 14, 2026" });
  assert.match(t, /^Ana Ruiz\n/);
  assert.match(t, /Acme Health\nAppeals Department\nPO Box 1/);
  assert.match(t, /Member ID ZX123, claim number C-9/);
  assert.match(t, /denial notice is dated October 1, 2026/);
  assert.match(t, /internal appeal/);
  assert.match(t, /30 days if this is for care I have not yet received, and within 60 days/);
  assert.match(t, /how to ask for an external review/);
  assert.ok(!/Billing Department/.test(t), "an appeal is not addressed to the provider");
  const blank = letter("appeal", {});
  for (const b of ["[Health plan name]", "[Appeals address from your denial notice]", "[Member ID]", "[Claim number]", "[Date on the denial notice]", "[write the reason from the denial notice]"]) assert.ok(blank.includes(b), b);
  assert.ok(LETTER_NAMES.appeal);
});

// ---- the EOB explainer -----------------------------------------------------------------------------------------------
const eobBase = { ...base, collections: false, denied: false, surprise: "no", amount: 900 };

test("EOB card on every insured path; the plain explainer when no EOB amount was typed", () => {
  for (const o of [{}, { denied: true }, { surprise: "yes" }, { surprise: "unsure" }]) {
    const c = card({ ...eobBase, ...o }, "eob");
    assert.ok(c, JSON.stringify(o));
    assert.equal(c.letter, null);
    for (const part of [/not a bill/, /allowed amount/, /What You Owe/, /may not bill you the difference/]) assert.match(c.why, part);
  }
  assert.ok(!card({ ...eobBase, insured: false }, "eob"));
});

test("EOB card: bill higher than the EOB amount flags the gap, offers the corrected-bill letter, and names both ways it can be legitimate", () => {
  const c = card({ ...eobBase, eobOwe: 250 }, "eob");
  assert.equal(c.letter, "eob");
  assert.equal(c.title, "Your bill is $650 more than your EOB says you owe");
  assert.match(c.why, /earlier balance/);
  assert.match(c.why, /out of your plan's network/);
  assert.match(c.action, /No Surprises Act/);
  const urls = c.sources.map((s) => s.url);
  assert.ok(urls.some((u) => u.includes("how-read-health-insurance-explanation-benefits")));
  assert.ok(urls.some((u) => u.includes("11819-sample-explanation-benefits")));
  assert.equal(c.priority, 0);
});

test("EOB card: bill equal to or lower than the EOB amount says so and gives no letter; under $1 apart is not a gap", () => {
  for (const eobOwe of [900, 1000]) {
    const c = card({ ...eobBase, eobOwe }, "eob");
    assert.equal(c.letter, null);
    assert.equal(c.title, "Your bill is not higher than your EOB says you owe");
  }
  assert.equal(card({ ...eobBase, eobOwe: 899.5 }, "eob").letter, null);
  assert.equal(card({ ...eobBase, eobOwe: 899 }, "eob").letter, "eob");
});

test("EOB card in Spanish mirrors the gap", () => {
  const c = card({ ...eobBase, eobOwe: 250 }, "eob", "es");
  assert.equal(c.title, "Su factura es $650 mayor que lo que su EOB dice que usted debe");
  assert.match(c.action, /Ley Sin Sorpresas/);
});

test("EOB letter asks for a corrected bill, states the gap, and does not assume the provider is in network", () => {
  const t = letter("eob", { name: "Ana" }, { amount: 900, eobOwe: 250 });
  assert.match(t, /says I owe \$250/);
  assert.match(t, /\$900, which is \$650 more/);
  assert.match(t, /If you are a network provider for my plan/);
  assert.match(t, /corrected bill/);
  assert.match(t, /place the account on hold/);
  assert.match(letter("eob", {}, {}), /\[amount the EOB says you owe\]/);
});

test("both new letters, the denial date and the EOB amount are wired into the page, with Spanish notes", () => {
  const html = fs.readFileSync(new URL("../web/index.html", import.meta.url), "utf8");
  for (const needle of ['id="denialDate"', 'id="eobOwe"', 'appeal: ["name"', "denialDate: checkDate", "eobOwe: Number", 'data-show="denied"', "appeal: \"Esta carta va en inglés", "eob: \"Esta carta va en inglés"]) {
    assert.ok(html.includes(needle), needle);
  }
});

test("FAQ gained the EOB and denial questions, in both languages, each citing its sources", () => {
  for (const l of ["en", "es"]) {
    const ids = FAQ[l].map((f) => f.id);
    assert.ok(ids.includes("eob") && ids.includes("denial"), l);
    assert.deepEqual(FAQ[l].find((f) => f.id === "denial").src, ["appeal", "external"]);
  }
  assert.match(FAQ.en.find((f) => f.id === "denial").a, /180 days.*30 days.*60 days.*4 months.*45 days/);
  assert.deepEqual(Object.keys(STR.es).sort(), Object.keys(STR.en).sort());
});

test("the appeal countdown chip carries its own scope: most private plans only, Medicare and Medicaid use their notice (no Medicare or Medicaid numbers)", () => {
  for (const [lang, scope, other] of [["en", /most private plans/, /Medicare or Medicaid, use the deadline on your notice/], ["es", /mayoría de los planes privados/, /Medicare o Medicaid, use la fecha límite de su aviso/]]) {
    const c = card(ins, "appeal", lang);
    assert.match(c.deadlineLabel, scope);
    assert.match(c.deadlineLabel, other);
    assert.match(c.deadlineLabel, /180/);
    assert.ok(!/\b(60|120|90)\s*(days|días)/.test(c.deadlineLabel), "no unverified Medicare or Medicaid number");
  }
});

test("the EOB prompt does not depend on the desktop layout (the form sits above the cards on a phone)", () => {
  for (const l of ["en", "es"]) assert.ok(!/left|izquierda/i.test(STR[l].eob_act), l);
});
