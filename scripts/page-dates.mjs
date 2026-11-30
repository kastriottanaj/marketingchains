#!/usr/bin/env node
/**
 * Keeps src/config/page-dates.json: the day each page in /sitemap-pages.xml last
 * changed its words, which the sitemap gives search engines as <lastmod>.
 *
 *   npm run page-dates              build, then update the file
 *   npm run page-dates -- --check   build, then only report; exits 1 if a date is out of date
 *
 * It starts the built server (dist/) on a spare local port, reads the page list
 * from /sitemap-pages.xml, and takes a fingerprint of the words inside each
 * page's <main>: the visible text plus image alt text. The header, the footer,
 * markup, styles and scripts don't count, so a restyle or a menu change keeps
 * the dates. A page whose fingerprint changed, or that is new, gets today's
 * date (local time). Pages that left the sitemap are dropped.
 *
 * The legal pages (their own "Last updated" date in src/config/company.ts),
 * blog posts and case studies (their frontmatter) are dated elsewhere.
 */
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DATES_FILE = join(ROOT, 'src/config/page-dates.json');

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

/** The words a reader sees in a page's <main>, in order, with whitespace collapsed. */
export function pageWords(html) {
  const start = html.indexOf('<main');
  const end = html.lastIndexOf('</main>');
  if (start === -1 || end === -1) throw new Error('page has no <main>');
  return html
    .slice(start, end)
    .replace(/<(script|style|template|noscript)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<img\b[^>]*?\balt="([^"]*)"[^>]*>/gi, ' $1 ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, name) => {
      if (name[0] === '#') {
        const code = name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : Number(name.slice(1));
        return String.fromCodePoint(code);
      }
      return ENTITIES[name.toLowerCase()] ?? entity;
    })
    .replace(/\s+/g, ' ')
    .trim();
}

export const fingerprint = (words) => createHash('sha256').update(words).digest('hex').slice(0, 16);

/** Today in the local time zone, as yyyy-mm-dd. */
const today = () => new Date().toLocaleDateString('en-CA');

const freePort = () =>
  new Promise((resolve, reject) => {
    const server = createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });

/** Starts dist/server/entry.mjs and resolves with its origin once /api/health answers. */
export async function startBuiltServer(cwd = ROOT) {
  const port = await freePort();
  // A throwaway data folder, so a page-dates run never touches the local leads database.
  const dataDir = mkdtempSync(join(tmpdir(), 'page-dates-'));
  const child = spawn(process.execPath, ['dist/server/entry.mjs'], {
    cwd,
    env: { ...process.env, HOST: '127.0.0.1', PORT: String(port), DATA_DIR: dataDir, GA_MEASUREMENT_ID: '' },
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  const stop = () => {
    child.kill();
    rmSync(dataDir, { recursive: true, force: true });
  };
  const origin = `http://127.0.0.1:${port}`;
  for (let tries = 0; tries < 100; tries++) {
    if (child.exitCode !== null) break;
    try {
      if ((await fetch(`${origin}/api/health`)).ok) return { origin, stop };
    } catch {
      // not listening yet
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  stop();
  throw new Error('the built server did not start (run `npm run build` first)');
}

async function fetchText(url) {
  const response = await fetch(url, { redirect: 'manual' });
  if (response.status !== 200) throw new Error(`${url} answered ${response.status}`);
  return response.text();
}

/** The fingerprint of each page in /sitemap-pages.xml, by path. */
export async function fingerprints(origin) {
  const sitemap = await fetchText(`${origin}/sitemap-pages.xml`);
  // The <loc>s carry SITE_URL's origin when the build had one; only the path matters here.
  const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
  const result = {};
  for (const path of paths) result[path] = fingerprint(pageWords(await fetchText(`${origin}${path}`)));
  return result;
}

async function main() {
  const check = process.argv.includes('--check');
  const known = JSON.parse(readFileSync(DATES_FILE, 'utf8'));
  const { origin, stop } = await startBuiltServer();
  let current;
  try {
    current = await fingerprints(origin);
  } finally {
    stop();
  }

  const next = {};
  const changes = [];
  for (const path of Object.keys(current).sort()) {
    const before = known[path];
    if (before?.words === current[path]) {
      next[path] = before;
    } else {
      next[path] = { updated: today(), words: current[path] };
      changes.push(`${path}: ${before ? `words changed, was ${before.updated}` : 'new page'}`);
    }
  }
  for (const path of Object.keys(known)) if (!(path in current)) changes.push(`${path}: no longer in the sitemap`);

  if (changes.length === 0) {
    console.log(`page-dates: all ${Object.keys(current).length} dates are current.`);
    return;
  }
  console.log(changes.map((line) => `  ${line}`).join('\n'));
  if (check) {
    console.error('page-dates: out of date. Run `npm run page-dates` and commit src/config/page-dates.json.');
    process.exitCode = 1;
    return;
  }
  writeFileSync(DATES_FILE, `${JSON.stringify(next, null, 2)}\n`);
  console.log(`page-dates: updated src/config/page-dates.json (${changes.length} change${changes.length === 1 ? '' : 's'}).`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(`page-dates: ${error.message}`);
    process.exitCode = 1;
  });
}
