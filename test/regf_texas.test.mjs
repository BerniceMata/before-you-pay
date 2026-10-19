// Gap fixes ported 2026-10-19 from the live copy at mitchloveswords.com/bill: the collections countdown (12 CFR 1006.34), the Texas cards
// (Finance Code 392.202, Health and Safety Code chapters 185 and 61), public-hospital wording, the insured/uninsured gate and the
// letter changes. node --test, no network.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { rightsFor, collectionsWindow, assumedReceipt, isFederalHoliday, checkAnyDate, fmtDay, addDays, isUrgent, SOURCES, STR } from "../web/rules.js";
import { letter } from "../web/letters.js";

const base = { state: "TX", setting: "hospital", insured: false, amount: 3200, billDate: "2026-09-01", itemized: false,
  nonprofit: "unsure", gfe: true, gfeAmount: 1800, surprise: "no", denied: false, collections: false };
const coll = { ...base, collections: true, gfe: false };
const find = (a, id, lang = "en", today = "2026-10-13") => rightsFor(a, today, lang).find((x) => x.id === id);
const ids = (a, lang = "en") => rightsFor(a, "2026-10-13", lang).map((x) => x.id);

// ---- the collections countdown ---------------------------------------------------------------------------------------------

test("holidays: the legal public holidays in 5 U.S.C. 6103(a) are recognized, observance days and the day after Thanksgiving are not", () => {
  for (const d of ["2026-01-01", "2027-01-18", "2026-02-16", "2026-05-25", "2026-06-19", "2026-07-04", "2026-09-07", "2026-10-12", "2026-11-11", "2026-11-26", "2026-12-25"]) assert.ok(isFederalHoliday(d), d);
  for (const d of ["2026-07-03", "2026-11-27", "2026-10-13", "2026-12-24"]) assert.ok(!isFederalHoliday(d), d);
});

test("assumed receipt: five days after the notice is sent, not counting Saturdays, Sundays and holidays", () => {
  assert.equal(assumedReceipt("2026-10-14"), "2026-10-21");   // Wed: Thu, Fri, Mon, Tue, Wed
  assert.equal(assumedReceipt("2026-10-08"), "2026-10-16");   // Columbus Day (Mon Oct 12) is skipped
  assert.equal(assumedReceipt("2026-11-20"), "2026-11-30");   // Fri: Mon 23, Tue 24, Wed 25, Fri 27 (Thanksgiving skipped), Mon 30
  assert.equal(assumedReceipt("2026-10-01"), "2026-10-08");
});

test("the last day to dispute: the printed date wins, then 30 days from receipt, then only the letter's date gives an early date that is not the deadline", () => {
  const w = collectionsWindow;
  assert.deepEqual(w({ notice: "2026-10-01", end: "2026-11-05", received: "2026-10-04" }, "2026-10-13"), { date: "2026-11-05", basis: "printed" });
  assert.deepEqual(w({ end: "2026-12-01" }, "2026-10-13"), { date: "2026-12-01", basis: "printed" });   // a printed last day is normally ahead of today
  assert.deepEqual(w({ notice: "2026-10-01", received: "2026-10-04" }, "2026-10-13"), { date: "2026-11-03", basis: "received" });
  const early = w({ notice: "2026-10-01", received: "2026-12-01" }, "2026-10-13");   // a receipt date in the future is ignored
  assert.deepEqual(early, { date: "2026-10-31", basis: "early", assumedEnd: addDays("2026-10-08", 30) });
  assert.equal(w({ notice: "2026-12-01" }, "2026-10-13"), null);
  assert.equal(w({ end: "not a date" }, "2026-10-13"), null);
  assert.equal(w({}, "2026-10-13"), null);
  assert.equal(w(undefined, "2026-10-13"), null);
});

test("checkAnyDate accepts a future date (the printed last day) and rejects junk; fmtDay prints month and day", () => {
  assert.deepEqual(checkAnyDate("2030-01-05"), { value: "2030-01-05", issue: "" });
  assert.deepEqual(checkAnyDate("2026-02-30"), { value: "", issue: "bad_date" });
  assert.deepEqual(checkAnyDate(""), { value: "", issue: "" });
  assert.equal(fmtDay("2026-11-07"), "November 7");
});

