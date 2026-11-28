/* Generates the Day 1–5 trainer decks from slides/content/dayN.json
 *
 *   cd slides && npm install && npm run build
 *
 * Output: docs/assets/slides/DayN-<topic>.pptx (served by the microsite for download)
 *
 * Slide types used in the JSON (every slide may also carry "notes" = speaker notes):
 *   section  {kicker, title, subtitle}
 *   agenda   {title, items:[{h, t}]}
 *   cards    {title, lead?, cards:[{h, t | [bullets]}]}          2–6 cards
 *   points   {title, items:[...], callout:{big, small}}
 *   flow     {title, steps:[{h, t}], note?}                     3–5 steps
 *   table    {title, headers:[...], rows:[[...]], colW?:[...], note?}
 *   code     {title, code, points:[...], caption?}
 *   keyidea  {title, big, small?, chips?:[...]}
 *   lab      {title, steps:[...], outcome, notebook}
 *   recap    {title, items:[...]}
 */
const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
const JSZip = require("jszip");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "docs", "assets", "slides");
const LOGO = path.join(ROOT, "docs", "assets", "images", "codegnan-logo.png");
const HERO = path.join(ROOT, "docs", "assets", "images", "hero-ai.jpg");
const SITE = "maddydevcg.github.io/vnrvjiet-agentic-ai-hackathon-2026";

const COL = {
  navy: "0B1F4B", blue: "1E4FD8", yellow: "FFC629", ink: "1B2333", muted: "5B6478",
  tint: "EEF3FB", white: "FFFFFF", ice: "C9D8F5", green: "16A34A", code: "0F172A", codeText: "E2E8F0",
};
const HEAD = "Arial";
const BODY = "Calibri";
const W = 13.333, H = 7.5, MX = 0.6, CW = W - 2 * MX;
const TOP = 1.55, BOTTOM = 6.65;

function bulletRuns(items, size = 16, color = COL.ink) {
  return items.map((t, i) => ({
    text: t,
    options: { bullet: true, breakLine: i < items.length - 1, fontSize: size, color, paraSpaceAfter: 8 },
  }));
}

function numberCircle(s, n, x, y, d = 0.5, fill = COL.yellow, color = COL.navy) {
  s.addShape("ellipse", { x, y, w: d, h: d, fill: { color: fill }, line: { color: fill }, objectName: `num-${n}` });
  s.addText(String(n), { x, y, w: d, h: d, isTextBox: true, margin: 0, align: "center", valign: "middle",
    fontFace: HEAD, fontSize: 15, bold: true, color });
}

function defineLayouts(pres, footer) {
  pres.defineSlideMaster({
    title: "CONTENT",
    background: { color: COL.white },
    objects: [
      { image: { path: LOGO, x: MX, y: 6.95, w: 0.32, h: 0.32 } },
      { text: { text: footer, options: { x: MX + 0.42, y: 6.95, w: 9, h: 0.32, fontFace: BODY, fontSize: 10, color: "8A93A6", valign: "middle", margin: 0 } } },
      { placeholder: { options: { name: "title", type: "title", x: MX, y: 0.42, w: CW, h: 0.9, fontFace: HEAD, fontSize: 32, bold: true, color: COL.navy, valign: "middle", margin: 0 }, text: "" } },
    ],
    slideNumber: { x: W - MX - 0.6, y: 6.95, w: 0.6, h: 0.32, fontFace: BODY, fontSize: 10, color: "8A93A6", align: "right" },
  });
  pres.defineSlideMaster({
    title: "DARK",
    background: { color: COL.navy },
    objects: [],
  });
}

