// rules.js: which patient billing rights apply, with deadlines and sources. Pure function, runs in the browser.
// Every right cites the public rule it comes from. This is self-help information, not legal advice.
// Corrected 2026-10-13 after a teardown against CMS, NY AG, CA HCAI, WA RCW, CO AG, MD HSCRC and Texas statute.
// Languages: en, es (Spanish terms follow CMS's own Spanish pages: "estimación de buena fe", "Ley Sin Sorpresas").
// 2026-10-19: collections countdown follows 12 CFR 1006.34(b)(5) (30 days after the notice is received, the notice prints the end date);
// Texas cards for Fin. Code 392.202, Health and Safety Code ch. 185 (as amended by HB 216) and ch. 61; public hospitals no longer
// read as "no IRS rules"; the estimate dispute only shows once the user has answered that they are uninsured or self-pay.

export const SOURCES = {
  hipaa: { label: "HHS: your right to access your health and billing records (45 CFR 164.524)", url: "https://www.hhs.gov/hipaa/for-individuals/right-to-access/index.html" },
  tx185: { label: "Texas Health and Safety Code chapter 185: itemized bill (sections 185.001 to 185.003)", url: "https://statutes.capitol.texas.gov/Docs/HS/htm/HS.185.htm" },
  tx185hb216: { label: "Texas HB 216 (2025), enrolled text: changes to chapter 185, in force September 1, 2025", url: "https://capitol.texas.gov/tlodocs/89R/billtext/html/HB00216F.htm" },
  tha185: { label: "Texas Hospital Association: FAQ on itemized billing (updated 10/20/2025)", url: "https://www.tha.org/wp-content/uploads/2025/10/FAQ-on-Itemized-Billing-2025-Update-Final.pdf" },
  tx392: { label: "Texas Finance Code 392.202: correcting a debt collector's file", url: "https://statutes.capitol.texas.gov/Docs/FI/htm/FI.392.htm" },
  tx61: { label: "Texas Health and Safety Code chapter 61: Indigent Health Care and Treatment Act", url: "https://statutes.capitol.texas.gov/Docs/HS/htm/HS.61.htm" },
  regf34: { label: "12 CFR 1006.34: the validation period and the end date the notice must print", url: "https://www.law.cornell.edu/cfr/text/12/1006.34" },
  regf38: { label: "12 CFR 1006.38: disputes and requests for the original creditor", url: "https://www.law.cornell.edu/cfr/text/12/1006.38" },
  hospdef: { label: "26 CFR 1.501(r)-1(b)(18): which hospital organizations section 501(r) covers", url: "https://www.law.cornell.edu/cfr/text/26/1.501(r)-1" },
  gfe610: { label: "45 CFR 149.610: who counts as an uninsured or self-pay individual", url: "https://www.law.cornell.edu/cfr/text/45/149.610" },
  gfe620: { label: "45 CFR 149.620: the patient-provider dispute process", url: "https://www.law.cornell.edu/cfr/text/45/149.620" },
  cfpbc: { label: "CFPB: submit a complaint (debt collection is a topic)", url: "https://www.consumerfinance.gov/complaint/" },
  fap: { label: "IRS: nonprofit hospital financial assistance, Section 501(r)(4)", url: "https://www.irs.gov/charities-non-profits/financial-assistance-policy-and-emergency-medical-care-policy-section-501r4" },
  eca: { label: "IRS: billing and collections limits, Section 501(r)(6)", url: "https://www.irs.gov/charities-non-profits/billing-and-collections-section-501r6" },
  gfe: { label: "CMS: dispute a bill that is $400 or more over your Good Faith Estimate", url: "https://www.cms.gov/initiatives/your-patient-rights/medical-bill-rights/get-help/dispute-bill" },
  portal: { label: "CMS patient-provider dispute portal", url: "https://nsa-idr.cms.gov/billdisputes/s/" },
  rights: { label: "CMS: medical bill rights (help line 1-800-985-3059)", url: "https://www.cms.gov/medical-bill-rights" },
  rights_es: { es: true, label: "CMS: derechos sobre facturas médicas (línea de ayuda 1-800-985-3059, atiende en español)", url: "https://www.cms.gov/medical-bill-rights" },
  appeal: { label: "HealthCare.gov: appealing a health plan decision", url: "https://www.healthcare.gov/appeal-insurance-company-decision/internal-appeals/" },
  kff: { label: "KFF: hospital charity care, how it works and why it matters", url: "https://www.kff.org/health-costs/hospital-charity-care-how-it-works-and-why-it-matters/" },
  cms_hosp: { label: "CMS Hospital General Information dataset (ownership type)", url: "https://data.cms.gov/provider-data/dataset/xubh-q36u" },
  fdcpa: { label: "CFPB: what to do when a debt collector contacts you", url: "https://www.consumerfinance.gov/ask-cfpb/how-do-i-dispute-a-debt-en-1695/" },
  ca: { label: "California HCAI: Hospital Fair Pricing Act (charity care up to 400% of the poverty level)", url: "https://hcai.ca.gov/data-and-reports/hospital-fair-pricing/" },
  ny: { label: "New York Attorney General: hospital financial assistance (up to 400% of the poverty level, no application deadline)", url: "https://ag.ny.gov/resources/individuals/health-care-insurance/hospital-financial-assistance" },
  wa: { label: "Washington RCW 70.170.060: charity care", url: "https://law.justia.com/codes/washington/title-70/chapter-70-170/section-70-170-060" },
  co: { label: "Colorado General Assembly: HB21-1198, Health-care Billing Requirements for Indigent Patients", url: "https://leg.colorado.gov/bills/hb21-1198" },
  md: { label: "Maryland Health-General 19-214.1: free and reduced-cost care", url: "https://mgaleg.maryland.gov/2026RS/Statute_Web/ghg/19-214.1.pdf" },
  eob: { label: "CMS: how to read a health insurance explanation of benefits (EOB)", url: "https://www.cms.gov/initiatives/your-patient-rights/medical-bill-rights/get-help/medical-bill-guides-resources/how-read-health-insurance-explanation-benefits" },
  eob_es: { es: true, label: "CMS: cómo leer una explicación de beneficios (EOB), página en inglés", url: "https://www.cms.gov/initiatives/your-patient-rights/medical-bill-rights/get-help/medical-bill-guides-resources/how-read-health-insurance-explanation-benefits" },
  eobterms: { label: "CMS: health insurance terms, Explanation of Benefits (EOB) and balance billing", url: "https://www.cms.gov/medical-bill-rights/help/guides/health-insurance-terms" },
  eobterms_es: { es: true, label: "CMS: términos del seguro médico, Explicación de beneficios (EOB) y facturación del saldo (página en inglés)", url: "https://www.cms.gov/medical-bill-rights/help/guides/health-insurance-terms" },
  external: { label: "HealthCare.gov: external review of a health plan decision", url: "https://www.healthcare.gov/appeal-insurance-company-decision/external-review/" },
  eobsample: { label: "CMS: Reading your Explanation of Benefits, with a sample EOB (May 2022)", url: "https://www.cms.gov/files/document/11819-sample-explanation-benefits-508.pdf" },
  eobsample_es: { es: true, label: "CMS: cómo leer su Explicación de beneficios, con un ejemplo (página en inglés, mayo de 2022)", url: "https://www.cms.gov/files/document/11819-sample-explanation-benefits-508.pdf" },
  bureaus: { label: "Equifax, Experian and TransUnion: medical collections under $500 removed from credit reports (April 2023)", url: "https://newsroom.transunion.com/equifax-experian-and-transunion-remove-medical-collections-debt-under-500-from-us-credit-reports/" },
  cfpbmed: { label: "CFPB: the federal medical debt credit reporting rule was vacated by a court on July 11, 2025", url: "https://www.consumerfinance.gov/rules-policy/final-rules/prohibition-on-creditors-and-consumer-reporting-agencies-concerning-medical-information-regulation-v/" },
};

// The date the rule text and sources were last checked against the public pages. Shown in the page footer.
export const RULES_CHECKED = "2026-10-19";