test("collections card by basis: printed date, received date, early date, each with its own label; only the early one asks for the printed date", () => {
  const printed = find({ ...coll, collectorNotice: "2026-10-01", collectorEnd: "2026-10-20" }, "collections");
  assert.equal(printed.deadline, "2026-10-20");
  assert.equal(printed.daysLeft, 7);
  assert.ok(!printed.early);
  assert.equal(printed.deadlineLabel, "Dispute deadline (the last day printed on the collector's notice)");
  assert.ok(isUrgent(printed));
  const recv = find({ ...coll, collectorNotice: "2026-10-01", collectorReceived: "2026-10-05" }, "collections");
  assert.equal(recv.deadline, "2026-11-04");
  assert.equal(recv.deadlineLabel, "Dispute deadline (30 days after you received the notice)");
  assert.ok(!recv.early);
  const early = find({ ...coll, collectorNotice: "2026-10-01" }, "collections");
  assert.equal(early.early, true);
  assert.match(early.why, /the last day around November 7\./);
  assert.match(early.why, /enter it on the form/);
  assert.ok(!/Find the last day to dispute printed/.test(early.why));
  const none = find(coll, "collections");
  assert.equal(none.deadline, null);
  assert.match(none.why, /Find the last day to dispute printed on the collector's notice/);
  // the same card in Spanish
  const es = find({ ...coll, collectorNotice: "2026-10-01" }, "collections", "es");
  assert.match(es.why, /alrededor del 7 de noviembre/);
  assert.match(es.deadlineLabel, /Fecha segura anticipada/);
});

test("an early date that has passed is not urgent and not called a missed deadline", () => {
  const r = find({ ...coll, collectorNotice: "2026-08-01" }, "collections");
  assert.ok(r.early && r.daysLeft < 0);
  assert.ok(!isUrgent(r));
  // a hard (printed) date that has passed is still urgent-red territory
  assert.ok(isUrgent(find({ ...coll, collectorEnd: "2026-10-10" }, "collections")));
});

test("collections card sources: Reg F sections and the credit-bureau sources, plus the 501(r) source for a nonprofit or the definition for a public hospital", () => {
  const u = (o) => find({ ...coll, ...o }, "collections").sources.map((s) => s.url);
  const nonprofit = u({ nonprofit: "yes" });
  assert.ok(nonprofit.includes(SOURCES.regf34.url) && nonprofit.includes(SOURCES.regf38.url) && nonprofit.includes(SOURCES.bureaus.url) && nonprofit.includes(SOURCES.cfpbmed.url));
  assert.ok(nonprofit.includes(SOURCES.eca.url) && !nonprofit.includes(SOURCES.hospdef.url));
  const gov = u({ nonprofit: "government" });
  assert.ok(gov.includes(SOURCES.hospdef.url) && !gov.includes(SOURCES.eca.url));
  const forprofit = u({ nonprofit: "no" });
  assert.ok(!forprofit.includes(SOURCES.eca.url) && !forprofit.includes(SOURCES.hospdef.url));
});

test("collections card: a nonprofit gets the 501(r) collection limit, a public hospital is asked whether 501(r) applies, a for-profit gets neither", () => {
  const why = (nonprofit) => find({ ...coll, nonprofit }, "collections").why;
  assert.match(why("yes"), /A nonprofit hospital also has limits/);
  assert.match(why("unsure"), /A nonprofit hospital also has limits/);
  assert.ok(!/A nonprofit hospital also has limits/.test(why("government")));
  assert.match(why("government"), /Ask whether section 501\(r\) covers this hospital/);
  assert.ok(!/nonprofit hospital also|section 501\(r\) covers/.test(why("no")));
});

// ---- Texas -----------------------------------------------------------------------------------------------------------------

test("Texas: the itemized-bill card (chapter 185 as amended by HB 216) shows for every Texas user and carries its three sources", () => {
  const c = find(base, "tx185");
  assert.equal(c.letter, "itemized");
  assert.deepEqual(c.also, []);
  assert.match(c.why, /no later than 30 days after it receives the final payment from your insurer/);
  assert.match(c.why, /A provider may not pursue debt collection until it has complied/);
  assert.match(c.why, /federally qualified health centers/);
  assert.match(c.why, /Texas Hospital Association/);
  assert.deepEqual(c.sources.map((s) => s.url), [SOURCES.tx185.url, SOURCES.tx185hb216.url, SOURCES.tha185.url]);
  assert.match(find({ ...base, itemized: true }, "tx185").action, /Keep the date you got it/);
  assert.match(find(coll, "tx185").action, /collector letter also asks the collector/);
  assert.deepEqual(find(coll, "tx185").also, ["validation"]);
  assert.match(c.action, /which date it was first sent to you/);
  assert.match(find(base, "itemized").why, /see the Texas card below/);
  assert.ok(!ids({ ...base, state: "CA" }).includes("tx185"));
});

test("Texas: the collector-file card (Finance Code 392.202) shows only for a Texas user in collections, and points at the collector letter", () => {
  const c = find(coll, "tx392");
  assert.equal(c.letter, "validation");
  assert.match(c.why, /Texas Finance Code 392\.202/);
  assert.match(c.why, /five business days/);
  assert.match(c.why, /The section sets no deadline of its own for your notice/);
  assert.deepEqual(c.sources.map((s) => s.url), [SOURCES.tx392.url]);
  assert.ok(!ids(base).includes("tx392"));
  assert.ok(!ids({ ...coll, state: "CA" }).includes("tx392"));
  assert.match(find(coll, "collections").why, /see the cards on the itemized bill and on wrong information in the collector's file/);
});

test("Texas: the chapter 61 county or hospital district card shows for a Texas hospital user, with the low state income standard and the less restrictive option", () => {
  const c = find(base, "tx61");
  assert.match(c.why, /21 percent of the federal poverty level/);
  assert.match(c.why, /may set a less restrictive one/);
  assert.match(c.why, /payor of last resort/);
  assert.match(c.action, /within 14 days/);
  assert.deepEqual(c.sources.map((s) => s.url), [SOURCES.tx61.url]);
  assert.ok(!ids({ ...base, setting: "doctor" }).includes("tx61"));
  assert.ok(!ids({ ...base, state: "CA" }).includes("tx61"));
});

test("Texas cards come back in Spanish with the same ids", () => {
  assert.deepEqual(ids(coll, "es"), ids(coll, "en"));
  assert.match(find(coll, "tx185", "es").title, /factura detallada/);
  assert.match(find(coll, "tx392", "es").title, /agencia de cobro/);
  assert.match(find(base, "tx61", "es").title, /condado/);
});

// ---- public hospital, non-residents ----------------------------------------------------------------------------------------

test("non-resident line: on the state-law card, the nonprofit card and the public-hospital card, not on the for-profit card", () => {
  const nonres = /outside the area the hospital serves/;
  assert.match(find({ ...base, state: "CA" }, "fap").action, nonres);
  assert.match(find({ ...base, nonprofit: "yes" }, "fap").action, nonres);
  assert.match(find({ ...base, nonprofit: "government" }, "fap").action, nonres);
  assert.ok(!nonres.test(find({ ...base, nonprofit: "no" }, "fap").action));
});

// ---- the insured question -------------------------------------------------------------------------------------------------

test("insured is true, false or not answered: nothing about estimates or insurance shows until it is answered", () => {
  const open = ids({ ...base, insured: null, gfe: true, surprise: "unsure", denied: true });
  for (const id of ["gfe", "nogfe", "nsa", "appeal", "eob"]) assert.ok(!open.includes(id), id);
  assert.ok(open.includes("itemized"));
  assert.ok(ids({ ...base, insured: false }).includes("gfe"));
  assert.ok(ids({ ...base, insured: false, gfe: false }).includes("nogfe"));
  const yes = ids({ ...base, insured: true, surprise: "yes", denied: true });
  for (const id of ["nsa", "appeal", "eob"]) assert.ok(yes.includes(id), id);
  assert.ok(!yes.includes("gfe") && !yes.includes("nogfe"));
});

test("the estimate dispute card cites who counts as uninsured or self-pay and the dispute process rule", () => {
  const urls = find({ ...base, insured: false }, "gfe").sources.map((s) => s.url);
  assert.ok(urls.includes(SOURCES.gfe610.url) && urls.includes(SOURCES.gfe620.url));
});

// ---- letters ---------------------------------------------------------------------------------------------------------------

const lf = { name: "Sample Person", collector: "Acme Recovery LLC", collectorAddress: "9 Collector Rd, Plano TX", collectorNotice: "2026-10-01", collectorRef: "AR-7731", provider: "Methodist Dallas", state: "TX" };

test("collector letter: file number, the amount in dispute, original-creditor request, the federal cites, and no claim that the dispute is timely", () => {
  const v = letter("validation", lf, { amount: 3200 });
  assert.match(v, /Your file number: AR-7731\nOriginal creditor: Methodist Dallas/);
  assert.match(v, /in the amount of \$3,200\./);
  assert.match(v, /written dispute under 15 U\.S\.C\. 1692g\(b\) and 12 CFR 1006\.38\(d\)\(2\)/);
  assert.match(v, /name and address of the original creditor \(15 U\.S\.C\. 1692g\(a\)\(5\) and 12 CFR 1006\.38\(c\)\)/);
  assert.match(v, /stop collecting the disputed amount until you have mailed me the verification/);
  assert.ok(!/validation period/.test(v));
  assert.ok(!/Please stop collection activity until you have sent this verification/.test(v));
  // the amount the collector claims can differ from the bill: the typed amount wins, a blank stays visible
  assert.match(letter("validation", { ...lf, disputedAmount: "1234.5" }, { amount: 3200 }), /in the amount of \$1,234\.5\./);
  assert.match(letter("validation", lf, {}), /in the amount of \[amount the collector says I owe\]\./);
});

test("collector letter: once a date has passed the citations and the stop-collecting demand are dropped, the request itself stays", () => {
  const v = letter("validation", lf, { amount: 3200, windowPassed: true });
  assert.ok(!/U\.S\.C\.|CFR 1006/.test(v.replace(/Texas Finance Code[^.]*\./, "")));
  assert.match(v, /I dispute this debt in writing, in the amount of \$3,200\./);
  assert.match(v, /verification of the debt/);
  assert.match(v, /the name and address of the original creditor\./);
  assert.match(v, /I ask that you stop collecting the disputed amount while you check it/);
  assert.ok(!/validation period/.test(v));
});

test("collector letter: the Texas notices appear for Texas only, and the other-accounts line is a list request unless the user typed accounts", () => {
  const tx = letter("validation", lf, { amount: 3200 });
  assert.match(tx, /Under Texas Finance Code 392\.202, I am also notifying you in writing that the amount in your file may be inaccurate/);
  assert.match(tx, /Texas Health and Safety Code 185\.002\(e\) says a health care provider may not pursue debt collection unless it has complied/);
  const ca = letter("validation", { ...lf, state: "CA" }, { amount: 3200 });
  assert.ok(!/Texas/.test(ca));
  assert.match(tx, /If you hold any other account in my name, please send me a written list/);
  assert.match(letter("validation", { ...lf, otherAccounts: "Acct 55 (lab), Acct 56 (imaging)" }, {}), /I believe you may also hold these accounts in my name: Acct 55 \(lab\), Acct 56 \(imaging\)\. Please send me your own validation notice for each one\./);
});

test("hospital letters: when the account is already with a collector the hold request asks who has it, not to keep it out of collections", () => {
  const f = { provider: "Methodist Dallas", state: "TX" };
  for (const id of ["itemized", "fap", "nsa", "errors"]) {
    const plain = letter(id, f, {});
    assert.match(plain, /place the account on hold and do not send it to collections/, id);
    const inColl = letter(id, f, { collections: true });
    assert.match(inColl, /tell me whether this account is with a debt collector, and which one/, id);
    assert.ok(!/do not send it to collections/.test(inColl), id);
  }
});

test("hospital letters say 'itemized bill' only when the user has one, and the Texas itemized request quotes the 30 days from the final insurer payment", () => {
  assert.match(letter("errors", {}, { itemized: true }), /I reviewed the itemized bill for the account above/);
  assert.match(letter("errors", {}, { itemized: false }), /I reviewed the bill for the account above/);
  assert.match(letter("itemized", { state: "TX" }), /no later than 30 days after it receives the final payment from a third party such as an insurer/);
  assert.ok(!/Texas/.test(letter("itemized", { state: "CA" })));
});

test("estimate dispute letter: the federal process is claimed only for someone who is not insured", () => {
  const f = { provider: "Methodist Dallas" };
  const un = letter("gfe", f, { amount: 3200, gfeAmount: 1800 });
  assert.match(un, /disputing this bill through the federal patient-provider dispute resolution process/);
  const ins = letter("gfe", f, { amount: 3200, gfeAmount: 1800, insured: true });
  assert.match(ins, /I was given an estimate of \$1,800 for this care\. The bill I received is \$3,200\./);
  assert.match(ins, /I have health insurance, so I understand the federal estimate dispute process/);
  assert.ok(!/disputing this bill through the federal/.test(ins));
  assert.match(letter("gfe", f, { insured: true }), /estimate of \[estimate amount\]/);
});

test("letter spacing: a blank line separates the body from the closing", () => {
  assert.match(letter("itemized", {}), /\n\nPlease reply in writing to the address above\. Thank you\.\n\nSincerely,/);
});

// ---- the page --------------------------------------------------------------------------------------------------------------

const html = fs.readFileSync(new URL("../web/index.html", import.meta.url), "utf8");
const script = html.slice(html.indexOf('<script type="module">'), html.indexOf("</script>", html.indexOf('<script type="module">')));
const { T, UI } = new Function("lang", script.slice(script.indexOf("const T = {"), script.indexOf("const u = () => UI[lang];")) + "; return { T, UI };")("en");

test("page: the two collector date fields, the insurance prompt, the NSA reason picker and the collector panel are wired in both languages", () => {
  for (const id of ["collEnd", "collRecv", "insMsg"]) assert.ok(html.includes(`id="${id}"`), id);
  assert.ok(html.includes('["amount", "billDate", "gfeAmount", "state", "collNotice", "collEnd", "collRecv"'), "both new dates re-render");
  for (const s of ["Last day to dispute, printed on the notice (if it shows one)", "Date the notice reached you (if you know)"]) assert.ok(html.includes(s) && T[s], s);
  assert.ok(html.includes('data-x="reason"') && UI.en.nsaOpts.length === 4 && UI.es.nsaOpts.length === 4);
  assert.deepEqual(UI.en.nsaOpts.map((o) => o[0]), UI.es.nsaOpts.map((o) => o[0]), "the letter text (first item) is English in both languages");
  assert.match(UI.en.nextColl("X"), /certified mail with a return receipt, well before X/);
  assert.match(UI.en.nextColl("X"), /consumerfinance\.gov\/complaint/);
  assert.match(UI.es.nextColl("X"), /correo certificado/);
  assert.equal(UI.en.writeCollector, "Write the letter to the collector");
  assert.ok(UI.en.earlyLeft(5).includes("5 days left") && UI.es.earlyLeft(5).includes("5 días restantes"));
  assert.match(UI.en.matched("H", "C", "nonprofit", "(1)"), /Hospital main number: \(1\)/);
  assert.match(UI.es.matched("H", "C", "sin fines de lucro", "(1)"), /Número principal del hospital: \(1\)/);
});

test("page: insured starts unanswered, the data-show gate is tri-state, and collections alone can show results", () => {
  assert.ok(/const A = \{ setting: "hospital", insured: null,/.test(script));
  assert.ok(script.includes('(k === "uninsured" && A.insured !== false) || (k === "insured" && A.insured !== true)'));
  assert.ok(script.includes('(k === "denied" && !A.denied)'), "the denial date field stays hidden until a denial is answered");
  assert.ok(script.includes("const showing = !!a.billDate || !!(A.collections && (a.collectorNotice || a.collectorEnd || a.collectorReceived));"));
  assert.ok(script.includes('A.insured === null ? u().insPrompt : ""'));
  assert.ok(!/A\.insured\)|!A\.insured|A\.insured &&/.test(script), "no bare truthiness test on a tri-state value");
});

test("page: results list the letter button for every letter on the card, source links in Spanish mode carry lang=en unless the label is Spanish, line amounts are formatted", () => {
  assert.ok(script.includes('[r.letter].concat(r.also || [])'));
  assert.ok(script.includes(`lang === "es" && !s.es ? ' lang="en"' : ""`));
  assert.ok(script.includes('esc(Number(l.amount || 0).toLocaleString())'));
  assert.ok(script.includes("r.early ?"), "the early-date chip");
});

test("page: ?me=1 mutes this page's own beacon events", () => {
  assert.ok(script.includes("if (window.QC && window.QC.me) return;"));
  assert.ok(script.indexOf("window.QC.me") < script.indexOf("sendBeacon"));
});

test("page: English sources are tagged for screen readers (lang=\"en\" on the English page's Spanish-mode links, lang=\"es\" on Spanish-labelled FAQ links)", async () => {
  const es = fs.readFileSync(new URL("../web/es/index.html", import.meta.url), "utf8");
  assert.ok(/<a href="https:\/\/www\.hhs\.gov[^>]*lang="en"/.test(es));
  assert.ok(/<a href="https:\/\/www\.cms\.gov\/medical-bill-rights"[^>]*lang="es"/.test(es));
  assert.ok(STR.es.tx185_t && STR.es.tx392_t && STR.es.tx61_t);
});
