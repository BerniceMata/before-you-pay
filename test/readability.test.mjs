// Fifth-grade audit (report mode). Scores every visible English string on the tool with the Flesch-Kincaid grade level
// and prints the ones above grade 6, worst first. It does NOT fail on a high score yet, so the suite stays green.
//   node --test test/readability.test.mjs          prints the report
//   READABILITY_STRICT=1 node --test test/...      fails if any string is above the limit (flip this on once the list is empty)
//
// Grade = 0.39 * (words / sentences) + 11.8 * (syllables / words) - 15.59   (Flesch and Kincaid, 1975). Plain JS, no dependency.
//
// What counts as a string: STR.en (card titles and bodies, except the *_ask keys, which are first-person letter text that a
// billing office reads), the state charity-care summaries, the FAQ questions and answers, every static English string on
// the page (the keys of T in index.html: questions, labels, hints), and the dynamic messages in UI.en.
//
// Names of laws, forms, agencies, and the exact words a patient must say to a billing office are EXEMPT: each is swapped for
// one short word before scoring, so a title is not "improved" by dropping a term the patient needs word for word.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { STR, FAQ, STATE_CHARITY } from "../web/rules.js";

export const LIMIT = 6;
const MIN_WORDS = 15;   // under this the formula is noisy; the report marks these low confidence

// Terms that stay as written. Longest first so "Good Faith Estimate" wins over "Estimate".
export const EXEMPT = [
  "Centers for Medicare & Medicaid Services", "Texas Health and Safety Code", "Health and Safety Code", "Hospital Fair Pricing Act",
  "No Surprises Act", "Good Faith Estimate", "Explanation of Benefits", "financial assistance", "Financial assistance", "charity care",
  "itemized bill", "internal appeal", "external review", "federal poverty level", "validation notice", "medical necessity", "plain-language summary", "cost-sharing", "in-network",
  "out-of-network", "balance billing", "balance bills", "Section 501(r)", "Attorney General", "Medicaid", "Medicare", "HIPAA", "FDCPA", "CFPB", "EOB", "CMS", "IRS", "GFE",
  "Before You Pay", "Mitchell Nicholas", "SB 490", "RCW 70.170.060",
].sort((a, b) => b.length - a.length);

export function syllables(word) {
  let w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const m = w.match(/[aeiouy]{1,2}/g);
  return Math.max(1, m ? m.length : 1);
}

/** Clean a string into plain prose: no HTML, exempt terms swapped for "term", numbers and phone numbers kept as one-syllable words. */
export function prose(raw) {
  let s = String(raw).replace(/<[^>]*>/g, " ").replace(/&middot;|·/g, ". ").replace(/&amp;/g, "&");
  for (const t of EXEMPT) s = s.split(t).join("term");
  s = s.replace(/U\.S\./g, "US").replace(/e\.g\./g, "for example").replace(/\$?\d[\d,.\-()/]*\d|\$?\d/g, "num");
  return s;
}