// Every sentence the cards use, by language. Keep the two lists in the same order so a missing key is obvious.
export const STR = {
  en: {
    itemized_t: "Get the itemized bill and your billing records",
    itemized_have: "You have it. Check every line against what actually happened.",
    itemized_why: "A summary bill hides the line items where most mistakes live. You have a federal right to your billing records.",
    itemized_tx: " Texas also has its own itemized bill law; see the Texas card below.",
    itemized_act_have: "Use the line checker below.",
    itemized_act: "Send the request letter. Providers generally have 30 days to respond.",
    tx61_act: "Look up the program run by your home county or district and ask for the application. On request the county or district must give you the application and help you fill it out, and it must accept or deny a completed application within 14 days (61.024, 61.053). Whether it can pay for care you already received depends on that program's own rules, so ask.",
    tx61_why: "Texas Health and Safety Code chapter 61 (the Indigent Health Care and Treatment Act) sets up health care assistance for low-income residents that is separate from any hospital's own charity policy. Where you live decides which program applies: if your home is inside the service area of a public hospital or hospital district, that hospital or district runs it (61.051, 61.052); if not, your county does (61.021, 61.022). The county program is the payor of last resort and helps only if no other adequate source of payment exists (61.022(b), 61.023(a)), so people with insurance may not qualify for what their insurance pays. The state's minimum income standard is very low (net income equal to 21 percent of the federal poverty level, 61.006(b)), but a county or district may set a less restrictive one, so ask for its standard.",
    tx61_t: "Texas: a county or hospital district program is a separate door",
    tx392_act: "Say in writing which item you think is inaccurate and why, send it to the collector by certified mail with a return receipt, and keep a copy. The collector letter below includes this notice for Texas.",
    tx392_why: "Texas Finance Code 392.202 lets you notify a third-party debt collector in writing that an item in its file about this debt is inaccurate, such as the amount. The collector must keep a written record, investigate, and stop collecting until the investigation finds the accurate amount. Within 30 days of getting your notice it must answer in writing: deny the problem, admit it, or say it has not had enough time. If it admits the item is wrong, it must correct its file within five business days and stop collecting the wrong part. If it says it has not had enough time, it must change the item as you asked and stop collecting. The section sets no deadline of its own for your notice.",
    tx392_t: "Texas: dispute wrong information in the collector's file",
    tx185_act_have: "You said you have an itemized bill. Keep the date you got it; if the account is in collections, that date shows whether the provider sent it before referring the account.",
    tx185_act_coll: "Ask the billing office in writing for the itemized bill. The collector letter also asks the collector whether the provider gave you one before the account was sent to collections.",
    tx185_act: "Ask the billing office in writing for the itemized bill, and ask which date it was first sent to you.",
    tx185_who: " The law covers licensed or authorized facilities such as hospitals, and leaves out federally qualified health centers. The Texas Hospital Association's guidance says doctors in their own practice and physician groups that contract with hospitals are not covered, and off-campus hospital clinics may be outside it too, so a separate doctor's bill may not come with an itemized bill.",
    tx185_why: "Texas Health and Safety Code chapter 185: a health care provider that asks you to pay after care must send a written itemized bill with the request, and no later than 30 days after it receives the final payment from your insurer. The bill must describe each service in plain language, show, if the provider billed your insurer, the billing codes sent to it with the amounts billed and paid, and show what the provider says you owe for each item. The 30 days run from that final insurance payment, so a claim your insurer is still processing has not started that clock. A provider may not pursue debt collection until it has complied.",
    tx185_t: "Texas: the provider owes you an itemized bill before it can collect",
    coll_early_note: (d) => ` The 30 days really start when the notice reaches you, and a collector may assume that is at least 5 working days after it sends the notice (12 CFR 1006.34(b)(5)). If it was sent on the date on the letter, that would put the last day around ${d}. The notice prints the exact last day: enter it on the form to see the real count.`,
    coll_dl_early: "Safe early date (30 days from the letter's date)",
    coll_dl_recv: "Dispute deadline (30 days after you received the notice)",
    coll_dl_printed: "Dispute deadline (the last day printed on the collector's notice)",
    coll_nodate: " Find the last day to dispute printed on the collector's notice and enter it on the form to see your countdown.",
    coll_gov: " Ask whether section 501(r) covers this hospital; if it does, it limits collection actions while a financial assistance application is open.",
    nonres: "If you live outside the area the hospital serves, read the part of its published policy for non-residents or out-of-area patients, ask to be screened under it, and ask in writing which terms apply to you.",
    state_t: "Ask for financial assistance: your state requires it",
    state_fed: " A nonprofit hospital also has federal rules. It must have a written policy. It cannot charge patients who qualify more than it usually bills patients with insurance.",
    state_act: "Ask for the financial assistance application and the plain-language summary. Apply even if you have insurance or think you earn too much. Ask them to hold collections while you apply.",
    window: "Federal window (240 days from the first bill). Apply anyway if it has passed.",
    gov_t: "Ask whether 501(r) applies, and ask for the hospital's financial assistance policy",
    gov_why: "This is a public hospital. The IRS nonprofit-hospital rules in section 501(r) cover hospital organizations recognized (or seeking to be recognized) as described in section 501(c)(3) (26 CFR 1.501(r)-1(b)(18)), and a government-run hospital may or may not be one, so ask whether 501(r) applies. The hospital's own published financial assistance policy applies either way. Most public hospitals run their own program, often with wider eligibility than private hospitals, and some states require one.",
    gov_act: "Ask whether 501(r) applies to this hospital, ask for its published financial assistance policy and the application, and ask them to hold collections while you apply.",
    fap_t: "Ask for financial assistance (charity care)",
    fap_unsure: "Most US hospitals are nonprofits. If this one is, it ",
    fap_yes: "This hospital is a nonprofit, so it ",
    fap_why: "must have a written financial assistance policy. If you qualify, it cannot charge you more than it usually bills patients with insurance. Each hospital sets its own rules, and they often cover more people than you would think. Apply even if you have insurance or think you earn too much.",
    fap_act: "Ask for the application and the plain-language summary, and ask them to hold collections while you apply.",
    forprofit_t: "Ask anyway about financial assistance",
    forprofit_why: "A for-profit hospital has no federal duty to offer charity care, and your state has no law requiring it that we track. Many still have a discount or hardship program, and it costs nothing to ask.",
    forprofit_act: "Ask the billing office whether they have a financial assistance or self-pay discount program.",
    gfe_t: (over) => `Dispute the bill: it is $${over} over your Good Faith Estimate`,
    gfe_why: "You can use the federal dispute process if three things are true. You had no insurance, or you paid yourself. You got a written estimate at least 3 business days before care. And one provider's bill is at least $400 more than that same provider's estimate. It costs $25. If you win, the $25 comes off your bill.",
    gfe_protect: " While you dispute, the provider may not send the bill to collections, threaten to, charge late fees, or punish you for disputing. If you settle, the bill must go down by at least $12.50.",
    gfe_late: " You said the estimate came less than 3 business days before your care. This process may not be open to you. The letter is still worth sending.",
    gfe_act: "File in the CMS dispute portal within 120 days of the bill date. Have the estimate, the bill and the provider's contact details ready. The portal times out after 15 minutes. Never mail your originals. Tell the provider in writing that you are disputing.",
    gfe_dl: "Dispute deadline (120 days from the bill date)",
    nogfe_t: "You may have been owed a Good Faith Estimate",
    nogfe_why: "If you have no insurance, or you pay yourself, you have a right to a written price estimate. You get one when you book care at least 3 business days ahead, or when you ask for one. Without an estimate, the $400 dispute process does not apply. It is still worth telling the provider the estimate was missing. The CMS help line can tell you what else applies.",
    nogfe_act: "Ask the provider for the estimate they should have given you, and keep it for any dispute.",
    nsa_t: "Check for a banned surprise bill",
    nsa_why: "With insurance, the No Surprises Act protects you from balance bills for emergency care, for out-of-network doctors at an in-network hospital, and for air ambulances. You should owe only your normal in-network cost-sharing.",
    nsa_act: "Compare the bill to your Explanation of Benefits. If they are billing you above your in-network cost-sharing, send the letter and file a complaint with CMS or call 1-800-985-3059.",
    appeal_t: "Appeal the insurance denial",
    appeal_why: "If your plan said no to a claim, you can ask the plan to look again. This is called an internal appeal. You have 180 days from the day you got the denial notice. The plan has 30 days to answer if the care has not happened yet, and 60 days if you already got the care. If the plan still says no, you can ask for an external review. An outside reviewer decides, and the plan must accept that decision. The plan's final answer must tell you how to ask.",
    appeal_other: " This is for most private health plans. Medicare and Medicaid have their own appeal steps and deadlines, so follow the notice you got.",
    appeal_act: "Ask your plan for the reason for the denial in writing, and for the appeal form. Send the appeal letter and keep a copy. Ask the provider for a letter of medical necessity. Tell the provider's billing office you are appealing, and ask them to hold the bill. A Consumer Assistance Program in your state can file an appeal for you.",
    appeal_dl: "Deadline for most private plans: 180 days from the denial notice. On Medicare or Medicaid, use the deadline on your notice.",
    coll_t: "In collections: dispute it in writing",
    coll_why: "A debt collector has to send you a validation notice. You can dispute the debt in writing within the window the notice gives, which ends 30 days after you receive it. If you do, collection has to stop until the collector checks the debt. The three big credit bureaus have a policy of their own, not a law. They leave off medical collections that were paid or that started under $500. They wait a year before they list an unpaid one. A court threw out the federal rule that would have banned medical debt from credit reports in July 2025. So those bureau policies protect you today, and they can change.",
    coll_tx: " In Texas, two more things apply: see the cards on the itemized bill and on wrong information in the collector's file.",
    coll_np: " A nonprofit hospital also has limits on how it can collect while your financial assistance application is open.",
    coll_act: "Send the dispute letter to the collector, not the hospital. Pay nothing on this debt until it is verified.",
    coll_late: " The last day to dispute has passed. You can still dispute in writing, but the collector is no longer required to pause collection while it checks.",
    eob_t: "Check the bill against your insurance statement (EOB)",
    eob_why: "An EOB is not a bill. It is a statement from your plan that shows what the provider charged, the allowed amount (the most your plan counts for that service), what the plan paid, and what you owe. Look for the column called What You Owe. Names can differ by plan, and that amount may not subtract what you already paid. A provider in your plan's network may not bill you the difference between its charge and the allowed amount for covered services.",
    eob_act: "Put the bill next to the EOB. Type the amount your EOB says you owe in the question about your EOB, and we will compare it with the bill. If the EOB has not come yet, ask your plan for it before you pay.",
    eob_more_t: (d) => `Your bill is $${d} more than your EOB says you owe`,
    eob_more_why: "A bill can be higher for two reasons. It may add an earlier balance. Or the provider may be out of your plan's network. A provider in your plan's network may not bill you the difference between its charge and the allowed amount for covered services.",
    eob_more_act: "Call the billing office and ask why the bill is higher than the EOB. If the provider is in your plan's network, ask for a corrected bill. If it is not, ask your plan if the No Surprises Act applies. The letter asks for a corrected bill. Ask before you pay the extra amount.",
    eob_ok_t: "Your bill is not higher than your EOB says you owe",
    eob_ok_why: "The bill does not ask for more than the What You Owe amount on your EOB. If you already paid part of it, the bill can be lower.",
    eob_ok_act: "Still check each line against what happened before you pay. Use the line checker below.",
    dup: (n) => `Same item, date and amount as line ${n}. Ask whether you received it twice.`,
    dup_ask: (n) => `this charge is identical to line ${n} (same item, date and amount). Please confirm whether it was billed twice and remove it if so.`,
    qty: (q) => `Quantity ${q}. Some items are correctly billed in multiples; ask what each unit was and whether you received that many.`,
    qty_ask: (q) => `this line shows a quantity of ${q}. Please explain what each unit was and confirm I received that many.`,
    large: "This one line is over 40% of the bill. Ask what it covers and for the hospital's posted cash price for it.",
    large_ask: "this single line is most of the bill. Please itemize what it covers and send the hospital's posted cash price for it.",
  },
  es: {
    itemized_t: "Pida la factura detallada y sus registros de facturación",
    itemized_have: "Ya la tiene. Revise cada línea contra lo que realmente ocurrió.",
    itemized_why: "Una factura resumida esconde las líneas donde están la mayoría de los errores. Usted tiene el derecho federal de acceder a sus registros de facturación.",
    itemized_tx: " Texas también tiene su propia ley sobre la factura detallada; vea la tarjeta de Texas más abajo.",
    itemized_act_have: "Use el revisor de líneas más abajo.",
    itemized_act: "Envíe la carta de solicitud. Por lo general tienen 30 días para responder.",
    tx61_act: "Busque el programa de su condado o distrito de residencia y pida la solicitud. Si usted lo pide, el condado o distrito debe darle la solicitud y ayudarle a llenarla, y debe aceptar o negar una solicitud completa en 14 días (61.024, 61.053). Si puede pagar atención que ya recibió depende de las reglas del propio programa, así que pregunte.",
    tx61_why: "El capítulo 61 del Código de Salud y Seguridad de Texas (la Indigent Health Care and Treatment Act) crea ayuda médica para residentes de bajos ingresos, aparte de la política de caridad de cualquier hospital. Dónde vive usted decide qué programa aplica: si su casa está dentro del área de servicio de un hospital público o de un distrito hospitalario, ese hospital o distrito lo administra (61.051, 61.052); si no, lo administra su condado (61.021, 61.022). El programa del condado paga en último lugar y ayuda solo si no existe otra fuente de pago adecuada (61.022(b), 61.023(a)), así que quien tiene seguro puede no calificar para lo que su seguro paga. El estándar mínimo de ingresos del estado es muy bajo (ingreso neto igual al 21 por ciento del nivel federal de pobreza, 61.006(b)), pero un condado o distrito puede fijar uno menos restrictivo, así que pregunte cuál usa.",
    tx61_t: "Texas: un programa del condado o del distrito hospitalario es otra puerta",
    tx392_act: "Diga por escrito qué dato cree que es inexacto y por qué, envíelo a la agencia de cobro por correo certificado con acuse de recibo y guarde una copia. La carta a la agencia de cobro de abajo incluye este aviso para Texas.",
    tx392_why: "La sección 392.202 del Código de Finanzas de Texas le permite avisar por escrito a una agencia de cobro de terceros que un dato de su expediente sobre esta deuda es inexacto, como el monto. La agencia debe llevar un registro escrito, investigar y dejar de cobrar hasta que la investigación determine el monto correcto. Dentro de los 30 días de recibir su aviso debe responder por escrito: negar el problema, admitirlo o decir que no ha tenido tiempo suficiente. Si admite que el dato es incorrecto, debe corregir su expediente en cinco días hábiles y dejar de cobrar la parte incorrecta. Si dice que no ha tenido tiempo suficiente, debe cambiar el dato como usted lo pidió y dejar de cobrar. La sección no fija un plazo propio para enviar su aviso.",
    tx392_t: "Texas: dispute información incorrecta en el expediente de la agencia de cobro",
    tx185_act_have: "Usted indicó que tiene una factura detallada. Guarde la fecha en que la recibió; si la cuenta está en cobranza, esa fecha muestra si el proveedor la envió antes de mandar la cuenta.",
    tx185_act_coll: "Pida por escrito a la oficina de facturación la factura detallada. La carta a la agencia de cobro también le pregunta si el proveedor le dio una antes de mandar la cuenta a cobranza.",
    tx185_act: "Pida por escrito a la oficina de facturación la factura detallada, y pregunte en qué fecha se la enviaron por primera vez.",
    tx185_who: " La ley cubre a las instalaciones con licencia o autorización, como los hospitales, y excluye a los centros de salud calificados federalmente. La guía de la Asociación de Hospitales de Texas dice que los médicos con consultorio propio y los grupos médicos que contratan con hospitales no están cubiertos, y que las clínicas del hospital fuera del campus quizá tampoco, así que la factura aparte de un médico puede no venir con una factura detallada.",
    tx185_why: "Código de Salud y Seguridad de Texas, capítulo 185: un proveedor de atención médica que le pide pagar después de la atención debe enviar con la solicitud una factura detallada por escrito, y a más tardar 30 días después de recibir el pago final de su aseguradora. La factura debe describir cada servicio en lenguaje sencillo, mostrar, si el proveedor facturó a su aseguradora, los códigos de facturación enviados a ella con los montos facturados y pagados, y mostrar lo que el proveedor dice que usted debe por cada artículo. Los 30 días corren desde ese pago final del seguro, así que un reclamo que su aseguradora todavía procesa no ha iniciado ese plazo. Un proveedor no puede emprender la cobranza de la deuda hasta que haya cumplido.",
    tx185_t: "Texas: el proveedor le debe una factura detallada antes de poder cobrar",
    coll_early_note: (d) => ` Los 30 días realmente empiezan cuando el aviso le llega, y una agencia de cobro puede suponer que eso ocurre al menos 5 días hábiles después de que lo envía (12 CFR 1006.34(b)(5)). Si lo envió en la fecha de la carta, el último día caería alrededor del ${d}. El aviso imprime el último día exacto: escríbalo en el formulario para ver la cuenta real.`,
    coll_dl_early: "Fecha segura anticipada (30 días desde la fecha de la carta)",
    coll_dl_recv: "Fecha límite para disputar (30 días después de que usted recibió el aviso)",
    coll_dl_printed: "Fecha límite para disputar (el último día impreso en el aviso de la agencia de cobro)",
    coll_nodate: " Busque el último día para disputar impreso en el aviso de la agencia de cobro y escríbalo en el formulario para ver su cuenta regresiva.",
    coll_gov: " Pregunte si la sección 501(r) cubre a este hospital; si es así, limita las acciones de cobro mientras una solicitud de asistencia financiera está abierta.",
    nonres: "Si vive fuera del área que atiende el hospital, lea la parte de su política publicada para pacientes que no son residentes o son de otras áreas, pida que lo evalúen bajo esa parte y pregunte por escrito qué condiciones le aplican.",
    state_t: "Pida asistencia financiera: la ley de su estado lo exige",
    state_fed: " Un hospital sin fines de lucro también tiene reglas federales. Debe tener una política escrita. No puede cobrarle a los pacientes que califican más de lo que normalmente cobra a los pacientes con seguro.",
    state_act: "Pida la solicitud de asistencia financiera y el resumen en lenguaje sencillo. Solicítela aunque tenga seguro o crea que gana demasiado. Pida que detengan la cobranza mientras la revisan.",
    window: "Plazo federal (240 días desde la primera factura). Solicítela de todos modos si ya pasó.",
    gov_t: "Pregunte si aplica la sección 501(r) y pida la política de asistencia financiera del hospital",
    gov_why: "Este es un hospital público. Las reglas del IRS para hospitales sin fines de lucro, en la sección 501(r), cubren a las organizaciones hospitalarias reconocidas (o que buscan ser reconocidas) como descritas en la sección 501(c)(3) (26 CFR 1.501(r)-1(b)(18)), y un hospital del gobierno puede serlo o no, así que pregunte si le aplica la 501(r). La política de asistencia financiera publicada por el propio hospital aplica de cualquier modo. La mayoría de los hospitales públicos tienen su propio programa, muchas veces con requisitos más amplios que los hospitales privados, y algunos estados lo exigen.",
    gov_act: "Pregunte si la 501(r) aplica a este hospital, pida su política de asistencia financiera publicada y la solicitud, y pida que detengan la cobranza mientras la revisan.",
    fap_t: "Pida asistencia financiera (atención de caridad)",
    fap_unsure: "La mayoría de los hospitales en EE. UU. son sin fines de lucro. Si este lo es, ",
    fap_yes: "Como este hospital es sin fines de lucro, ",
    fap_why: "debe tener una política escrita de asistencia financiera. Si usted califica, no puede cobrarle más de lo que normalmente cobra a los pacientes con seguro. Cada hospital fija sus propias reglas, y muchas veces cubren a más gente de lo que se cree. Solicítela aunque tenga seguro o crea que gana demasiado.",
    fap_act: "Pida la solicitud y el resumen en lenguaje sencillo, y pida que detengan la cobranza mientras la revisan.",
    forprofit_t: "Pregunte de todos modos por asistencia financiera",
    forprofit_why: "Un hospital con fines de lucro no tiene obligación federal de ofrecer atención de caridad, y su estado no tiene una ley que la exija de las que seguimos. Muchos tienen igual un programa de descuento o de dificultad económica, y preguntar no cuesta nada.",
    forprofit_act: "Pregunte en la oficina de facturación si tienen un programa de asistencia financiera o de descuento por pago directo.",
    gfe_t: (over) => `Dispute la factura: supera por $${over} su estimación de buena fe`,
    gfe_why: "Puede usar el proceso federal de disputa si se cumplen tres cosas. No tenía seguro, o pagó por su cuenta. Recibió una estimación por escrito al menos 3 días hábiles antes de la atención. Y la factura de un proveedor es al menos $400 mayor que la estimación de ese mismo proveedor. Cuesta $25. Si usted gana, los $25 se descuentan de su factura.",
    gfe_protect: " Mientras usted disputa, el proveedor no puede mandar la factura a cobranza, amenazar con hacerlo, cobrar recargos por mora ni castigarlo por disputar. Si llegan a un acuerdo, la factura debe bajar al menos $12.50.",
    gfe_late: " Usted indicó que la estimación llegó con menos de 3 días hábiles de anticipación a su atención. Este proceso quizá no esté disponible para usted. Aun así vale la pena enviar la carta.",
    gfe_act: "Presente la disputa en el portal de CMS dentro de los 120 días desde la fecha de la factura. Tenga a mano la estimación, la factura y los datos de contacto del proveedor. El portal se cierra a los 15 minutos de inactividad. Nunca envíe sus originales por correo. Avise al proveedor por escrito que está disputando.",
    gfe_dl: "Fecha límite para disputar (120 días desde la fecha de la factura)",
    nogfe_t: "Es posible que le debieran una estimación de buena fe",
    nogfe_why: "Si no tiene seguro, o paga por su cuenta, tiene derecho a una estimación de precio por escrito. Se la dan cuando programa la atención con al menos 3 días hábiles de anticipación, o cuando la pide. Sin estimación no aplica el proceso de disputa de $400. Aun así vale la pena decirle al proveedor que no se la dieron. La línea de ayuda de CMS puede decirle qué más aplica.",
    nogfe_act: "Pida al proveedor la estimación que debió darle y guárdela para cualquier disputa.",
    nsa_t: "Revise si es una factura sorpresa prohibida",
    nsa_why: "Con seguro, la Ley Sin Sorpresas lo protege de facturas por saldo en atención de emergencia, por médicos fuera de la red en un hospital dentro de la red, y por ambulancia aérea. Solo debería pagar su costo compartido normal dentro de la red.",
    nsa_act: "Compare la factura con su Explicación de beneficios (EOB). Si le cobran más que su costo compartido dentro de la red, envíe la carta y presente una queja ante CMS o llame al 1-800-985-3059.",
    appeal_t: "Apele la negación del seguro",
    appeal_why: "Si su plan dijo que no a una reclamación, puede pedirle al plan que la revise otra vez. Esto se llama apelación interna. Tiene 180 días desde el día en que recibió el aviso de negación. El plan tiene 30 días para responder si la atención todavía no ocurrió, y 60 días si ya la recibió. Si el plan sigue diciendo que no, puede pedir una revisión externa. Un revisor independiente decide, y el plan debe aceptar esa decisión. La respuesta final del plan debe explicarle cómo pedirla.",
    appeal_other: " Esto aplica a la mayoría de los planes de salud privados. Medicare y Medicaid tienen sus propios pasos y plazos de apelación, así que siga el aviso que recibió.",
    appeal_act: "Pida a su plan el motivo de la negación por escrito y el formulario de apelación. Envíe la carta de apelación y guarde una copia. Pida al proveedor una carta de necesidad médica. Avise a la oficina de facturación del proveedor que está apelando y pida que detengan la factura. Un Programa de Asistencia al Consumidor de su estado puede presentar la apelación por usted.",
    appeal_dl: "Fecha límite para la mayoría de los planes privados: 180 días desde el aviso de negación. En Medicare o Medicaid, use la fecha límite de su aviso.",
    coll_t: "En cobranza: dispútela por escrito",
    coll_why: "Una agencia de cobro debe enviarle un aviso de validación. Usted puede disputar la deuda por escrito dentro del plazo que indica el aviso, que termina 30 días después de que usted lo recibe. Si lo hace, la cobranza debe detenerse hasta que la agencia verifique la deuda. Las tres grandes agencias de crédito tienen una política propia, no una ley. No incluyen las cobranzas médicas que ya se pagaron ni las que comenzaron con menos de $500. Esperan un año antes de incluir una que no se ha pagado. En julio de 2025 un tribunal anuló la regla federal que habría prohibido la deuda médica en los informes de crédito. Así que esas políticas lo protegen a usted hoy, y pueden cambiar.",
    coll_tx: " En Texas aplican dos cosas más: vea las tarjetas sobre la factura detallada y sobre información incorrecta en el expediente de la agencia de cobro.",
    coll_np: " Un hospital sin fines de lucro también tiene límites sobre cómo puede cobrar mientras su solicitud de asistencia financiera está abierta.",
    coll_act: "Envíe la carta de disputa a la agencia de cobro, no al hospital. No pague nada de esta deuda hasta que la verifiquen.",
    coll_late: " El último día para disputar ya pasó. Aún puede disputar por escrito, pero la agencia ya no está obligada a detener el cobro mientras verifica.",
    eob_t: "Compare la factura con su estado de cuenta del seguro (EOB)",
    eob_why: "Una EOB no es una factura. Es un estado de cuenta de su plan que muestra lo que cobró el proveedor, el monto permitido (lo máximo que su plan reconoce por ese servicio), lo que pagó el plan y lo que usted debe. Busque la columna que dice Lo que usted debe (What You Owe, en inglés). Los nombres pueden cambiar según el plan, y ese monto puede no restar lo que usted ya pagó. Un proveedor de la red de su plan no puede cobrarle la diferencia entre su cargo y el monto permitido por servicios cubiertos.",
    eob_act: "Ponga la factura junto a la EOB. Escriba en la pregunta sobre su EOB el monto que su EOB dice que usted debe, y lo compararemos con la factura. Si la EOB aún no llega, pídala a su plan antes de pagar.",
    eob_more_t: (d) => `Su factura es $${d} mayor que lo que su EOB dice que usted debe`,
    eob_more_why: "Una factura puede ser mayor por dos razones. Puede sumar un saldo anterior. O el proveedor puede estar fuera de la red de su plan. Un proveedor de la red de su plan no puede cobrarle la diferencia entre su cargo y el monto permitido por servicios cubiertos.",
    eob_more_act: "Llame a la oficina de facturación y pregunte por qué la factura es mayor que la EOB. Si el proveedor está en la red de su plan, pida una factura corregida. Si no lo está, pregunte a su plan si aplica la Ley Sin Sorpresas. La carta pide una factura corregida. Pregunte antes de pagar el monto de más.",
    eob_ok_t: "Su factura no es mayor que lo que su EOB dice que usted debe",
    eob_ok_why: "La factura no pide más que el monto de Lo que usted debe en su EOB. Si ya pagó una parte, la factura puede ser menor.",
    eob_ok_act: "Aun así revise cada línea contra lo que ocurrió antes de pagar. Use el revisor de líneas más abajo.",
    dup: (n) => `Mismo artículo, fecha y monto que la línea ${n}. Pregunte si lo recibió dos veces.`,
    dup_ask: (n) => `this charge is identical to line ${n} (same item, date and amount). Please confirm whether it was billed twice and remove it if so.`,
    qty: (q) => `Cantidad ${q}. Algunos artículos se cobran correctamente en múltiplos; pregunte qué fue cada unidad y si recibió esa cantidad.`,
    qty_ask: (q) => `this line shows a quantity of ${q}. Please explain what each unit was and confirm I received that many.`,
    large: "Esta sola línea es más del 40% de la factura. Pregunte qué cubre y cuál es el precio de contado publicado por el hospital.",
    large_ask: "this single line is most of the bill. Please itemize what it covers and send the hospital's posted cash price for it.",
  },
};

