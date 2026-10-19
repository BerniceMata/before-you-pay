// Search-facing parts: head tags, structured data, the static Spanish page, the crawlable FAQ. No browser, no network.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { SOURCES, FAQ, FAQ_TEXT, faqHtml, PRICES_URL } from "../web/rules.js";
import { buildEn, buildEs, loadTU, SEO, OG_IMAGE, MODIFIED } from "../scripts/build_es.mjs";

const DASH = String.fromCharCode(8212);
const read = (f) => fs.readFileSync(new URL(f, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const en = read("../web/index.html");
const es = read("../web/es/index.html");
const pages = { en, es };
const meta = (h, re) => h.match(re)?.[1];
const ldOf = (h) => JSON.parse(h.match(/<script type="application\/ld\+json">\n([\s\S]*?)\n<\/script>/)[1]);
const scriptOf = (h) => h.slice(h.indexOf('<script type="module">'), h.indexOf("</script>", h.indexOf('<script type="module">')));
const plain = (html) => html.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');

test("the generated blocks and the Spanish page are up to date (run node scripts/build_es.mjs)", () => {
  assert.equal(buildEn(en), en);
  assert.equal(buildEs(en), es);
});

for (const lang of ["en", "es"]) {
  const h = pages[lang], s = SEO[lang];

  test(`${lang}: title under 60, description under 155, canonical and one h1`, () => {
    const title = meta(h, /<title>([^<]*)<\/title>/);
    const desc = meta(h, /<meta name="description" content="([^"]*)">/);
    assert.ok(title.length < 60, title.length + " " + title);
    assert.ok(desc.length < 155, desc.length + " " + desc);
    assert.equal(title, s.title);
    assert.equal(meta(h, /<link rel="canonical" href="([^"]*)">/), s.url);
    assert.equal((h.match(/<h1[ >]/g) || []).length, 1);
    assert.equal((h.match(/<title>/g) || []).length, 1);
  });

  test(`${lang}: hreflang en, es and x-default are reciprocal and absolute`, () => {
    const alts = [...h.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map((m) => [m[1], m[2]]);
    assert.deepEqual(alts, [["en", "https://mitchloveswords.com/bill"], ["es", "https://mitchloveswords.com/bill/es/"], ["x-default", "https://mitchloveswords.com/bill"]]);
  });

  test(`${lang}: Open Graph and Twitter tags, image is absolute`, () => {
    for (const p of ["og:title", "og:description", "og:url", "og:image", "og:type"]) assert.match(h, new RegExp(`<meta property="${p}" content="[^"]+">`), p);
    assert.equal(meta(h, /<meta property="og:image" content="([^"]*)">/), OG_IMAGE);
    assert.equal(meta(h, /<meta property="og:image:width" content="([^"]*)">/), "1200");
    assert.equal(meta(h, /<meta property="og:image:height" content="([^"]*)">/), "630");
    assert.equal(meta(h, /<meta property="og:url" content="([^"]*)">/), s.url);
    assert.equal(meta(h, /<meta name="twitter:card" content="([^"]*)">/), "summary_large_image");
    assert.equal(meta(h, /<meta name="twitter:image" content="([^"]*)">/), OG_IMAGE);
  });

  test(`${lang}: JSON-LD has the app, the page, the breadcrumb and the FAQ, and claims no review`, () => {
    const g = Object.fromEntries(ldOf(h)["@graph"].map((n) => [n["@type"], n]));
    const app = g.WebApplication;
    assert.equal(app.name, "Before You Pay");
    assert.equal(app.applicationCategory, "HealthApplication");
    assert.equal(app.operatingSystem, "Web");
    assert.deepEqual(app.offers, { "@type": "Offer", price: "0", priceCurrency: "USD" });
    assert.deepEqual(app.inLanguage, ["en", "es"]);
    assert.deepEqual(app.creator, { "@type": "Person", name: "Mitchell Nicholas" });
    const page = g.WebPage;
    assert.equal(page.dateModified, MODIFIED);
    assert.equal(page.inLanguage, lang);
    assert.deepEqual(page.about.map((a) => a.name), ["Medical billing", "Patient rights"]);
    assert.equal(page.author.name, "Mitchell Nicholas");
    assert.equal(page.author["@type"], "Person");
    assert.equal(page.author.description, undefined, "no medical assistant description (Mitchell 2026-10-14)");
    assert.equal(g.BreadcrumbList.itemListElement[0].position, 1);
    assert.equal(g.BreadcrumbList.itemListElement.at(-1).position, g.BreadcrumbList.itemListElement.length);
    assert.ok(!/reviewedBy|"review"|aggregateRating|ratingValue|MedicalWebPage|medically reviewed|revisado médicamente/i.test(h), "no review or medical-review claims");
  });

  test(`${lang}: the FAQPage JSON-LD says exactly what the visible FAQ says`, () => {
    const faq = ldOf(h)["@graph"].find((n) => n["@type"] === "FAQPage");
    const section = h.slice(h.indexOf('<section class="section faq" id="faq">'), h.indexOf("</section>", h.indexOf('id="faq"')));
    assert.equal(faq.mainEntity.length, FAQ[lang].length);
    faq.mainEntity.forEach((q, i) => {
      assert.equal(q.name, FAQ[lang][i].q);
      assert.equal(q.acceptedAnswer.text, FAQ[lang][i].a);
      assert.ok(plain(section).includes(q.name) && plain(section).includes(q.acceptedAnswer.text), "visible: " + q.name);
    });
  });

  test(`${lang}: the FAQ links each answer to its official source and the prices page`, () => {
    const section = h.slice(h.indexOf('<section class="section faq" id="faq">'), h.indexOf("</section>", h.indexOf('id="faq"')));
    assert.equal(section, `<section class="section faq" id="faq">\n${faqHtml(lang)}\n`);
    for (const f of FAQ[lang]) for (const k of f.src) assert.ok(section.includes(`href="${SOURCES[k].url}"`), f.id + " " + k);
    assert.ok(section.includes(`<a href="${PRICES_URL}">`));
    assert.ok(!section.includes('class="q"'), "SITE-06 only governs form questions; the FAQ must not reuse that class");
    assert.ok(!section.includes(DASH));
  });
}

test("FAQ: 6 to 11 items, English and Spanish match one to one, every source exists", () => {
  assert.ok(FAQ.en.length >= 6 && FAQ.en.length <= 11, "count " + FAQ.en.length);
  assert.deepEqual(FAQ.es.map((f) => f.id), FAQ.en.map((f) => f.id));
  assert.deepEqual(Object.keys(FAQ_TEXT.es), Object.keys(FAQ_TEXT.en));
  for (let i = 0; i < FAQ.en.length; i++) {
    const a = FAQ.en[i], b = FAQ.es[i];
    assert.equal(a.src.length, b.src.length, a.id);
    assert.ok(a.src.length >= 1, a.id);
    for (const k of [...a.src, ...b.src]) assert.ok(SOURCES[k]?.url?.startsWith("https://"), `${a.id}: unknown source ${k}`);
    assert.deepEqual(a.src.map((k) => SOURCES[k].url), b.src.map((k) => SOURCES[k].url), a.id + " links the same pages in both languages");
    for (const t of [a.q, a.a, b.q, b.a]) assert.ok(t.length > 20 && !t.includes(DASH), a.id);
  }
});

test("FAQ answers keep the numbers the rules engine uses, in both languages", () => {
  const body = (l, id) => FAQ[l].find((f) => f.id === id).a;
  for (const l of ["en", "es"]) {
    for (const n of ["$400", "$25", "120", "3 "]) assert.ok(body(l, "gfe").includes(n), l + " gfe " + n);
    assert.ok(body(l, "collections").includes("30"), l + " collections");
    assert.ok(body(l, "itemized").includes("30"), l + " itemized");
    assert.ok(body(l, "assist").includes("240"), l + " window");
    assert.ok(body(l, "texas-itemized").includes("185") && body(l, "texas-itemized").includes("SB 490") && body(l, "texas-itemized").includes("HB 216"), l + " texas");
    assert.ok(body(l, "texas-collector").includes("392.202") && body(l, "texas-collector").includes("30"), l + " texas collector");
    assert.ok(body(l, "surprise").includes("1-800-985-3059"), l + " help line");
    for (const f of FAQ[l]) assert.ok(!/guarantee|garantiza|you will win|ganará|medically reviewed/i.test(f.a), f.id + " promises an outcome");
  }
});

test("the static Spanish page starts in Spanish and loads its scripts from /bill/", () => {
  assert.match(es, /<html lang="es" data-preset="es">/);
  assert.match(en, /<html lang="en">/);
  const sc = scriptOf(es);
  assert.ok(sc.includes('from "/bill/rules.js"') && sc.includes('from "/bill/letters.js"'));
  assert.ok(!sc.includes('"./rules.js"') && !sc.includes('"./letters.js"'));
  assert.equal((sc.match(/\bfetch\(/g) || []).length, 1);
  assert.ok(sc.includes("fetch(`/bill/hospitals/${st}.json`)"));
  assert.equal((sc.match(/sendBeacon\(/g) || []).length, 1);
  assert.ok(es.includes('<script defer src="/src.js"></script>'));
  // the same script otherwise: only those three strings differ
  const back = sc.replace('from "/bill/rules.js"', 'from "./rules.js"').replace('from "/bill/letters.js"', 'from "./letters.js"').replace("fetch(`/bill/hospitals/", "fetch(`hospitals/");
  assert.equal(back, scriptOf(en));
  // Spanish is in the HTML itself, not only after the script runs
  const { UI } = loadTU(en);
  assert.ok(es.includes(`<span data-s="h1a">${UI.es.h1a}</span>`));
  for (const s of ["¿Dónde fue la atención?", "Hospitalización o cirugía", "Sus derechos, el más urgente primero", "Reportar una regla incorrecta:"]) assert.ok(es.includes(s), s);
  assert.match(es, /data-lang="es" aria-pressed="true"/);
  assert.match(es, /data-lang="en" aria-pressed="false"/);
  assert.ok(es.includes('placeholder="Empiece a escribir y elija de la lista"'));
  assert.ok(!en.slice(en.indexOf("<body>"), en.indexOf("<script type=\"module\">")).includes("Hospitalización o cirugía"));
});

test("language detection: /bill/es, /bill/es/ and /bill/es/index.html start Spanish; /bill starts English; ?lang= wins", () => {
  const line = scriptOf(en).split("\n").find((l) => l.startsWith("try { lang = new URLSearchParams"));
  assert.ok(line);
  const detect = (html, pathname, search = "", stored = null, navLang = "en-US") => {
    const doc = { documentElement: { dataset: /data-preset="es"/.test(html) ? { preset: "es" } : {} } };
    const ls = { getItem: () => stored };
    return new Function("location", "document", "localStorage", "navigator", `let lang = "en"; ${line}\nif (lang !== "es") lang = "en"; return lang;`)({ pathname, search }, doc, ls, { language: navLang });
  };
  for (const p of ["/bill/es", "/bill/es/", "/bill/es/index.html"]) assert.equal(detect(es, p), "es", p);
  assert.equal(detect(es, "/bill/es", "", "en"), "es", "a stored English choice does not override the Spanish URL");
  assert.equal(detect(es, "/bill/es", "?lang=en"), "en", "the explicit switch still works");
  assert.equal(detect(en, "/bill/"), "en");
  assert.equal(detect(en, "/bill/", "?lang=es"), "es");
  assert.equal(detect(en, "/factura"), "es");
});

test("the language switch can go back to English on the Spanish page (every Spanish string maps back to one English key)", () => {
  const { T } = loadTU(en);
  const vals = Object.values(T);
  assert.equal(new Set(vals).size, vals.length, "two English strings share one Spanish translation");
  const TR = Object.fromEntries(Object.entries(T).map(([k, v]) => [v, k]));
  for (const [k, v] of Object.entries(T)) assert.equal(TR[v], k);
  assert.ok(en.includes('id="about"') && es.includes('id="about" data-en="'));
  assert.ok(scriptOf(en).includes("enOf(n.nodeValue)") && scriptOf(en).includes("dataset.en"));
});

test("the English and Spanish pages link to each other in the body, and the byline matches the schema", () => {
  assert.ok(en.includes('<a href="/bill/es/" hreflang="es" lang="es">'));
  assert.ok(es.includes('<a href="/bill" hreflang="en" lang="en">'));
  assert.ok(en.includes("Built by Mitchell Nicholas.")); assert.ok(!/medical assistant/i.test(en), "no medical assistant byline (Mitchell 2026-10-14)");
  assert.ok(es.includes("Creado por Mitchell Nicholas.")); assert.ok(!/asistente médico/i.test(es));
});

test("og-bill.png is a 1200x630 PNG", () => {
  const buf = fs.readFileSync(new URL("../web/og-bill.png", import.meta.url));
  assert.equal(buf.subarray(1, 4).toString(), "PNG");
  assert.equal(buf.readUInt32BE(16), 1200);
  assert.equal(buf.readUInt32BE(20), 630);
  assert.ok(buf.length < 300000);
});

test("no em dashes in the Spanish page, the build script or the og script", () => {
  for (const f of ["../web/es/index.html", "../scripts/build_es.mjs", "../scripts/make_og.py", "./seo.test.mjs"]) {
    assert.ok(!read(f).includes(DASH), f);
  }
});