export function grade(raw) {
  const s = prose(raw);
  // a sentence ends at . ! ? followed by a space or the end; text with no terminal mark is one sentence
  const sentences = s.split(/[.!?]+(?:\s+|$)/).filter((x) => /[a-z]/i.test(x));
  const words = (s.match(/[A-Za-z][A-Za-z'\-]*/g) || []).flatMap((w) => w.split("-")).filter(Boolean);
  if (!words.length) return { grade: 0, words: 0, sentences: 0 };
  const syl = words.reduce((n, w) => n + (w === "num" ? 1 : syllables(w)), 0);
  const nSent = Math.max(1, sentences.length);
  return { grade: 0.39 * (words.length / nSent) + 11.8 * (syl / words.length) - 15.59, words: words.length, sentences: nSent };
}

// ---- collect the visible English strings ------------------------------------------------------------------------------
const html = fs.readFileSync(new URL("../web/index.html", import.meta.url), "utf8");
const script = html.slice(html.indexOf('<script type="module">'), html.indexOf("</script>", html.indexOf('<script type="module">')));
const { T, UI } = new Function("lang", script.slice(script.indexOf("const T = {"), script.indexOf("const u = () => UI[lang];")) + "; return { T, UI };")("en");

export function collect() {
  const out = [];
  const add = (src, key, text) => { if (typeof text === "string" && /[a-z]{3}/i.test(text)) out.push({ src, key, text: text.trim() }); };
  const en = STR.en;
  for (const [k, v] of Object.entries(en)) {
    if (k.endsWith("_ask") || k === "dup_ask" || k === "qty_ask") continue;
    if (typeof v === "function") add("STR", k, k === "gfe_t" ? v("1,400") : v(2));
    else add("STR", k, v);
  }
  // fragments that attach to another string are scored together with it, not alone
  const attach = { fap_unsure: "fap_why", fap_yes: "fap_why" };
  for (const [k, whole] of Object.entries(attach)) {
    const i = out.findIndex((o) => o.key === k); if (i >= 0) out.splice(i, 1);
    out.push({ src: "STR", key: `${k}+${whole}`, text: en[k] + en[whole] });
  }
  for (const [k, v] of Object.entries(en)) if (/^(itemized_tx|state_fed|gfe_protect|gfe_late|coll_tx|coll_np|coll_late)$/.test(k)) {
    const i = out.findIndex((o) => o.key === k); if (i >= 0) out[i].text = v.trim();
  }
  for (const [st, v] of Object.entries(STATE_CHARITY)) add("STATE", st, v.en);
  for (const f of FAQ.en) { add("FAQ.q", f.id, f.q); add("FAQ.a", f.id, f.a); }
  for (const k of Object.keys(T)) add("PAGE", k.slice(0, 40), k);
  for (const [k, v] of Object.entries(UI.en)) {
    if (k === "fields" || k === "kinds" || k === "esnote" || k === "about") continue;
    if (typeof v === "function") { try { add("UI", k, v(2, "x", "y", "z")); } catch (e) { /* skip */ } } else add("UI", k, v);
  }
  return out;
}

export function audit() {
  return collect().map((o) => ({ ...o, ...grade(o.text) })).sort((a, b) => b.grade - a.grade);
}

test("grade formula: plain text scores low, dense text scores high, numbers do not split sentences", () => {
  assert.ok(grade("Look at the bill. Call the office. Ask for a new bill.").grade < 2);
  assert.ok(grade("Notwithstanding the aforementioned administrative determination, reimbursement necessitates substantiation.").grade > 14);
  assert.equal(grade("It costs $12.50 under 45 CFR 164.524. Then call 1-800-985-3059.").sentences, 2);
  assert.equal(syllables("hospital"), 3);
  assert.equal(syllables("bill"), 1);
  assert.equal(syllables("estimate"), 3);
});

test("exempt terms do not count against a string", () => {
  assert.ok(grade("Get your Explanation of Benefits.").grade < grade("Get your Explanation of Benefits.".replace("Explanation of Benefits", "documentation")).grade);
});

test("READABILITY report: strings above grade 6, worst first (report mode, does not fail)", (t) => {
  const rows = audit();
  const over = rows.filter((r) => r.grade > LIMIT);
  const confident = over.filter((r) => r.words >= MIN_WORDS);
  const lines = [
    `# readability: ${rows.length} strings scored, ${over.length} above grade ${LIMIT} (${confident.length} with ${MIN_WORDS}+ words, ${over.length - confident.length} low confidence)`,
    ...over.map((r) => `# ${r.grade.toFixed(1).padStart(5)}  w=${String(r.words).padStart(3)}${r.words < MIN_WORDS ? "*" : " "} ${r.src}:${r.key}  ${r.text.slice(0, 90).replace(/\s+/g, " ")}`),
  ];
  for (const l of lines) console.log(l);
  t.diagnostic(`${over.length} of ${rows.length} strings above grade ${LIMIT}`);
  assert.ok(rows.length > 100, "collected too few strings; the extraction broke");
  if (process.env.READABILITY_STRICT) assert.equal(over.length, 0, `${over.length} strings above grade ${LIMIT}`);
});