// State charity-care laws that apply to hospitals regardless of nonprofit status. Thresholds are from the sources above;
// confirm the current figures with the state before relying on an exact number.
export const STATE_CHARITY = {
  CA: { deadline: false, src: SOURCES.ca,
    en: "In California, the Hospital Fair Pricing Act says every hospital must offer free or lower-priced care if your income is up to 400% of the federal poverty level. It applies whether or not the hospital is a nonprofit. A hospital cannot turn down your application because of when you applied.",
    es: "En California, la Ley de Precios Justos Hospitalarios dice que todo hospital debe ofrecer atención gratuita o a menor precio si sus ingresos llegan hasta el 400% del nivel federal de pobreza. Aplica tanto si el hospital es sin fines de lucro como si no. Un hospital no puede rechazar su solicitud por la fecha en que la presentó." },
  NY: { deadline: false, src: SOURCES.ny,
    en: "Every hospital in New York must offer financial assistance to people with income up to 400% of the federal poverty level. Under 200%, the charges are waived. Above that, the charges are capped. The payments on a payment plan cannot be more than 5% of your monthly income. There is no deadline to apply, and the hospital must decide within 30 days.",
    es: "Todo hospital de Nueva York debe ofrecer asistencia financiera a personas con ingresos de hasta el 400% del nivel federal de pobreza. Por debajo del 200%, los cargos se condonan. Por encima de eso, se limitan. Los pagos de un plan de pago no pueden superar el 5% de su ingreso mensual. No hay fecha límite para solicitar, y el hospital debe decidir en 30 días." },
  WA: { deadline: true, src: SOURCES.wa,
    en: "Washington requires hospitals to give charity care: at large hospital systems, full charity care up to 300% of the federal poverty level and discounts up to 400%. Smaller hospitals have their own tiers.",
    es: "Washington exige que los hospitales den atención de caridad: en los sistemas hospitalarios grandes, atención gratuita hasta el 300% del nivel federal de pobreza y descuentos hasta el 400%. Los hospitales más pequeños tienen sus propios niveles." },
  CO: { deadline: true, src: SOURCES.co,
    en: "In Colorado, hospitals must offer discounted care if your income is at or below 250% of the federal poverty level. They must check whether you qualify. They must also give you 30 days' notice before any collection action.",
    es: "En Colorado, los hospitales deben ofrecer atención con descuento si sus ingresos están en el 250% del nivel federal de pobreza o por debajo. Deben revisar si usted califica. También deben avisarle con 30 días de anticipación antes de cualquier acción de cobro." },
  MD: { deadline: true, src: SOURCES.md,
    en: "In Maryland, hospitals must give free care if your income is at or below 200% of the federal poverty level. They must give reduced-cost care for financial hardship up to 500%.",
    es: "En Maryland, los hospitales deben dar atención gratuita si sus ingresos están en el 200% del nivel federal de pobreza o por debajo. Deben dar atención a costo reducido por dificultad económica hasta el 500%." },
};

