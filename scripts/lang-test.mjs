// The English-only site, tested on the built site: the old /en/... and removed addresses redirect to their pages, a missing
// address under /en/ ends at the same address without /en, every page is lang="en" dir="ltr" with left-to-right code, no
// language button or automatic redirect is left, phones have no horizontal scroll, search finds English pages, the download
// page links the compiler and the editor, and the security policy holds. Runs in an Xvfb container (npm run test:lang), never
// on the desktop.
import { chromium } from 'playwright';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serveDist } from './lib/serve.mjs';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const server = await serveDist();
const base = server.url;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_BIN || (existsSync(chromium.executablePath()) ? undefined : '/bin/chromium') });
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36';
let fails = 0;
const check = (name, ok, extra = '') => { console.log(`${ok ? '✓' : '✗'} ${name}${extra ? ' — ' + extra : ''}`); if (!ok) fails++; };
const ctxFor = (opts) => browser.newContext({ userAgent: UA, ...opts });
const pathOf = (u) => new URL(u).pathname;

// Content pages and redirect pages, told apart by the redirect page's own markup.
const pages = [], redirects = [];
const walk = (d, rel) => {
  for (const f of readdirSync(d)) {
    const p = d + '/' + f;
    if (statSync(p).isDirectory()) { if (f !== 'pagefind' && f !== '_astro') walk(p, rel + f + '/'); }
    else if (f === 'index.html') {
      const to = /<title>Redirecting to: ([^<]+)<\/title>/.exec(readFileSync(p, 'utf8'));
      (to ? redirects : pages).push(to ? ['/' + rel, to[1]] : '/' + rel);
    }
  }
};
walk(dist, '');

// 1) Every redirect, followed in the browser, lands on its page.
{
  const ctx = await ctxFor({ locale: 'en-US' });
  const page = await ctx.newPage();
  const bad = [];
  for (const [from, to] of redirects) {
    await page.goto(base + from, { waitUntil: 'load' });
    await page.waitForURL((u) => pathOf(u.toString()) === to, { timeout: 3000 }).catch(() => {});
    if (pathOf(page.url()) !== to) bad.push(`${from} → ${pathOf(page.url())} (expected ${to})`);
  }
  check(`Redirects: ${redirects.length} old addresses land on their pages`, bad.length === 0 && redirects.length > 0, bad.slice(0, 5).join(' | '));
  const must = [['/en/', '/'], ['/en/learn/print/', '/learn/print/'], ['/en/docs/stdlib/collections/', '/docs/stdlib/collections/'], ['/en/support/', '/support/'],
    ['/docs/performance/', '/docs/understand/compare/'], ['/en/docs/whats-new/', '/docs/changelog/'], ['/docs/memory/refcount/', '/docs/memory/'], ['/license/en/', '/license/'], ['/license/arabic/', '/license/']];
  for (const [from, to] of must) {
    await page.goto(base + from, { waitUntil: 'load' });
    await page.waitForURL((u) => pathOf(u.toString()) === to, { timeout: 3000 }).catch(() => {});
    check(`Redirect: ${from} → ${to}`, pathOf(page.url()) === to, pathOf(page.url()));
  }
  await ctx.close();
}

// 2) Missing addresses: the server (like GitHub Pages) serves 404.html; under /en/ it moves on to the same path without /en.
for (const [name, from, want] of [
  ['a missing address under /en/ moves to the same path without /en', '/en/no-such-page/', '/no-such-page/'],
  ['a missing address stays and shows «Page not found»', '/no-such-page/', '/no-such-page/'],
]) {
  const ctx = await ctxFor({ locale: 'en-US' });
  const page = await ctx.newPage();
  await page.goto(base + from, { waitUntil: 'load' });
  await page.waitForTimeout(400);
  const h1 = (await page.locator('h1').first().textContent())?.trim();
  check(`Not found: ${name}`, pathOf(page.url()) === want && h1 === 'Page not found', `${pathOf(page.url())} «${h1}»`);
  await ctx.close();
}

// 3) An Arabic browser is not redirected anywhere, and nothing of the old language machinery is left.
{
  const ctx = await ctxFor({ locale: 'ar' });
  const page = await ctx.newPage();
  await page.goto(base + '/learn/print/', { waitUntil: 'load' });
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => ({ button: document.querySelectorAll('.lang-switch, starlight-lang-select').length, script: [...document.scripts].some((s) => /lang-redirect/.test(s.src)) }));
  check('An Arabic browser stays on the page; no language button, no redirect script', pathOf(page.url()) === '/learn/print/' && !r.button && !r.script, JSON.stringify(r));
  await ctx.close();
}