/* ── Renderers ─────────────────────────────────────────────────────────── */
const R = {
  cover(s, deck) {
    s.addImage({ path: HERO, x: W - 4.3, y: 0, w: 4.3, h: H, sizing: { type: "cover", w: 4.3, h: H }, altText: "AI circuit-brain illustration" });
    s.addImage({ path: LOGO, x: MX, y: 0.6, w: 1.0, h: 1.0, altText: "Codegnan logo" });
    s.addText("A Codegnan program for VNR VJIET", { x: MX + 1.2, y: 0.75, w: 6, h: 0.7, isTextBox: true, margin: 0, fontFace: BODY, fontSize: 16, color: COL.ice, valign: "middle" });
    s.addShape("roundRect", { x: MX, y: 2.05, w: 3.6, h: 0.5, rectRadius: 0.25, fill: { color: COL.yellow }, line: { color: COL.yellow } });
    s.addText(`DAY ${deck.day} · ${deck.date.toUpperCase()}`, { x: MX, y: 2.05, w: 3.6, h: 0.5, isTextBox: true, margin: 0, align: "center", valign: "middle", fontFace: HEAD, fontSize: 14, bold: true, color: COL.navy });
    s.addText(deck.title, { x: MX, y: 2.8, w: 8.0, h: 2.1, isTextBox: true, margin: 0, fontFace: HEAD, fontSize: 40, bold: true, color: COL.white, valign: "top" });
    s.addText(deck.subtitle, { x: MX, y: 4.95, w: 8.0, h: 0.9, isTextBox: true, margin: 0, fontFace: BODY, fontSize: 20, italic: true, color: COL.ice, valign: "top" });
    s.addText("Advanced AI, Generative AI & Agentic AI Bootcamp", { x: MX, y: 6.55, w: 8, h: 0.4, isTextBox: true, margin: 0, fontFace: BODY, fontSize: 14, bold: true, color: COL.yellow });
  },

  section(s, d) {
    s.addText(d.kicker || "", { x: MX, y: 2.2, w: 10, h: 0.5, isTextBox: true, margin: 0, fontFace: HEAD, fontSize: 16, bold: true, color: COL.yellow, charSpacing: 3 });
    s.addText(d.title, { x: MX, y: 2.75, w: 11.5, h: 1.5, isTextBox: true, margin: 0, fontFace: HEAD, fontSize: 44, bold: true, color: COL.white, valign: "top" });
    if (d.subtitle) s.addText(d.subtitle, { x: MX, y: 4.35, w: 10.5, h: 1.0, isTextBox: true, margin: 0, fontFace: BODY, fontSize: 20, color: COL.ice, valign: "top" });
    s.addImage({ path: LOGO, x: MX, y: 6.6, w: 0.45, h: 0.45, altText: "Codegnan logo" });
  },

  agenda(s, d) {
    const n = d.items.length, half = Math.ceil(n / 2), colW = (CW - 0.5) / 2;
    const rowH = Math.min(1.15, (BOTTOM - TOP) / half);
    d.items.forEach((it, i) => {
      const col = i < half ? 0 : 1, row = i < half ? i : i - half;
      const x = MX + col * (colW + 0.5), y = TOP + row * rowH;
      numberCircle(s, i + 1, x, y + 0.05, 0.55);
      s.addText(it.h, { x: x + 0.75, y, w: colW - 0.75, h: 0.4, isTextBox: true, margin: 0, fontFace: HEAD, fontSize: 18, bold: true, color: COL.navy });
      if (it.t) s.addText(it.t, { x: x + 0.75, y: y + 0.4, w: colW - 0.75, h: rowH - 0.5, isTextBox: true, margin: 0, fontFace: BODY, fontSize: 14, color: COL.muted, valign: "top" });
    });
  },

  cards(s, d) {
    const n = d.cards.length;
    const cols = n <= 4 ? n : 3, rows = Math.ceil(n / cols), gap = 0.3;
    let top = TOP;
    if (d.lead) {
      s.addText(d.lead, { x: MX, y: TOP - 0.1, w: CW, h: 0.6, isTextBox: true, margin: 0, fontFace: BODY, fontSize: 17, color: COL.muted, valign: "top" });
      top = TOP + 0.65;
    }
    const cw = (CW - (cols - 1) * gap) / cols, ch = (BOTTOM - top - (rows - 1) * gap) / rows;
    d.cards.forEach((c, i) => {
      const x = MX + (i % cols) * (cw + gap), y = top + Math.floor(i / cols) * (ch + gap);
      s.addShape("roundRect", { x, y, w: cw, h: ch, rectRadius: 0.12, fill: { color: COL.tint }, line: { color: COL.tint }, objectName: `card-${i + 1}` });
      numberCircle(s, i + 1, x + 0.25, y + 0.25, 0.5);
      s.addText(c.h, { x: x + 0.9, y: y + 0.2, w: cw - 1.1, h: 0.6, isTextBox: true, margin: 0, fontFace: HEAD, fontSize: 17, bold: true, color: COL.navy, valign: "middle" });
      const body = Array.isArray(c.t) ? bulletRuns(c.t, 14) : [{ text: c.t, options: { fontSize: 14, color: COL.ink } }];
      s.addText(body, { x: x + 0.25, y: y + 0.95, w: cw - 0.5, h: ch - 1.15, isTextBox: true, margin: 0, fontFace: BODY, valign: "top", paraSpaceAfter: 6 });
    });
  },

  points(s, d) {
    s.addText(bulletRuns(d.items, 17), { x: MX, y: TOP, w: 7.5, h: BOTTOM - TOP, isTextBox: true, margin: 0, fontFace: BODY, valign: "top" });
    const x = MX + 7.9, w = CW - 7.9;
    s.addShape("roundRect", { x, y: TOP, w, h: BOTTOM - TOP, rectRadius: 0.15, fill: { color: COL.navy }, line: { color: COL.navy }, objectName: "callout" });
    s.addText(d.callout.big, { x: x + 0.35, y: TOP + 0.5, w: w - 0.7, h: 2.0, isTextBox: true, margin: 0, fontFace: HEAD, fontSize: 30, bold: true, color: COL.yellow, valign: "bottom" });
    s.addText(d.callout.small || "", { x: x + 0.35, y: TOP + 2.7, w: w - 0.7, h: 2.2, isTextBox: true, margin: 0, fontFace: BODY, fontSize: 16, color: COL.white, valign: "top" });
  },

  flow(s, d) {
    const n = d.steps.length, gap = 0.5;
    const bw = (CW - (n - 1) * gap) / n, y = TOP + 0.35, bh = d.note ? 3.3 : 4.3;
    d.steps.forEach((st, i) => {
      const x = MX + i * (bw + gap);
      s.addShape("roundRect", { x, y, w: bw, h: bh, rectRadius: 0.12, fill: { color: i % 2 ? COL.tint : COL.navy }, line: { color: i % 2 ? COL.tint : COL.navy }, objectName: `step-${i + 1}` });
      numberCircle(s, i + 1, x + bw / 2 - 0.27, y - 0.27, 0.55);
      const dark = i % 2 === 0;
      s.addText(st.h, { x: x + 0.2, y: y + 0.45, w: bw - 0.4, h: 0.85, isTextBox: true, margin: 0, align: "center", valign: "middle", fontFace: HEAD, fontSize: 16, bold: true, color: dark ? COL.white : COL.navy });
      s.addText(st.t, { x: x + 0.2, y: y + 1.35, w: bw - 0.4, h: bh - 1.5, isTextBox: true, margin: 0, align: "center", valign: "top", fontFace: BODY, fontSize: 14, color: dark ? COL.ice : COL.ink });
      if (i < n - 1) s.addShape("rightArrow", { x: x + bw + 0.1, y: y + bh / 2 - 0.15, w: gap - 0.2, h: 0.3, fill: { color: COL.yellow }, line: { color: COL.yellow } });
    });
    if (d.note) {
      s.addShape("roundRect", { x: MX, y: y + bh + 0.35, w: CW, h: 0.95, rectRadius: 0.1, fill: { color: "FFF6D6" }, line: { color: "FFF6D6" } });
      s.addText(d.note, { x: MX + 0.3, y: y + bh + 0.35, w: CW - 0.6, h: 0.95, isTextBox: true, margin: 0, valign: "middle", fontFace: BODY, fontSize: 16, italic: true, color: COL.ink });
    }
  },

  table(s, d) {
    const head = d.headers.map(h => ({ text: h, options: { bold: true, color: COL.white, fill: { color: COL.navy }, fontFace: HEAD, fontSize: 14 } }));
    const rows = d.rows.map((r, ri) => r.map((c, ci) => ({ text: c, options: {
      fontFace: BODY, fontSize: 14, color: COL.ink, bold: ci === 0, fill: { color: ri % 2 ? COL.white : COL.tint } } })));
    const colW = d.colW || d.headers.map(() => CW / d.headers.length);
    const tableH = BOTTOM - TOP - (d.note ? 0.9 : 0);
    s.addTable([head, ...rows], { x: MX, y: TOP, w: CW, colW, border: { type: "solid", pt: 0.75, color: "D6DEEE" },
      margin: [0.06, 0.12, 0.06, 0.12], valign: "middle", rowH: Math.min(0.62, tableH / (rows.length + 1)) });
    if (d.note) s.addText(d.note, { x: MX, y: BOTTOM - 0.6, w: CW, h: 0.6, isTextBox: true, margin: 0, fontFace: BODY, fontSize: 15, italic: true, color: COL.muted, valign: "bottom" });
  },

  code(s, d) {
    const cw = 7.4;
    s.addShape("roundRect", { x: MX, y: TOP, w: cw, h: BOTTOM - TOP, rectRadius: 0.1, fill: { color: COL.code }, line: { color: COL.code }, objectName: "code-panel" });
    s.addText(d.code, { x: MX + 0.3, y: TOP + 0.25, w: cw - 0.6, h: BOTTOM - TOP - 0.5, isTextBox: true, margin: 0, fontFace: "Courier New", fontSize: d.codeSize || 13, color: COL.codeText, valign: "top" });
    const x = MX + cw + 0.45, w = CW - cw - 0.45;
    s.addText("Key points", { x, y: TOP, w, h: 0.5, isTextBox: true, margin: 0, fontFace: HEAD, fontSize: 18, bold: true, color: COL.blue });
    s.addText(bulletRuns(d.points, 15), { x, y: TOP + 0.6, w, h: BOTTOM - TOP - 0.6, isTextBox: true, margin: 0, fontFace: BODY, valign: "top" });
  },

  keyidea(s, d) {
    const ph = d.chips ? 2.9 : 3.6;
    s.addShape("roundRect", { x: MX, y: TOP + 0.1, w: CW, h: ph, rectRadius: 0.15, fill: { color: COL.navy }, line: { color: COL.navy }, objectName: "key-panel" });
    s.addText(d.big, { x: MX + 0.6, y: TOP + 0.3, w: CW - 1.2, h: ph - 0.4, isTextBox: true, margin: 0, fontFace: HEAD, fontSize: 28, bold: true, color: COL.white, valign: "middle" });
    let y = TOP + ph + 0.35;
    if (d.small) { s.addText(d.small, { x: MX, y, w: CW, h: 0.8, isTextBox: true, margin: 0, fontFace: BODY, fontSize: 18, color: COL.ink, valign: "top" }); y += 0.95; }
    if (d.chips) {
      const n = d.chips.length, gap = 0.25, w = (CW - (n - 1) * gap) / n;
      d.chips.forEach((c, i) => {
        const x = MX + i * (w + gap);
        s.addShape("roundRect", { x, y, w, h: 0.75, rectRadius: 0.37, fill: { color: COL.yellow }, line: { color: COL.yellow } });
        s.addText(c, { x, y, w, h: 0.75, isTextBox: true, margin: 0, align: "center", valign: "middle", fontFace: HEAD, fontSize: 14, bold: true, color: COL.navy });
      });
    }
  },

  lab(s, d) {
    const lw = 7.6, n = d.steps.length, rowH = Math.min(0.85, (BOTTOM - TOP) / n);
    d.steps.forEach((st, i) => {
      const y = TOP + i * rowH;
      numberCircle(s, i + 1, MX, y + 0.05, 0.48);
      s.addText(st, { x: MX + 0.7, y, w: lw - 0.7, h: rowH - 0.05, isTextBox: true, margin: 0, fontFace: BODY, fontSize: 16, color: COL.ink, valign: "top" });
    });
    const x = MX + lw + 0.4, w = CW - lw - 0.4;
    s.addShape("roundRect", { x, y: TOP, w, h: BOTTOM - TOP, rectRadius: 0.15, fill: { color: COL.navy }, line: { color: COL.navy }, objectName: "lab-outcome" });
    s.addText("OUTCOME", { x: x + 0.35, y: TOP + 0.35, w: w - 0.7, h: 0.4, isTextBox: true, margin: 0, fontFace: HEAD, fontSize: 14, bold: true, color: COL.yellow, charSpacing: 2 });
    s.addText(d.outcome, { x: x + 0.35, y: TOP + 0.85, w: w - 0.7, h: 2.4, isTextBox: true, margin: 0, fontFace: HEAD, fontSize: 20, bold: true, color: COL.white, valign: "top" });
    s.addText("NOTEBOOK", { x: x + 0.35, y: TOP + 3.45, w: w - 0.7, h: 0.4, isTextBox: true, margin: 0, fontFace: HEAD, fontSize: 14, bold: true, color: COL.yellow, charSpacing: 2 });
    s.addText([{ text: d.notebook, options: { breakLine: true } }, { text: `Guide: ${SITE}`, options: { fontSize: 12, color: COL.ice } }],
      { x: x + 0.35, y: TOP + 3.9, w: w - 0.7, h: 1.1, isTextBox: true, margin: 0, fontFace: BODY, fontSize: 15, color: COL.white, valign: "top" });
  },

  recap(s, d) {
    const n = d.items.length, half = Math.ceil(n / 2), colW = (CW - 0.5) / 2, rowH = Math.min(1.25, (BOTTOM - TOP) / half);
    d.items.forEach((it, i) => {
      const col = i < half ? 0 : 1, row = i < half ? i : i - half;
      const x = MX + col * (colW + 0.5), y = TOP + row * rowH;
      s.addShape("roundRect", { x, y, w: colW, h: rowH - 0.2, rectRadius: 0.1, fill: { color: COL.tint }, line: { color: COL.tint } });
      s.addShape("ellipse", { x: x + 0.2, y: y + (rowH - 0.2) / 2 - 0.22, w: 0.44, h: 0.44, fill: { color: COL.green }, line: { color: COL.green } });
      s.addText("✓", { x: x + 0.2, y: y + (rowH - 0.2) / 2 - 0.22, w: 0.44, h: 0.44, isTextBox: true, margin: 0, align: "center", valign: "middle", fontFace: HEAD, fontSize: 16, bold: true, color: COL.white });
      s.addText(it, { x: x + 0.85, y, w: colW - 1.05, h: rowH - 0.2, isTextBox: true, margin: 0, fontFace: BODY, fontSize: 16, color: COL.ink, valign: "middle" });
    });
  },

  closing(s, deck) {
    s.addText("Questions?", { x: MX, y: 1.6, w: 11, h: 1.2, isTextBox: true, margin: 0, fontFace: HEAD, fontSize: 54, bold: true, color: COL.white });
    s.addText(deck.next, { x: MX, y: 3.0, w: 11.5, h: 0.9, isTextBox: true, margin: 0, fontFace: BODY, fontSize: 22, color: COL.yellow, valign: "top" });
    s.addText([
      { text: "Labs, notes & quizzes: ", options: { color: COL.ice } }, { text: SITE, options: { color: COL.white, bold: true, breakLine: true } },
      { text: "labs@codegnan.com · +91 81212 89993", options: { color: COL.ice } },
    ], { x: MX, y: 4.4, w: 11.5, h: 1.0, isTextBox: true, margin: 0, fontFace: BODY, fontSize: 16, valign: "top" });
    s.addImage({ path: LOGO, x: MX, y: 6.0, w: 0.8, h: 0.8, altText: "Codegnan logo" });
  },
};