const DAY = 86400000;
export function addDays(iso, n) {
  const d = new Date(iso + "T12:00:00");
  return new Date(d.getTime() + n * DAY).toISOString().slice(0, 10);
}
export function daysLeft(iso, today) {
  return Math.round((new Date(iso + "T12:00:00") - new Date(today + "T12:00:00")) / DAY);
}

const ISO = /^\d{4}-\d{2}-\d{2}$/;
export function isIsoDate(iso) {
  if (!ISO.test(iso || "")) return false;
  const d = new Date(iso + "T12:00:00");
  return !isNaN(d) && d.toISOString().slice(0, 10) === iso;
}

/** One date field. issue is "" (fine or blank), "bad_date" (not a real date) or "future_date" (after today). value is "" unless usable. */
export function checkDate(iso, today) {
  const v = (iso || "").trim();
  if (!v) return { value: "", issue: "" };
  if (!isIsoDate(v)) return { value: "", issue: "bad_date" };
  if (v > today) return { value: "", issue: "future_date" };
  return { value: v, issue: "" };
}

/** Bill date and amount. A bad or future date is dropped (no deadlines), a blank amount counts as 0 and is flagged once there is a date. */
export function validateBill({ amount, billDate }, today) {
  const d = checkDate(billDate, today);
  const amt = Number(amount) > 0 ? Number(amount) : 0;
  const issues = d.issue ? [d.issue] : [];
  if (d.value && !amt) issues.push("blank_amount");
  return { billDate: d.value, amount: amt, issues };
}

