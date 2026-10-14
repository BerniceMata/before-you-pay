// build_es.mjs: writes the search-facing parts of the two pages and the static Spanish page.
//
//   node scripts/build_es.mjs          rewrite web/index.html (seo, faq and language-link blocks) and web/es/index.html
//   node scripts/build_es.mjs --check  exit 1 if either file is stale (the tests do the same in memory)
//
// web/index.html stays the one source of truth for the tool. web/es/index.html is generated from it: Spanish head tags,
// Spanish text baked into the HTML (so a crawler or a slow connection sees Spanish without running the script), the
// Spanish FAQ, and absolute /bill/ paths because the page is served at both /bill/es and /bill/es/.
// Do not edit web/es/index.html by hand; edit web/index.html (or the T / UI.es tables inside it) and run this again.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FAQ, faqHtml } from "../web/rules.js";

export const SITE = "https://mitchloveswords.com";
export const BASE = "/bill/";                       // where web/ is served on the live site
export const MODIFIED = "2026-10-14";                // schema dateModified: bump when the page or rules change
export const OG_IMAGE = `${SITE}${BASE}og-bill.png`;

export const SEO = {
  en: {
    url: `${SITE}/bill`,
    title: "Dispute a Medical Bill, Know Your Rights | Before You Pay",
    description: "Free tool for a hospital or medical bill: see which patient rights apply, your deadlines, and get the letter. Nothing you type leaves your browser.",
    ogTitle: "Before you pay a medical bill, check your rights",
    ogDescription: "See which patient billing rights apply to you, your deadlines, and get the letter. Free, private, 60 seconds.",
    ogAlt: "Before you pay a medical bill, check your rights. mitchloveswords.com/bill",
    locale: "en_US", webpageName: "Before You Pay: medical bill rights checker",
    authorDescription: "former medical assistant (2021 to 2025)",
    crumbs: ["Mitchell Nicholas", "Before You Pay"],
    altLink: { href: "/bill/es/", hreflang: "es", text: "Versión en español" },
  },
  es: {
    url: `${SITE}/bill/es/`,
    title: "Cómo reclamar una factura médica | Before You Pay",
    description: "Gratis: vea qué derechos le aplican en su factura médica o de hospital, cómo pedir ayuda financiera y la factura detallada, y obtenga la carta.",
    ogTitle: "Antes de pagar una factura médica, conozca sus derechos",
    ogDescription: "Vea qué derechos de facturación le aplican, sus plazos, y obtenga la carta. Gratis, privado, 60 segundos.",
    ogAlt: "Before you pay a medical bill, check your rights. mitchloveswords.com/bill",
    locale: "es_US", webpageName: "Before You Pay: derechos sobre facturas médicas",
    authorDescription: "ex asistente médico (2021 a 2025)",
    crumbs: ["Mitchell Nicholas", "Before You Pay", "Español"],
    altLink: { href: "/bill", hreflang: "en", text: "English version" },
  },
};

const attr = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const text = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const ld = (o) => JSON.stringify(o, null, 2).replace(/</g, "\\u003c");

/** One JSON-LD graph per page. No review, rating or "medically reviewed" markup: none of that is true. */
export function jsonLd(lang) {
  const s = SEO[lang];
  const person = { "@type": "Person", name: "Mitchell Nicholas", description: s.authorDescription };
  const crumbUrls = [`${SITE}/`, `${SITE}/bill`, `${SITE}/bill/es/`];
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebApplication", "@id": `${SITE}/bill#app`, name: "Before You Pay", url: `${SITE}/bill`, applicationCategory: "HealthApplication", operatingSystem: "Web",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, inLanguage: ["en", "es"], creator: { "@type": "Person", name: "Mitchell Nicholas" } },
      { "@type": "WebPage", "@id": `${s.url}#page`, url: s.url, name: s.webpageName, description: s.description, inLanguage: lang, dateModified: MODIFIED,
        about: [{ "@type": "Thing", name: "Medical billing" }, { "@type": "Thing", name: "Patient rights" }],
        author: person, mainEntity: { "@id": `${SITE}/bill#app` }, breadcrumb: { "@id": `${s.url}#crumbs` } },
      { "@type": "BreadcrumbList", "@id": `${s.url}#crumbs`,
        itemListElement: s.crumbs.map((name, i) => ({ "@type": "ListItem", position: i + 1, name, item: crumbUrls[i] })) },
      { "@type": "FAQPage", "@id": `${s.url}#faq`, url: s.url, inLanguage: lang,
        mainEntity: FAQ[lang].map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  };
}