// 4) Direction, code direction and phones on every content page, and 6) the security policy.
const ctx = await ctxFor({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, locale: 'en-US' });
const page = await ctx.newPage();
const csp = []; page.on('console', (m) => { if (/Content Security Policy|Refused/.test(m.text())) csp.push(`${page.url()}: ${m.text()}`); });
const pageErrs = []; page.on('pageerror', (e) => pageErrs.push(`${page.url()}: ${e.message}`));
const dirBad = [], overflow = [], codeBad = [];
for (const p of pages) {
  await page.goto(base + p, { waitUntil: 'load' });
  const r = await page.evaluate(() => {
    const h = document.documentElement, m = document.querySelector('main');
    const code = [...document.querySelectorAll("pre[data-language='meem']")].filter((e) => getComputedStyle(e).direction !== 'ltr').length;
    return { lang: h.lang, dir: h.dir, cs: m ? getComputedStyle(m).direction : '', code, over: h.scrollWidth - h.clientWidth };
  });
  if (r.lang !== 'en' || r.dir !== 'ltr' || r.cs !== 'ltr') dirBad.push(`${p} ${JSON.stringify(r)}`);
  if (r.code) codeBad.push(`${p} (${r.code})`);
  if (r.over > 1) overflow.push(`${p} (+${r.over}px)`);
}
check(`Direction: ${pages.length} pages are lang="en" dir="ltr"`, dirBad.length === 0, dirBad.slice(0, 5).join(' | '));
check('Meem code blocks are left to right', codeBad.length === 0, codeBad.slice(0, 5).join(' | '));
check(`Phones: ${pages.length} pages at 360 px wide with no horizontal scroll`, overflow.length === 0, overflow.join(', '));
check('Security policy: no violation', csp.length === 0, csp.slice(0, 3).join(' | '));
check('No JavaScript errors', pageErrs.length === 0, pageErrs.slice(0, 3).join(' | '));
await ctx.close();

// 4b) The redesign: at most five header links, the home title, no Arabic on the home page, and the Arabic licence
// reachable only by its address (no link in the header, the sidebar menu or the footer).
{
  const c = await ctxFor({ locale: 'en-US' });
  const pg = await c.newPage();
  await pg.goto(base + '/', { waitUntil: 'load' });
  const r = await pg.evaluate(() => ({
    nav: [...document.querySelectorAll('.top-nav a')].map((a) => a.textContent.trim()),
    title: document.title,
    arabic: /[\u0600-\u06FF]/.test(document.body.innerText),
    openSource: document.body.innerText.includes('Open source (Apache-2.0)') && ['meem-compiler', 'meem-editor'].every((r) => document.querySelector(`.site-footer a[href="https://github.com/mim-programing-lang/${r}"]`)),
    arabicLicence: document.querySelectorAll('header a[href^="/license/arabic"], .site-footer a[href^="/license/arabic"], .section-nav a[href^="/license/arabic"]').length,
  }));
  check('Header: at most five links', r.nav.length > 0 && r.nav.length <= 5, r.nav.join(', '));
  check('Home page and footer: «Open source (Apache-2.0)» and both source links', r.openSource, JSON.stringify(r.openSource));
  check('Home title', r.title === 'Meem: a simple, statically typed systems language', r.title);
  check('Home page: no Arabic text, no link to the Arabic licence', !r.arabic && !r.arabicLicence, JSON.stringify(r));
  await c.close();
}

// 5) The download page: the compiler 0.18.1 and both editor 0.6.0 files are linked, and nothing is left disabled.
{
  const c = await ctxFor({ locale: 'en-US' });
  const pg = await c.newPage();
  await pg.goto(base + '/download/', { waitUntil: 'load' });
  const r = await pg.evaluate(() => ({
    compiler: [...document.querySelectorAll('a[href]')].filter((a) => /meem-0\.18\.1-linux-x86_64\.tar\.xz$/.test(a.getAttribute('href'))).length,
    editorLinks: [...document.querySelectorAll('a[href]')].filter((a) => /meem-editor_0\.6\.0/.test(a.getAttribute('href'))).length,
    editorShown: document.querySelectorAll('.dl-disabled[aria-disabled="true"]').length,
  }));
  check('Download: compiler 0.18.1 and editor 0.6.0 (deb, AppImage) linked, none disabled', r.compiler >= 1 && r.editorLinks >= 2 && r.editorShown === 0, JSON.stringify(r));
  await c.close();
}

// 7) Search finds English pages.
for (const [q, want] of [['allocator', '/learn/allocators/'], ['tic-tac-toe', '/learn/projects/tictactoe/'], ['collections', '/docs/stdlib/collections/']]) {
  const c = await ctxFor({ locale: 'en-US' });
  const pg = await c.newPage();
  await pg.goto(base + '/', { waitUntil: 'load' });
  const top = await pg.evaluate(async (query) => {
    const pf = await import('/pagefind/pagefind.js'); await pf.init();
    const r = await pf.search(query); const out = [];
    for (const x of r.results.slice(0, 5)) out.push((await x.data()).url);
    return out;
  }, q);
  check(`Search: «${q}» finds ${want} in the first five`, top.includes(want), top.join(' '));
  await c.close();
}
await browser.close();
await server.close?.();
console.log(fails ? `[lang] ${fails} failures` : '[lang] all passed');
process.exit(fails ? 1 : 0);
