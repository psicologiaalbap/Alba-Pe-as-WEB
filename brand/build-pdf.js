// Genera brand/Brandbook-Alba-Penas.pdf (A4 horitzontal, una secció per pàgina)
// Requisit: Playwright amb Chromium (npx playwright install chromium si cal).
//   python3 brand/build-brandbook.py && node brand/build-pdf.js
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const here = __dirname;
const printCss = `
@page { size: A4 landscape; margin: 0 }
html, body { -webkit-print-color-adjust: exact; print-color-adjust: exact }
.band { break-before: page; height: 793px; overflow: hidden; padding-block: 36px !important; display: flex; align-items: center; box-sizing: border-box }
.band:first-of-type { break-before: auto }
.band > .in { width: 100% }
.g4:has(> .sw) { grid-template-columns: repeat(8, 1fr) !important; gap: 12px }
.sw .chip { height: 70px }
.g2:has(.ficha) { grid-template-columns: 1fr 1.2fr 1.2fr 1fr !important }`;
const fit = `<script>document.fonts.ready.then(() => { document.querySelectorAll('.band > .in').forEach(el => { const avail = 793 - 72, h = el.scrollHeight; if (h > avail) el.style.zoom = (avail / h).toFixed(3); }); document.body.dataset.ready = 1; });</script>`;

(async () => {
  const html = fs.readFileSync(path.join(here, 'brandbook.html'), 'utf8').replace('<style>', '<!doctype html><meta charset="utf-8"><style>' + printCss) + fit;
  const tmp = path.join(here, '.print.html');
  fs.writeFileSync(tmp, html);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1123, height: 794 } });
  await page.emulateMedia({ media: 'print' });
  await page.goto('file://' + tmp, { waitUntil: 'networkidle' });
  await page.waitForSelector('body[data-ready]');
  await page.waitForTimeout(300);
  await page.pdf({ path: path.join(here, 'Brandbook-Alba-Penas.pdf'), format: 'A4', landscape: true, printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
  await browser.close();
  fs.unlinkSync(tmp);
  console.log('✔ brand/Brandbook-Alba-Penas.pdf');
})();
