#!/usr/bin/env node
/**
 * Makes the two pictures that search engines and social sites take from the
 * site, and writes them to public/:
 *
 *   public/og-image.png  1200 x 630  shown when a page is shared (og:image, Base.astro)
 *   public/logo.png       512 x 512  the company logo in the structured data
 *                                    (src/lib/structured-data.ts)
 *
 *   node scripts/share-images.mjs
 *
 * Run it again after changing the wording below or the logomark. It needs
 * Google Chrome (set CHROME_PATH if it isn't in the usual macOS place) and
 * sharp, which Astro installs. The words restate the home page's hero, so
 * keep them in step with it. Commit the two PNGs.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const font = (file) => pathToFileURL(join(ROOT, 'node_modules/@fontsource-variable', file)).href;

// The logomark from src/components/Brand.astro.
const mark = (size) => `
  <svg width="${size}" height="${size}" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
    <rect width="32" height="32" rx="8" fill="#3a8dff"/>
    <g transform="translate(16 16) rotate(-45)" fill="none" stroke="#08111f" stroke-width="2.4">
      <rect x="-12" y="-4" width="13" height="8" rx="4"/>
      <rect x="-1" y="-4" width="13" height="8" rx="4"/>
    </g>
  </svg>`;

const engines = ['Google', 'Bing', 'ChatGPT', 'Perplexity', 'Claude', 'Gemini', 'Google AI Mode'];

const page = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<style>
  @font-face { font-family: 'Archivo'; font-weight: 100 900; src: url('${font('archivo/files/archivo-latin-wght-normal.woff2')}') format('woff2-variations'); }
  @font-face { font-family: 'Inter'; font-weight: 100 900; src: url('${font('inter/files/inter-latin-wght-normal.woff2')}') format('woff2-variations'); }
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 1200px; height: 630px; overflow: hidden; }
  body {
    display: flex;
    flex-direction: column;
    padding: 64px 72px 56px;
    background:
      radial-gradient(720px 420px at 100% 0%, rgb(58 141 255 / 0.28), transparent 70%),
      radial-gradient(560px 360px at 0% 100%, rgb(58 141 255 / 0.12), transparent 70%),
      #08111f;
    color: #fff;
    font-family: 'Inter', system-ui, sans-serif;
  }
  .top { display: flex; align-items: center; justify-content: space-between; }
  .brand { display: flex; align-items: center; gap: 18px; font-size: 30px; font-weight: 650; letter-spacing: -0.01em; }
  .pill {
    align-self: flex-start;
    margin-top: 56px;
    padding: 8px 18px;
    border: 1px solid rgb(255 255 255 / 0.18);
    border-radius: 999px;
    background: rgb(255 255 255 / 0.05);
    color: #c9d3e1;
    font-size: 22px;
    font-weight: 600;
  }
  h1 {
    margin-top: 26px;
    max-width: 980px;
    font-family: 'Archivo', system-ui, sans-serif;
    font-size: 76px;
    font-weight: 800;
    line-height: 1.02;
    letter-spacing: -0.03em;
  }
  h1 span { color: #6db0ff; }
  .engines { display: flex; gap: 10px; margin-top: auto; }
  .engines span {
    padding: 6px 14px;
    border: 1px solid rgb(255 255 255 / 0.14);
    border-radius: 8px;
    color: #a0aec2;
    font-size: 19px;
    font-weight: 500;
  }
  .domain { color: #9ccaff; font-size: 24px; font-weight: 600; white-space: nowrap; }
</style>
<body>
  <div class="top">
    <div class="brand">${mark(56)}<span>Marketing Chains LLC</span></div>
    <p class="domain">marketingchains.com</p>
  </div>
  <p class="pill">SEO · Websites · AI search visibility</p>
  <h1>Building the Future of <span>Search &amp; AI Analytics</span></h1>
  <div class="engines">${engines.map((engine) => `<span>${engine}</span>`).join('')}</div>
</body>
</html>`;

const work = mkdtempSync(join(tmpdir(), 'share-images-'));
try {
  const html = join(work, 'og.html');
  const shot = join(work, 'og.png');
  writeFileSync(html, page);
  execFileSync(CHROME, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--window-size=1200,630',
    '--virtual-time-budget=4000',
    `--screenshot=${shot}`,
    pathToFileURL(html).href,
  ], { stdio: 'ignore' });

  const og = sharp(shot);
  const { width, height } = await og.metadata();
  if (width !== 1200 || height !== 630) throw new Error(`Chrome made a ${width} x ${height} screenshot, expected 1200 x 630`);
  await og.png({ compressionLevel: 9, palette: true, quality: 90, effort: 10 }).toFile(join(ROOT, 'public/og-image.png'));

  await sharp(Buffer.from(mark(512))).png({ compressionLevel: 9 }).toFile(join(ROOT, 'public/logo.png'));
  console.log('Wrote public/og-image.png (1200 x 630) and public/logo.png (512 x 512).');
} finally {
  rmSync(work, { recursive: true, force: true });
}