/** One date field where a future date is fine (the last day to dispute printed on a notice is normally ahead of today). */
export function checkAnyDate(iso) {
  const v = (iso || "").trim();
  if (!v) return { value: "", issue: "" };
  if (!isIsoDate(v)) return { value: "", issue: "bad_date" };
  return { value: v, issue: "" };
}

/** "October 13" / "13 de octubre" for a date in text. */
export function fmtDay(iso, lang = "en") {
  return new Date(iso + "T12:00:00").toLocaleDateString(lang === "es" ? "es-US" : "en-US", { month: "long", day: "numeric" });
}

// nth weekday of a month (dow 0=Sunday; n>=1 is the nth one, n=-1 the last one)
function nthDow(y, m, dow, n) {
  if (n > 0) { const first = new Date(y, m, 1, 12).getDay(); return 1 + ((dow - first + 7) % 7) + (n - 1) * 7; }
  const last = new Date(y, m + 1, 0, 12); return last.getDate() - ((last.getDay() - dow + 7) % 7);
}
/** The legal public holidays listed in 5 U.S.C. 6103(a), which 12 CFR 1006.34(b)(5) names (the shifted observance days in 6103(b) are not part of that list). */
export function isFederalHoliday(iso) {
  const [y, mo, d] = iso.split("-").map(Number), m = mo - 1;
  if (m === 0) return d === 1 || d === nthDow(y, 0, 1, 3);        // New Year's Day, Martin Luther King Jr. Day
  if (m === 1) return d === nthDow(y, 1, 1, 3);                   // Washington's Birthday
  if (m === 4) return d === nthDow(y, 4, 1, -1);                  // Memorial Day
  if (m === 5) return d === 19;                                   // Juneteenth
  if (m === 6) return d === 4;                                    // Independence Day
  if (m === 8) return d === nthDow(y, 8, 1, 1);                   // Labor Day
  if (m === 9) return d === nthDow(y, 9, 1, 2);                   // Columbus Day
  if (m === 10) return d === 11 || d === nthDow(y, 10, 4, 4);     // Veterans Day, Thanksgiving
  if (m === 11) return d === 25;                                  // Christmas Day
  return false;
}
/** 12 CFR 1006.34(b)(5): a collector may assume you received the notice on any date at least five days after it sent it, not counting
 *  legal public holidays, Saturdays and Sundays. Returns the earliest such date, counting from the date on the notice. */
export function assumedReceipt(noticeIso) {
  let cur = noticeIso, n = 0;
  while (n < 5) {
    cur = addDays(cur, 1);
    const dow = new Date(cur + "T12:00:00").getDay();
    if (dow !== 0 && dow !== 6 && !isFederalHoliday(cur)) n++;
  }
  return cur;
}
/**
 * The last day to dispute a debt to a collector, by the best information the user has (12 CFR 1006.34(b)(5), (c)(3)(i)):
 *   printed  the collector must print the end date it will use on the notice; that date wins
 *   received 30 days after the day the notice reached the user
 *   early    only the date on the letter is known: 30 days from it is earlier than any date the rule allows, so it is safe, but it is
 *            NOT the deadline; assumedEnd is what the rule's 5-working-day assumption would give
 */
export function collectionsWindow({ notice, end, received } = {}, today) {
  const ok = (x) => x && isIsoDate(x);
  if (ok(end)) return { date: end, basis: "printed" };
  if (ok(received) && received <= today) return { date: addDays(received, 30), basis: "received" };
  if (ok(notice) && notice <= today) return { date: addDays(notice, 30), basis: "early", assumedEnd: addDays(assumedReceipt(notice), 30) };
  return null;
}

/** The day to follow up after sending a letter: 30 days out. */
export const followUpDate = (today) => addDays(today, 30);

/** True when a card's countdown should be red. Soft deadlines never are. A card may set urgentAt (days); the default is 30. */
export const isUrgent = (r) => r.daysLeft !== null && r.daysLeft !== undefined && !r.soft && !(r.early && r.daysLeft < 0) && r.daysLeft <= (r.urgentAt ?? 30);

/** Lowercase, accents and punctuation stripped, whitespace collapsed: "Methodist Hospital  Stone Oak" matches "methodist hospital stone oak". */
export function normText(s) {
  return String(s ?? "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

/** hospitals = [[name, city, kind, phone], ...]. Up to max matches, best first: exact, name starts with the text, contains it, every word appears. */
export function matchHospitals(hospitals, query, max = 8) {
  const q = normText(query);
  if (!q) return [];
  const words = q.split(" ");
  const scored = [];
  for (const h of hospitals) {
    const name = normText(h[0]), full = normText(`${h[0]} ${h[1]}`);
    let score = 0;
    if (full === q || name === q) score = 4;
    else if (name.startsWith(q)) score = 3;
    else if (full.includes(q)) score = 2;
    else if (words.every((w) => full.includes(w))) score = 1;
    if (score) scored.push([score, h]);
  }
  return scored.sort((a, b) => b[0] - a[0]).slice(0, max).map((x) => x[1]);
}

/** The one hospital the text names exactly ("Name (City)" from the list, or a name that is unique in the state), else null. */
export function exactHospital(hospitals, query) {
  const q = normText(query);
  if (!q) return null;
  const full = hospitals.filter((h) => normText(`${h[0]} ${h[1]}`) === q);
  if (full.length === 1) return full[0];
  const byName = hospitals.filter((h) => normText(h[0]) === q);
  return byName.length === 1 ? byName[0] : null;
}

/** Line-table dates: "9/1", "09/01", "9-1", "9/1/26", "2026-09-01" compare equal when they mean the same day. Anything else is compared trimmed and lowercase. */
export function normalizeLineDate(s) {
  const t = String(s ?? "").trim();
  let m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return `${m[2].padStart(2, "0")}/${m[3].padStart(2, "0")}/${m[1]}`;
  m = t.match(/^(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2}|\d{4}))?$/);
  if (m) {
    const y = m[3] ? (m[3].length === 2 ? "20" + m[3] : m[3]) : "";
    return `${m[1].padStart(2, "0")}/${m[2].padStart(2, "0")}${y ? "/" + y : ""}`;
  }
  return t.toLowerCase();
}

