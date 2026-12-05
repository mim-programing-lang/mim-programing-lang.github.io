// Search (Pagefind) on the built site, in a real browser with the real index: for each query, one of the expected pages
// must be among the first five results. Usage: npm run search-test (in the Xvfb container, like the other browser tests).
import { existsSync } from 'node:fs';
import { chromium } from 'playwright';
import { serveDist } from './lib/serve.mjs';

const expect = [
  [['danger', 'unsafe'], ['/docs/understand/unsafe/', '/learn/unsafe/']],
  [['cheat sheet', 'cheatsheet'], ['/docs/cheatsheet/']],
  [['tic-tac-toe', 'minimax'], ['/learn/projects/tictactoe/']],
  [['dijkstra', 'Dijkstra'], ['/learn/projects/algorithms/']],
  [['python', 'Python'], ['/docs/from/python/']],
  [['zig', 'Zig'], ['/docs/from/zig/']],
  [['compare', 'comparison'], ['/docs/understand/compare/']],
  [['allocator', 'allocators'], ['/learn/allocators/', '/docs/understand/memory/', '/docs/memory/', '/docs/stdlib/allocation/']],
  [['enum', 'enums'], ['/learn/enums/', '/docs/language/enums/']],
  [['csv', 'sales'], ['/learn/projects/sales/']],
  [['generics', 'trait'], ['/learn/generics/', '/docs/language/generics/']],
  [['migration 0.18', 'ar2en'], ['/docs/migration/to-0-18/', '/news/0-18-1/']],
  [['print', 'printing'], ['/learn/print/', '/docs/stdlib/builtins/']],
];

const server = await serveDist();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_BIN || (existsSync(chromium.executablePath()) ? undefined : '/bin/chromium') });
let fails = 0;
try {
  const page = await browser.newPage({ locale: 'en-US' });
  await page.goto(server.url + '/');
  const top = (q) =>
    page.evaluate(async (query) => {
      const pf = await import('/pagefind/pagefind.js');
      await pf.init();
      const r = await pf.search(query);
      const out = [];
      for (const x of r.results.slice(0, 5)) out.push((await x.data()).url);
      return out;
    }, q);
  for (const [queries, want] of expect) {
    for (const q of queries) {
      const got = await top(q);
      const ok = got.some((u) => want.includes(u));
      if (!ok) fails++;
      console.log(`${ok ? '✓' : '✗'} «${q}» — ${got.join(' ')}`);
    }
  }
} finally {
  await browser.close();
  await server.close?.();
}
console.log(fails ? `[search] ${fails} failures` : '[search] all passed');
process.exit(fails ? 1 : 0);