export function seoBlock(lang) {
  const s = SEO[lang];
  const other = lang === "en" ? "es" : "en";
  return [
    `<title>${text(s.title)}</title>`,
    `<meta name="description" content="${attr(s.description)}">`,
    `<link rel="canonical" href="${s.url}">`,
    `<link rel="alternate" hreflang="en" href="${SEO.en.url}">`,
    `<link rel="alternate" hreflang="es" href="${SEO.es.url}">`,
    `<link rel="alternate" hreflang="x-default" href="${SEO.en.url}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="Before You Pay">`,
    `<meta property="og:url" content="${s.url}">`,
    `<meta property="og:title" content="${attr(s.ogTitle)}">`,
    `<meta property="og:description" content="${attr(s.ogDescription)}">`,
    `<meta property="og:image" content="${OG_IMAGE}">`,
    `<meta property="og:image:type" content="image/png">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${attr(s.ogAlt)}">`,
    `<meta property="og:locale" content="${s.locale}">`,
    `<meta property="og:locale:alternate" content="${SEO[other].locale}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${attr(s.ogTitle)}">`,
    `<meta name="twitter:description" content="${attr(s.ogDescription)}">`,
    `<meta name="twitter:image" content="${OG_IMAGE}">`,
    `<meta name="twitter:image:alt" content="${attr(s.ogAlt)}">`,
    `<script type="application/ld+json">`,
    ld(jsonLd(lang)),
    `</script>`,
  ].join("\n");
}

export const faqSection = (lang) => `<section class="section faq" id="faq">\n${faqHtml(lang)}\n</section>`;
export const altLink = (lang) => { const a = SEO[lang].altLink; return `<a href="${a.href}" hreflang="${a.hreflang}" lang="${a.hreflang}">${a.text}</a>`; };

const lf = (s) => s.replace(/\r\n/g, "\n");
function between(html, open, close, inner) {
  const a = html.indexOf(open), b = html.indexOf(close);
  if (a < 0 || b < a || html.indexOf(open, a + 1) >= 0) throw new Error(`marker pair ${open} ... ${close} must appear exactly once`);
  return html.slice(0, a + open.length) + inner + html.slice(b);
}
function once(html, old, rep) {
  const n = html.split(old).length - 1;
  if (n !== 1) throw new Error(`expected exactly one ${JSON.stringify(old.slice(0, 70))}, found ${n}`);
  return html.replace(old, () => rep);
}

/** Rewrites the generated blocks of the English page. Idempotent. */
export function buildEn(src) {
  const nl = src.includes("\r\n") ? "\r\n" : "\n";
  let h = lf(src);
  h = between(h, "<!-- seo:start -->", "<!-- seo:end -->", "\n" + seoBlock("en") + "\n");
  h = between(h, "<!-- faq:start -->", "<!-- faq:end -->", "\n" + faqSection("en") + "\n  ");
  h = between(h, "<!-- altlink:start -->", "<!-- altlink:end -->", altLink("en"));
  return nl === "\r\n" ? h.replace(/\n/g, "\r\n") : h;
}

/** T (Spanish text by exact English string) and UI, read straight out of the page's module script. */
export function loadTU(html) {
  const s = lf(html);
  const script = s.slice(s.indexOf('<script type="module">'));
  const body = script.slice(script.indexOf("const T = {"), script.indexOf("const u = () => UI[lang];"));
  return new Function("lang", body + "; return { T, UI };")("en");
}