/**
 * a = { state, setting: "hospital"|"er"|"doctor"|"other", insured: true|false|null (null = not answered yet), amount: number, billDate: "YYYY-MM-DD"|"",
 *       itemized: bool, nonprofit: "yes"|"no"|"government"|"unsure", gfe: bool, gfeAmount: number, gfeEarly: bool,
 *       surprise: "yes"|"no"|"unsure", denied: bool, denialDate: "YYYY-MM-DD"|"" (day the denial notice arrived), eobOwe: number (what the EOB says you owe), collections: bool, collectorNotice: "YYYY-MM-DD"|"" (date on the collector's notice),
 *       collectorEnd: "YYYY-MM-DD"|"" (last day to dispute, as printed on that notice), collectorReceived: "YYYY-MM-DD"|"" (day it reached the user) }
 * returns rights sorted: open hard deadlines soonest first, then the rest. `soft` deadlines are federal floors that
 * never bar applying, so the UI must not print "missed" for them.
 */
export function rightsFor(a, today = new Date().toISOString().slice(0, 10), lang = "en") {
  const t = STR[lang] || STR.en;
  const out = [];
  const st = (a.state || "").toUpperCase();
  const hospital = a.setting === "hospital" || a.setting === "er";
  const tx = st === "TX";
  // insured is true, false or null: the estimate dispute (uninsured or self-pay) and the insurance cards show only once it is answered
  const insured = a.insured === true, uninsured = a.insured === false;
  const dl = (days) => (a.billDate ? addDays(a.billDate, days) : null);
  const rightsSrc = lang === "es" ? SOURCES.rights_es : SOURCES.rights;
  const nonres = " " + t.nonres;

  out.push({
    id: "itemized", letter: "itemized", priority: 1,
    title: t.itemized_t,
    why: a.itemized ? t.itemized_have : t.itemized_why + (tx ? t.itemized_tx : ""),
    action: a.itemized ? t.itemized_act_have : t.itemized_act,
    deadline: null, sources: tx ? [SOURCES.hipaa, SOURCES.tx185] : [SOURCES.hipaa],
  });

  if (tx) {
    out.push({
      id: "tx185", letter: "itemized", also: a.collections ? ["validation"] : [], priority: 1,
      title: t.tx185_t,
      why: t.tx185_why + t.tx185_who,
      action: a.itemized ? t.tx185_act_have : a.collections ? t.tx185_act_coll : t.tx185_act,
      deadline: null, sources: [SOURCES.tx185, SOURCES.tx185hb216, SOURCES.tha185],
    });
  }

  const stateLaw = hospital ? STATE_CHARITY[st] : null;
  if (stateLaw) {
    out.push({
      id: "fap", letter: "fap", priority: 2,
      title: t.state_t,
      why: (stateLaw[lang] || stateLaw.en) + (a.nonprofit === "yes" || a.nonprofit === "unsure" ? t.state_fed : ""),
      action: t.state_act + nonres,
      deadline: stateLaw.deadline ? dl(240) : null, soft: true, deadlineLabel: t.window,
      sources: [stateLaw.src].concat(a.nonprofit === "no" ? [] : [SOURCES.fap, SOURCES.eca]),
    });
  } else if (hospital && a.nonprofit === "government") {
    // a public hospital is not "no IRS rules": section 501(r) covers hospital organizations recognized under 501(c)(3), which a government hospital may or may not be
    out.push({ id: "fap", letter: "fap", priority: 2, title: t.gov_t, why: t.gov_why, action: t.gov_act + nonres, deadline: null, sources: [SOURCES.hospdef, SOURCES.kff] });
  } else if (hospital && a.nonprofit !== "no") {
    out.push({
      id: "fap", letter: "fap", priority: 2,
      title: t.fap_t,
      why: (a.nonprofit === "unsure" ? t.fap_unsure : t.fap_yes) + t.fap_why,
      action: t.fap_act + nonres,
      deadline: dl(240), soft: true, deadlineLabel: t.window,
      sources: [SOURCES.fap, SOURCES.eca],
    });
  } else if (hospital && a.nonprofit === "no") {
    out.push({ id: "fap", letter: "fap", priority: 3, title: t.forprofit_t, why: t.forprofit_why, action: t.forprofit_act, deadline: null, sources: [SOURCES.kff] });
  }

  if (tx && hospital) {
    out.push({ id: "tx61", letter: null, priority: 3, title: t.tx61_t, why: t.tx61_why, action: t.tx61_act, deadline: null, sources: [SOURCES.tx61] });
  }

  const over = a.amount - (a.gfeAmount || 0);
  if (uninsured && a.gfe && (a.gfeAmount || 0) > 0 && over >= 400) {   // a blank estimate is not a $0 estimate
    const ok = a.gfeEarly !== false;
    out.push({
      id: "gfe", letter: "gfe", priority: 0,
      title: t.gfe_t(Math.round(over).toLocaleString()),
      why: t.gfe_why + t.gfe_protect + (ok ? "" : t.gfe_late),
      action: t.gfe_act,
      deadline: dl(120), deadlineLabel: t.gfe_dl,
      sources: [SOURCES.gfe, SOURCES.portal, SOURCES.gfe610, SOURCES.gfe620],
    });
  } else if (uninsured && !a.gfe) {
    out.push({ id: "nogfe", letter: null, priority: 4, title: t.nogfe_t, why: t.nogfe_why, action: t.nogfe_act, deadline: null, sources: [SOURCES.gfe, rightsSrc] });
  }

  if (insured && (a.surprise === "yes" || a.surprise === "unsure")) {
    out.push({ id: "nsa", letter: "nsa", priority: 1, title: t.nsa_t, why: t.nsa_why, action: t.nsa_act, deadline: null, sources: [rightsSrc] });
  }

  if (insured && a.denied) {
    // the 180 days run from the day the denial notice was received; blank until the patient enters that date
    const dn = a.denialDate && isIsoDate(a.denialDate) && a.denialDate <= today ? a.denialDate : null;
    out.push({
      id: "appeal", letter: "appeal", priority: 1, title: t.appeal_t, why: t.appeal_why + t.appeal_other, action: t.appeal_act,
      deadline: dn ? addDays(dn, 180) : null, deadlineLabel: t.appeal_dl, sources: [SOURCES.appeal, SOURCES.external],
    });
  }

  if (a.collections) {
    // the validation period ends 30 days after the notice is received or assumed received, and the notice prints the end date it will use (12 CFR 1006.34)
    const win = collectionsWindow({ notice: a.collectorNotice, end: a.collectorEnd, received: a.collectorReceived }, today);
    const early = !!win && win.basis === "early";
    const label = !win ? "" : win.basis === "printed" ? t.coll_dl_printed : win.basis === "received" ? t.coll_dl_recv : t.coll_dl_early;
    const late = !!win && !early && daysLeft(win.date, today) < 0;
    const npC = hospital && (a.nonprofit === "yes" || a.nonprofit === "unsure"), govC = hospital && a.nonprofit === "government";
    out.push({
      id: "collections", letter: "validation", priority: 0,
      title: t.coll_t,
      why: t.coll_why + (tx ? t.coll_tx : "") + (npC ? t.coll_np : "") + (govC ? t.coll_gov : "") + (late ? t.coll_late : "") +
        (early ? t.coll_early_note(fmtDay(win.assumedEnd, lang)) : "") + (win ? "" : t.coll_nodate),
      action: t.coll_act,
      deadline: win ? win.date : null, deadlineLabel: label, early, urgentAt: 7,
      sources: [SOURCES.fdcpa, SOURCES.regf34, SOURCES.regf38, SOURCES.bureaus, SOURCES.cfpbmed].concat(npC ? [SOURCES.eca] : govC ? [SOURCES.hospdef] : []),
    });
    if (tx) {
      out.push({ id: "tx392", letter: "validation", priority: 1, title: t.tx392_t, why: t.tx392_why, action: t.tx392_act, deadline: null, sources: [SOURCES.tx392] });
    }
  }

  if (insured) {
    // every insured path starts from the EOB. When the patient types what the EOB says they owe, compare it with the bill.
    const owe = Number(a.eobOwe) > 0 ? Number(a.eobOwe) : 0, bill = Number(a.amount) > 0 ? Number(a.amount) : 0;
    const eobSrc = lang === "es" ? [SOURCES.eob_es, SOURCES.eobterms_es, SOURCES.eobsample_es] : [SOURCES.eob, SOURCES.eobterms, SOURCES.eobsample];
    if (owe && bill && bill - owe >= 1) {
      out.push({ id: "eob", letter: "eob", priority: 0, title: t.eob_more_t(Math.round(bill - owe).toLocaleString()), why: t.eob_more_why, action: t.eob_more_act, deadline: null, sources: eobSrc });
    } else if (owe && bill) {
      out.push({ id: "eob", letter: null, priority: 3, title: t.eob_ok_t, why: t.eob_ok_why, action: t.eob_ok_act, deadline: null, sources: eobSrc });
    } else {
      out.push({ id: "eob", letter: null, priority: 3, title: t.eob_t, why: t.eob_why, action: t.eob_act, deadline: null, sources: eobSrc });
    }
  }

  for (const r of out) r.daysLeft = r.deadline ? daysLeft(r.deadline, today) : null;
  return out.sort((x, y) => {
    const hard = (r) => (r.deadline && !r.soft ? r.daysLeft : 1e6);
    return hard(x) !== hard(y) ? hard(x) - hard(y) : x.priority - y.priority;
  });
}

