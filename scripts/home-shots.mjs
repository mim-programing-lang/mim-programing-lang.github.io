// Screenshots of the home page on a computer and a phone, light and dark, from the built site. Runs in the Xvfb
// container (scripts/home-shots-container.sh), never on the desktop. Output: SHOTS_DIR (default screenshots/).
import { chromium } from 'playwright';
import { existsSync, mkdirSync } from 'node:fs';
import { serveDist } from './lib/serve.mjs';

const out = process.env.SHOTS_DIR || 'screenshots';
mkdirSync(out, { recursive: true });
const server = await serveDist();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_BIN || (existsSync(chromium.executablePath()) ? undefined : '/bin/chromium') });
const devices = {
  desktop: { viewport: { width: 1440, height: 900 } },
  phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
};
for (const [name, opts] of Object.entries(devices)) {
  for (const theme of ['light', 'dark']) {
    const ctx = await browser.newContext({ ...opts, colorScheme: theme, locale: 'en-US' });
    await ctx.addInitScript((t) => { try { localStorage.setItem('starlight-theme', t); } catch {} }, theme);
    const page = await ctx.newPage();
    await page.goto(server.url + (process.env.SHOT_PATH || '/'), { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const file = `${out}/home-${name}-${theme}.png`;
    await page.screenshot({ path: file, fullPage: true });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    console.log(`${file} (horizontal overflow ${over}px, theme ${await page.evaluate(() => document.documentElement.dataset.theme)})`);
    await ctx.close();
  }
}
await browser.close();
await server.close?.();
