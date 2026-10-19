// letters.js: plain self-help letters. The patient fills in the blanks and sends it themselves.
// Nothing here is legal advice, and nothing leaves the browser.
// 2026-10-19: the collector letter now carries the amount, the collector's file number, the original-creditor request and the
// federal cites (15 USC 1692g(a)(5), (b); 12 CFR 1006.38(c), (d)(2)), plus the Texas notices; the estimate dispute letter no longer
// claims the federal process for someone who said they are insured; letters say "the bill" unless the user has an itemized one.
// The collector letter never says the dispute is "within the validation period": the tool cannot know that.

const blank = (v, label) => (v && String(v).trim()) || `[${label}]`;
const money = (v, label) => (Number(v) > 0 ? Number(v).toLocaleString("en-US") : `[${label}]`);
const dollars = (v, label) => (Number(v) > 0 ? "$" + Number(v).toLocaleString("en-US") : `[${label}]`);

const longDate = (iso) => {
  const d = /^\d{4}-\d{2}-\d{2}$/.test(iso || "") ? new Date(iso + "T12:00:00") : null;
  return d && !isNaN(d) ? d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "";
};

export function letter(id, f, extra = {}) {
  // a debt validation letter goes to the collector, not the hospital; every other letter goes to the provider
  const toCollector = id === "validation";
  // an insurance appeal goes to the health plan, not to the provider
  const toPlan = id === "appeal";
  const tx = f.state === "TX";
  const to = toCollector
    ? `${blank(f.collector, "Collection agency name")}
${blank(f.collectorAddress, "Collection agency address")}`
    : toPlan
    ? `${blank(f.plan, "Health plan name")}
Appeals Department
${blank(f.planAddress, "Appeals address from your denial notice")}`
    : `${blank(f.provider, "Hospital or provider name")}
Billing Department
${blank(f.providerAddress, "Billing address from your bill")}`;
  const re = toPlan
    ? `Re: Internal appeal of a denied claim. Member ID ${blank(f.memberId, "Member ID")}, claim number ${blank(f.claimNumber, "Claim number")}, patient ${blank(f.patient || f.name, "Patient name")}, provider ${blank(f.provider, "Hospital or provider name")}, date(s) of service ${blank(f.serviceDate, "Date of service")}`
    : `Re: Account ${blank(f.account, "Account number")}, patient ${blank(f.patient || f.name, "Patient name")}, date(s) of service ${blank(f.serviceDate, "Date of service")}${toCollector ? `
Your file number: ${blank(f.collectorRef, "Collector file number")}
Original creditor: ${blank(f.provider, "Hospital or provider name")}` : ""}`;
  const head = `${blank(f.name, "Your full name")}
${blank(f.address, "Your mailing address")}
${blank(f.today, "Date")}

${to}

${re}

`;
  const close = `

Please reply in writing to the address above. Thank you.

Sincerely,
${blank(f.name, "Your full name")}
`;
  const eobGap = Number(extra.amount) - Number(extra.eobOwe);
  // when the account is already with a collector, asking the hospital not to send it there is the wrong request
  const hold = extra.collections
    ? "While this request is open, please tell me whether this account is with a debt collector, and which one, and ask that collector in writing to pause collection until this is resolved."
    : "While this request is open, please place the account on hold and do not send it to collections or report it to a credit bureau.";
  const billWord = extra.itemized ? "itemized bill" : "bill";
  const insured = extra.insured === true;
  const passed = extra.windowPassed === true;   // a date has gone by (the printed last day, or the safe early date): drop the rule citations and the "stop collecting" demand wording
  const txBlock = tx ? `

Under Texas Finance Code 392.202, I am also notifying you in writing that the amount in your file may be inaccurate. Please make a written record of this dispute and answer me in writing as that section provides.

Texas Health and Safety Code 185.002(e) says a health care provider may not pursue debt collection unless it has complied with that section, which requires it to send the patient an itemized bill. Please tell me whether the original creditor gave me an itemized bill for this account before it was sent to you, and on what date.` : "";
  const others = f.otherAccounts && String(f.otherAccounts).trim()
    ? `I believe you may also hold these accounts in my name: ${String(f.otherAccounts).trim()}. Please send me your own validation notice for each one.`
    : "If you hold any other account in my name, please send me a written list showing the creditor, the account number, the amount and the date of service for each one.";
  const L = {
    itemized: `To the billing department:

I am requesting a complete itemized bill for the account above, showing each item and service with its date, billing code, quantity and charge, along with any payments, adjustments and insurance payments applied. I am also requesting a copy of my billing records under my right of access (45 CFR 164.524).${tx ? "\n\nAs I read Texas Health and Safety Code 185.002, a health care provider that asks a patient to pay must send a written, itemized bill with the request, and no later than 30 days after it receives the final payment from a third party such as an insurer. Please send it, or tell me the date it was sent to me." : ""}

${hold}`,
    fap: `To the billing department:

I would like to apply for financial assistance for the account above. Please send me your financial assistance policy, the plain-language summary, and the application form, or tell me where to find them.

Please also tell me the amounts generally billed for my care, and apply any assistance I qualify for to this account, including amounts I may already have paid.

${hold}`,
    gfe: insured
      ? `To the billing department:

I was given an estimate of ${dollars(extra.gfeAmount, "estimate amount")} for this care. The bill I received is ${dollars(extra.amount, "bill amount")}. I have health insurance, so I understand the federal estimate dispute process, which is for people who are uninsured or paying without insurance, may not apply to me. I am asking you to explain the difference between the estimate and the bill, and to confirm that the bill matches the amount my health plan's Explanation of Benefits says I owe.

${hold}`
      : `To the billing department:

I received a Good Faith Estimate of $${money(extra.gfeAmount, "estimate amount")} for this care. The bill I received is $${money(extra.amount, "bill amount")}, which is at least $400 more than the estimate. I am disputing this bill through the federal patient-provider dispute resolution process, and I am filing with the Centers for Medicare & Medicaid Services within 120 days of the bill date.

While the dispute is pending, federal rules bar sending this bill to collections, threatening to, charging late fees, or taking any retaliatory action, and I expect those protections to be honored. If you would like to settle before a decision, please contact me in writing.`,
    nsa: `To the billing department:

I am writing about a bill for care I believe is protected by the federal No Surprises Act: ${blank(extra.reason, "emergency care / an out-of-network provider at an in-network facility / air ambulance")}. Under the Act, I should owe only my in-network cost-sharing, as shown on my health plan's Explanation of Benefits.

Please correct the bill to my in-network cost-sharing amount and send me the corrected bill. ${hold}`,
    validation: passed
      ? `To whom it may concern:

${longDate(f.collectorNotice) ? `Your first notice about this debt is dated ${longDate(f.collectorNotice)}. ` : ""}I dispute this debt in writing, in the amount of ${dollars(f.disputedAmount || extra.amount, "amount the collector says I owe")}.

Please send me verification of the debt, including an itemized statement of the amount and proof that you are authorized to collect it, and the name and address of the original creditor.

I ask that you stop collecting the disputed amount while you check it, and that you not report this debt to any credit bureau while it is disputed.${txBlock}

${others}`
      : `To whom it may concern:

${longDate(f.collectorNotice) ? `Your first notice about this debt is dated ${longDate(f.collectorNotice)}. ` : ""}I dispute this debt in writing, in the amount of ${dollars(f.disputedAmount || extra.amount, "amount the collector says I owe")}. This letter is a written dispute under 15 U.S.C. 1692g(b) and 12 CFR 1006.38(d)(2).

Please send me verification of the debt, including an itemized statement of the amount and proof that you are authorized to collect it. I also ask, in writing, for the name and address of the original creditor (15 U.S.C. 1692g(a)(5) and 12 CFR 1006.38(c)).

Under those provisions, I ask that you stop collecting the disputed amount until you have mailed me the verification and the original creditor's name and address. I also ask that you not report this debt to any credit bureau while it is disputed.${txBlock}

${others}`,
    appeal: `To the appeals department:

I am filing an internal appeal of the decision to deny the claim above. The denial notice is dated ${longDate(f.denialDate) || "[Date on the denial notice]"}. I am asking you to review the decision again and reverse it.

The notice gives this reason for the denial: ${blank(f.denialReason, "write the reason from the denial notice")}.

I am enclosing a copy of the denial notice. [Add any other pages you are sending, such as a letter from your provider about why this care was needed.]

Please send me your decision in writing. I understand you must decide within 30 days if this is for care I have not yet received, and within 60 days if I already received the care. If you uphold the denial, please tell me in writing how to ask for an external review.`,
    eob: `To the billing department:

My health plan's Explanation of Benefits for this claim says I owe $${money(extra.eobOwe, "amount the EOB says you owe")}. The bill I received is $${money(extra.amount, "bill amount")}${eobGap >= 1 ? `, which is $${Math.round(eobGap).toLocaleString("en-US")} more` : ""}. If you are a network provider for my plan, you may not bill me the difference between your charge and my plan's allowed amount for covered services.

Please send me a corrected bill that matches my Explanation of Benefits, or explain the difference in writing. ${hold}`,
    errors: `To the billing department:

I reviewed the ${billWord} for the account above and I am disputing these charges:

${(extra.disputed || []).map((l, i) => `${i + 1}. ${l.date || ""} ${l.code || ""} ${l.desc || ""}, $${Number(l.amount || 0).toLocaleString("en-US")}: ${l.ask || "please explain this charge or remove it"}`).join("\n") || "[List each charge you are disputing and why]"}

Please review these charges, send me a corrected bill, and explain any charge you keep. ${hold}`,
  };
  return head + L[id] + close;
}

export const LETTER_NAMES = {
  itemized: "Itemized bill and records request", fap: "Financial assistance request", gfe: "Good Faith Estimate dispute notice",
  nsa: "Surprise bill (No Surprises Act) letter", validation: "Debt validation and dispute letter", errors: "Billing error dispute",
  appeal: "Insurance denial appeal (internal appeal)", eob: "Bill higher than my EOB: corrected bill request",
};