/** lines = [{date, code, desc, qty, amount}] -> findings about exact repeats and big single lines. */
export function checkLines(lines, lang = "en") {
  const t = STR[lang] || STR.en;
  const seen = new Map(), findings = [];
  const total = lines.reduce((s, l) => s + (Number(l.amount) || 0), 0);
  lines.forEach((l, i) => {
    const key = [normalizeLineDate(l.date), (l.code || "").trim().toUpperCase(), (l.desc || "").trim().toLowerCase(), Number(l.amount)].join("|");
    if (seen.has(key)) findings.push({ line: i, kind: "duplicate", note: t.dup(seen.get(key) + 1), ask: t.dup_ask(seen.get(key) + 1) });
    else seen.set(key, i);
    if (Number(l.qty) > 1) findings.push({ line: i, kind: "quantity", note: t.qty(l.qty), ask: t.qty_ask(l.qty) });
    if (total > 0 && Number(l.amount) / total > 0.4 && lines.length > 2) findings.push({ line: i, kind: "large", note: t.large, ask: t.large_ask });
  });
  return { total, findings };
}

// ---- "Questions people ask": the crawlable FAQ under the tool -------------------------------------------------------
// Every answer restates what the cards above already say and cites a source from SOURCES. No new legal claims.
// scripts/build_es.mjs writes faqHtml(lang) into web/index.html and web/es/index.html so search engines see it without
// running the page, and the page calls faqHtml(lang) again when the language switch is used. Keep EN and ES in the same order.
export const FAQ_TEXT = {
  en: {
    title: "Questions people ask",
    source: "Source:",
    prices: "What do hospitals near you charge? See what DFW hospitals post as the cash price for common services.",
    pricesLink: "DFW hospital cash prices",
    note: "Self-help information, not legal advice. Rules last checked",
  },
  es: {
    title: "Preguntas frecuentes",
    source: "Fuente:",
    prices: "¿Cuánto cobran los hospitales cerca de usted? Vea el precio de contado que los hospitales de DFW publican para servicios comunes.",
    pricesLink: "Precios de contado de hospitales de DFW (en inglés)",
    note: "Información de autoayuda, no asesoría legal. Reglas revisadas por última vez el",
  },
};
export const PRICES_URL = "https://mitchloveswords.com/prices";