const decode = (s) => s.replace(/&middot;/g, "·").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');

/** The static Spanish page, built from the (already built) English page. */
export function buildEs(src) {
  const nl = src.includes("\r\n") ? "\r\n" : "\n";
  let h = lf(buildEn(src));
  const { T, UI } = loadTU(h);

  h = once(h, '<html lang="en">', '<html lang="es" data-preset="es">');
  h = between(h, "<!-- seo:start -->", "<!-- seo:end -->", "\n" + seoBlock("es") + "\n");
  h = between(h, "<!-- faq:start -->", "<!-- faq:end -->", "\n" + faqSection("es") + "\n  ");
  h = between(h, "<!-- altlink:start -->", "<!-- altlink:end -->", altLink("es"));

  // paths: the page is served at /bill/es and /bill/es/, so relative paths cannot work
  h = once(h, 'from "./rules.js"', `from "${BASE}rules.js"`);
  h = once(h, 'from "./letters.js"', `from "${BASE}letters.js"`);
  h = once(h, "fetch(`hospitals/${st}.json`)", "fetch(`" + BASE + "hospitals/${st}.json`)");

  // body text: Spanish baked into the HTML for everything the T table covers
  const a = h.indexOf("<body>"), b = h.indexOf('<script type="module">');
  let body = h.slice(a, b);
  const used = new Set();
  body = body.replace(/>([^<>]+)</g, (m, t) => {
    const k = decode(t.trim());
    if (!Object.hasOwn(T, k)) return m;
    used.add(k);
    return ">" + t.replace(t.trim(), text(T[k])) + "<";
  });
  body = body.replace(/placeholder="([^"]*)"/g, (m, p) => {
    const k = decode(p);
    if (!Object.hasOwn(T, k)) return m;
    used.add(k);
    return `placeholder="${attr(T[k])}"`;
  });
  const missing = Object.keys(T).filter((k) => !used.has(k));
  if (missing.length) throw new Error("T keys not found in the page body: " + missing.join(" | "));

  // headline spans, about paragraph (keep the English original so the language switch can restore it), language buttons
  body = once(body, '<span data-s="h1a">Before you pay that</span>', `<span data-s="h1a">${text(UI.es.h1a)}</span>`);
  body = once(body, '<em data-s="h1b">medical bill</em>', `<em data-s="h1b">${text(UI.es.h1b)}</em>`);
  body = body.replace(/<p class="fine" id="about">([\s\S]*?)<\/p>/, (m, inner) => `<p class="fine" id="about" data-en="${attr(inner)}">${UI.es.about}</p>`);
  if (!body.includes('data-en="')) throw new Error("about paragraph not found");
  body = once(body, 'data-lang="en" aria-pressed="true"', 'data-lang="en" aria-pressed="false"');
  body = once(body, 'data-lang="es">', 'data-lang="es" aria-pressed="true">');
  h = h.slice(0, a) + body + h.slice(b);

  return nl === "\r\n" ? h.replace(/\n/g, "\r\n") : h;
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "web");
const files = { en: path.join(root, "index.html"), es: path.join(root, "es", "index.html") };

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const en0 = fs.readFileSync(files.en, "utf8");
  const en = buildEn(en0), es = buildEs(en0);
  const esOld = fs.existsSync(files.es) ? fs.readFileSync(files.es, "utf8") : "";
  if (process.argv.includes("--check")) {
    const stale = [en !== en0 && "web/index.html", es !== esOld && "web/es/index.html"].filter(Boolean);
    if (stale.length) { console.error("stale: " + stale.join(", ") + " (run node scripts/build_es.mjs)"); process.exit(1); }
    console.log("up to date");
  } else {
    fs.mkdirSync(path.dirname(files.es), { recursive: true });
    if (en !== en0) fs.writeFileSync(files.en, en);
    if (es !== esOld) fs.writeFileSync(files.es, es);
    console.log(`web/index.html ${en !== en0 ? "updated" : "unchanged"}, web/es/index.html ${es !== esOld ? "updated" : "unchanged"}`);
  }
}