const DARK_TYPES = new Set(["cover", "section", "closing"]);

async function buildDeck(file) {
  const deck = JSON.parse(fs.readFileSync(file, "utf8"));
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.author = "Codegnan";
  pres.company = "Codegnan";
  pres.title = `Day ${deck.day}: ${deck.title}`;
  pres.theme = { headFontFace: HEAD, bodyFontFace: BODY };
  defineLayouts(pres, `Day ${deck.day} · ${deck.short} · Codegnan × VNR VJIET`);

  const slides = [{ type: "cover", notes: deck.coverNotes }, ...deck.slides, { type: "closing", notes: deck.closingNotes }];
  let section = "Opening";
  pres.addSection({ title: section });
  for (const d of slides) {
    if (d.type === "section") { section = d.title; pres.addSection({ title: section }); }
    if (d.type === "closing") { section = "Wrap-up"; pres.addSection({ title: section }); }
    const s = pres.addSlide({ masterName: DARK_TYPES.has(d.type) ? "DARK" : "CONTENT", sectionTitle: section });
    if (!DARK_TYPES.has(d.type)) s.addText(d.title, { placeholder: "title" });
    if (!R[d.type]) throw new Error(`Unknown slide type "${d.type}" in ${file}`);
    R[d.type](s, d.type === "cover" || d.type === "closing" ? deck : d);
    if (d.notes) s.addNotes(d.notes);
  }
  fs.mkdirSync(OUT, { recursive: true });
  const outFile = path.join(OUT, deck.file);
  await pres.writeFile({ fileName: outFile });
  // drop bare folder entries from the ZIP (they break some cloud previewers)
  // (JSZip.remove() on a folder deletes its contents too, so copy the real files into a fresh zip,
  //  keeping [Content_Types].xml first as Office/Keynote expect)
  const src = await JSZip.loadAsync(fs.readFileSync(outFile));
  const names = Object.keys(src.files).filter(k => !src.files[k].dir)
    .sort((a, b) => (b === "[Content_Types].xml") - (a === "[Content_Types].xml"));
  const clean = new JSZip();
  for (const n of names) clean.file(n, await src.files[n].async("nodebuffer"), { createFolders: false });
  fs.writeFileSync(outFile, await clean.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
  const check = await JSZip.loadAsync(fs.readFileSync(outFile));
  const count = Object.keys(check.files).length;
  if (count !== names.length || !check.files["ppt/presentation.xml"]) throw new Error(`${deck.file}: repackaging lost files`);
  console.log(`${path.relative(ROOT, outFile)}: ${slides.length} slides`);
}

(async () => {
  const only = process.argv[2];
  const files = fs.readdirSync(path.join(__dirname, "content")).filter(f => f.endsWith(".json") && (!only || f.includes(only))).sort();
  for (const f of files) await buildDeck(path.join(__dirname, "content", f));
})().catch(e => { console.error(e); process.exit(1); });