export const FAQ = {
  en: [
    { id: "dispute", src: ["hipaa", "eob"],
      q: "How do I dispute a medical bill?",
      a: "Start by getting the itemized bill, which lists every service, its billing code and its charge, and put it next to your insurance Explanation of Benefits (EOB) if you have one. The provider's bill should not ask for more than the EOB says you owe. Then check every line against what actually happened, and send the provider a letter that lists each charge you dispute and asks for a corrected bill. The tool above writes that letter from your answers." },
    { id: "assist", src: ["fap", "eca"],
      q: "Can I negotiate a hospital bill or get financial assistance?",
      a: "Start by asking for financial assistance. Most US hospitals are nonprofits, and a nonprofit hospital must have a written financial assistance policy. If you qualify, it cannot charge you more than it generally bills insured patients. Each hospital sets its own eligibility, which is often wider than people expect, so apply even if you have insurance or think you earn too much. Ask for the application and the plain-language summary, and ask the hospital to hold collections while you apply. The federal window is 240 days from the first bill; apply anyway if it has passed. You can also ask for the hospital's posted cash price for the biggest items on your bill." },
    { id: "texas-assist", src: ["fap", "kff", "tx61"],
      q: "How do I get hospital financial assistance in Texas?",
      a: "Ask the billing office for the financial assistance application and the plain-language summary. This tool knows the charity care laws of California, New York, Washington, Colorado and Maryland. Texas is not one of them, so for a Texas hospital it uses the federal rule for nonprofit hospitals. That rule says the hospital must have a written financial assistance policy. If you qualify, it cannot charge you more than it usually bills patients with insurance. Most public hospitals have their own financial assistance program. For a government-run hospital, ask whether the IRS nonprofit rules in section 501(r) apply to it. A for-profit hospital does not have to offer charity care under federal law, but many have a discount or hardship program, and it costs nothing to ask. If you live outside the area the hospital serves, read the part of its published policy for non-residents and ask to be screened under it. Texas also has a separate county and hospital district program under Health and Safety Code chapter 61. Where you live decides which one applies to you." },
    { id: "itemized", src: ["hipaa"],
      q: "How do I ask for an itemized bill?",
      a: "Send a written request for the itemized bill, with every service, code and charge, and a copy of your billing records. You have a federal right to your billing records under HIPAA, and providers generally have 30 days to respond. Send it by certified mail or through the provider's portal, and keep a copy. The tool above writes the request letter." },
    { id: "texas-itemized", src: ["tx185", "tx185hb216", "tha185"],
      q: "Does Texas require an itemized bill before debt collection?",
      a: "Under Texas Health and Safety Code chapter 185 (SB 490 in 2023, changed by HB 216 in 2025), a health care provider that asks you to pay after care must send a written itemized bill with the request, and no later than 30 days after it receives the final payment from your insurer. The bill must describe each service in plain language, show, if the provider billed your insurer, the billing codes sent to it with the amounts billed and paid, and show what the provider says you owe for each item. A provider may not pursue debt collection until it has complied. The law covers licensed facilities such as hospitals but not federally qualified health centers, and the Texas Hospital Association's guidance says doctors in their own practice and physician groups that contract with hospitals are not covered, and off-campus hospital clinics may be outside it. If an account has already gone to collections, ask the collector whether the provider gave you the itemized bill first." },
    { id: "texas-collector", src: ["tx392"],
      q: "Can I dispute wrong information in a debt collector's file in Texas?",
      a: "Yes, in writing. Texas Finance Code 392.202 lets you notify a third-party debt collector that an item in its file about the debt is inaccurate. The collector must keep a written record and stop collecting until its investigation finds the accurate amount, and it must answer in writing within 30 days of getting your notice: deny the problem, admit it, or say it has not had enough time. If it admits the item is wrong, it must correct its file within five business days and stop collecting the wrong part. The section sets no deadline of its own for your notice. This is separate from the federal 30-day window to dispute a debt." },
    { id: "gfe", src: ["gfe", "portal"],
      q: "How do I dispute a bill that is higher than my Good Faith Estimate?",
      a: "You can use the federal dispute process if three things are true. You had no insurance, or you paid yourself. You got a written estimate at least 3 business days before care. And one provider's bill is at least $400 more than that same provider's estimate. It costs $25. If you win, the $25 comes off your bill. File in the CMS dispute portal within 120 days of the bill date, and tell the provider in writing that you are disputing. While you dispute, the provider may not send the bill to collections, threaten to, charge late fees, or punish you for disputing." },
    { id: "surprise", src: ["rights"],
      q: "What is a surprise medical bill, and what protects me?",
      a: "With insurance, the No Surprises Act protects you from balance bills for emergency care, for out-of-network doctors at an in-network hospital, and for air ambulances. You should owe only your normal in-network cost-sharing. Compare the bill to your Explanation of Benefits. If they are billing you above your in-network cost-sharing, send the letter and file a complaint with CMS or call 1-800-985-3059." },
    { id: "collections", src: ["fdcpa", "regf34", "regf38"],
      q: "A debt collector is contacting me about a medical bill. What do I do?",
      a: "A debt collector has to send you a validation notice. If you dispute in writing within the window the notice gives, collection has to stop until they verify the debt. That window ends 30 days after you receive the notice, not 30 days after the hospital's bill, and the notice prints the last day to dispute as a date. Send the dispute letter to the collector, not the hospital, and pay nothing on the debt until it is verified." },
    { id: "eob", src: ["eob", "eobterms", "eobsample"],
      q: "What is an Explanation of Benefits (EOB), and do I owe it?",
      a: "An EOB is not a bill. It is a statement from your health plan that shows what the provider charged, the allowed amount (the most your plan counts for that service), what the plan paid, and what you owe. You owe only the amount marked as yours, such as your deductible, copay or coinsurance. A provider in your plan's network may not bill you the difference between its charge and the allowed amount for covered services. Compare the provider's bill with your EOB. If the bill is higher, call the billing office and ask for a corrected bill. The tool above compares the two for you." },
    { id: "denial", src: ["appeal", "external"],
      q: "My insurance denied my claim. How do I appeal?",
      a: "Ask your plan to look again. This is called an internal appeal, and you have 180 days from the day you got the denial notice. Write to your plan with your name, claim number and member ID, and add any support, such as a letter from your doctor. The plan has 30 days to answer if the care has not happened yet, and 60 days if you already got the care. If the plan still says no, you can ask for an external review within 4 months. An outside reviewer decides, usually within 45 days, and the plan must accept that decision. The plan's final answer must tell you how to ask. Medicare and Medicaid have their own steps. The tool above writes the appeal letter." },
  ],
  es: [
    { id: "dispute", src: ["hipaa", "eob_es"],
      q: "¿Cómo reclamo o disputo una factura médica?",
      a: "Empiece por pedir la factura detallada, que enumera cada servicio, su código de facturación y su cargo, y póngala junto a la Explicación de beneficios (EOB) de su seguro si la tiene. La factura del proveedor no debe pedirle más de lo que dice la EOB que usted debe. Luego revise cada línea contra lo que realmente ocurrió y envíe al proveedor una carta que liste cada cargo que disputa y pida una factura corregida. La herramienta de arriba escribe esa carta con sus respuestas. La carta va en inglés porque se envía a la oficina de facturación, con una nota en español que explica qué dice." },
    { id: "assist", src: ["fap", "eca"],
      q: "¿Puedo negociar una factura de hospital o pedir ayuda financiera?",
      a: "Empiece por pedir asistencia financiera. La mayoría de los hospitales en EE. UU. son sin fines de lucro, y un hospital sin fines de lucro debe tener una política escrita de asistencia financiera. Si usted califica, no puede cobrarle más de lo que normalmente cobra a los pacientes con seguro. Cada hospital fija sus requisitos, que suelen ser más amplios de lo que la gente cree, así que solicítela aunque tenga seguro o crea que gana demasiado. Pida la solicitud y el resumen en lenguaje sencillo, y pida que detengan la cobranza mientras la revisan. El plazo federal es de 240 días desde la primera factura; solicítela de todos modos si ya pasó. También puede pedir el precio de contado publicado por el hospital para los artículos más grandes de su factura." },
    { id: "texas-assist", src: ["fap", "kff", "tx61"],
      q: "¿Cómo obtengo ayuda financiera de un hospital en Texas?",
      a: "Pida en la oficina de facturación la solicitud de asistencia financiera y el resumen en lenguaje sencillo. Esta herramienta conoce las leyes de atención de caridad de California, Nueva York, Washington, Colorado y Maryland. Texas no es una de ellas, así que para un hospital de Texas usa la regla federal para hospitales sin fines de lucro. Esa regla dice que el hospital debe tener una política escrita de asistencia financiera. Si usted califica, no puede cobrarle más de lo que normalmente cobra a los pacientes con seguro. La mayoría de los hospitales públicos tienen su propio programa de asistencia financiera. En un hospital del gobierno, pregunte si le aplican las reglas del IRS para hospitales sin fines de lucro de la sección 501(r). Un hospital con fines de lucro no tiene que ofrecer atención de caridad según la ley federal, pero muchos tienen un programa de descuento o de dificultad económica, y preguntar no cuesta nada. Si vive fuera del área que atiende el hospital, lea la parte de su política publicada para quienes no son residentes y pida que lo evalúen bajo esa parte. Texas también tiene un programa aparte del condado y del distrito hospitalario, en el capítulo 61 del Código de Salud y Seguridad. Dónde vive usted decide cuál le aplica." },
    { id: "itemized", src: ["hipaa"],
      q: "¿Cómo pido la factura detallada?",
      a: "Envíe una solicitud por escrito de la factura detallada, con cada servicio, código y cargo, y una copia de sus registros de facturación. Usted tiene el derecho federal de acceder a sus registros de facturación bajo HIPAA, y por lo general los proveedores tienen 30 días para responder. Envíela por correo certificado o por el portal del proveedor, y guarde una copia. La herramienta de arriba escribe la carta de solicitud." },
    { id: "texas-itemized", src: ["tx185", "tx185hb216", "tha185"],
      q: "¿Texas exige una factura detallada antes de la cobranza de deudas?",
      a: "Según el capítulo 185 del Código de Salud y Seguridad de Texas (SB 490 en 2023, cambiado por HB 216 en 2025), un proveedor de atención médica que le pide pagar después de la atención debe enviar con la solicitud una factura detallada por escrito, y a más tardar 30 días después de recibir el pago final de su aseguradora. La factura debe describir cada servicio en lenguaje sencillo, mostrar, si el proveedor facturó a su aseguradora, los códigos de facturación enviados a ella con los montos facturados y pagados, y mostrar lo que el proveedor dice que usted debe por cada artículo. Un proveedor no puede emprender la cobranza de la deuda hasta que haya cumplido. La ley cubre a las instalaciones con licencia, como los hospitales, pero no a los centros de salud calificados federalmente, y la guía de la Asociación de Hospitales de Texas dice que los médicos con consultorio propio y los grupos médicos que contratan con hospitales no están cubiertos, y que las clínicas del hospital fuera del campus quizá tampoco. Si su cuenta ya pasó a cobranza, pregunte a la agencia de cobro si el proveedor le dio primero la factura detallada." },
    { id: "texas-collector", src: ["tx392"],
      q: "¿Puedo disputar información incorrecta en el expediente de una agencia de cobro en Texas?",
      a: "Sí, por escrito. La sección 392.202 del Código de Finanzas de Texas le permite avisar a una agencia de cobro de terceros que un dato de su expediente sobre la deuda es inexacto. La agencia debe llevar un registro escrito y dejar de cobrar hasta que su investigación determine el monto correcto, y debe responder por escrito dentro de los 30 días de recibir su aviso: negar el problema, admitirlo o decir que no ha tenido tiempo suficiente. Si admite que el dato es incorrecto, debe corregir su expediente en cinco días hábiles y dejar de cobrar la parte incorrecta. La sección no fija un plazo propio para enviar su aviso. Esto es aparte del plazo federal de 30 días para disputar una deuda." },
    { id: "gfe", src: ["gfe", "portal"],
      q: "¿Cómo disputo una factura mayor que mi estimación de buena fe?",
      a: "Puede usar el proceso federal de disputa si se cumplen tres cosas. No tenía seguro, o pagó por su cuenta. Recibió una estimación por escrito al menos 3 días hábiles antes de la atención. Y la factura de un proveedor es al menos $400 mayor que la estimación de ese mismo proveedor. Cuesta $25. Si usted gana, los $25 se descuentan de su factura. Presente la disputa en el portal de CMS dentro de los 120 días desde la fecha de la factura, y avise al proveedor por escrito que está disputando. Mientras usted disputa, el proveedor no puede mandar la factura a cobranza, amenazar con hacerlo, cobrar recargos por mora ni castigarlo por disputar." },
    { id: "surprise", src: ["rights_es"],
      q: "¿Qué es una factura médica sorpresa y qué me protege?",
      a: "Con seguro, la Ley Sin Sorpresas lo protege de facturas por saldo en atención de emergencia, por médicos fuera de la red en un hospital dentro de la red, y por ambulancia aérea. Solo debería pagar su costo compartido normal dentro de la red. Compare la factura con su Explicación de beneficios. Si le cobran más que su costo compartido dentro de la red, envíe la carta y presente una queja ante CMS o llame al 1-800-985-3059." },
    { id: "collections", src: ["fdcpa", "regf34", "regf38"],
      q: "Una agencia de cobro me contactó por una factura médica. ¿Qué hago?",
      a: "Una agencia de cobro debe enviarle un aviso de validación. Si usted disputa por escrito dentro del plazo que indica, la cobranza debe detenerse hasta que verifiquen la deuda. Ese plazo termina 30 días después de que usted recibe el aviso, no 30 días después de la factura del hospital, y el aviso imprime el último día para disputar como una fecha. Envíe la carta de disputa a la agencia de cobro, no al hospital, y no pague nada de esta deuda hasta que la verifiquen." },
    { id: "eob", src: ["eob_es", "eobterms_es", "eobsample_es"],
      q: "¿Qué es una Explicación de beneficios (EOB) y debo pagarla?",
      a: "Una EOB no es una factura. Es un estado de cuenta de su plan de salud que muestra lo que cobró el proveedor, el monto permitido (lo máximo que su plan reconoce por ese servicio), lo que pagó el plan y lo que usted debe. Usted solo debe el monto marcado como suyo, como su deducible, copago o coseguro. Un proveedor de la red de su plan no puede cobrarle la diferencia entre su cargo y el monto permitido por servicios cubiertos. Compare la factura del proveedor con su EOB. Si la factura es mayor, llame a la oficina de facturación y pida una factura corregida. La herramienta de arriba compara las dos por usted." },
    { id: "denial", src: ["appeal", "external"],
      q: "Mi seguro negó mi reclamación. ¿Cómo apelo?",
      a: "Pida a su plan que la revise otra vez. Esto se llama apelación interna, y tiene 180 días desde el día en que recibió el aviso de negación. Escriba a su plan con su nombre, número de reclamación y número de miembro, y agregue apoyo, como una carta de su médico. El plan tiene 30 días para responder si la atención todavía no ocurrió, y 60 días si ya la recibió. Si el plan sigue diciendo que no, puede pedir una revisión externa dentro de 4 meses. Un revisor independiente decide, por lo general en 45 días, y el plan debe aceptar esa decisión. La respuesta final del plan debe explicarle cómo pedirla. Medicare y Medicaid tienen sus propios pasos. La herramienta de arriba escribe la carta de apelación." },
  ],
};

const escH = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/** The inner HTML of <section id="faq">: plain headings and paragraphs, so it reads without the page's script. */
export function faqHtml(lang = "en") {
  const L = lang === "es" ? "es" : "en";
  const x = FAQ_TEXT[L];
  const items = FAQ[L].map((f) => {
    const links = f.src.map((k) => `<a href="${escH(SOURCES[k].url)}" target="_blank" rel="noopener" lang="${k.endsWith("_es") ? "es" : "en"}">${escH(SOURCES[k].label)}</a>`).join("; ");
    return `<h3 id="faq-${f.id}">${escH(f.q)}</h3><p>${escH(f.a)}</p><p class="src">${x.source} ${links}</p>`;
  }).join("\n");
  return `<h2>${escH(x.title)}</h2>\n${items}\n<p class="fine">${escH(x.prices)} <a href="${PRICES_URL}">${escH(x.pricesLink)}</a></p>\n<p class="fine">${escH(x.note)} ${RULES_CHECKED}.</p>`;
}
