import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { SITE_URL, site } from './site.config.mjs';
import { sidebar } from './src/nav.mjs';

const logo = './brand/language-logo.svg';
const hasLogo = existsSync(new URL(logo, import.meta.url));

// Old addresses keep working (GitHub Pages serves static files, so each redirect is a small page with a refresh):
// - the English pages lived under /en/ until the site became English-only: /en/<page>/ -> /<page>/;
// - pages removed with the Arabic site point to their closest page.
const docsDir = path.resolve('src/content/docs');
const pageSlugs = (dir, base = '') =>
  readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    if (statSync(p).isDirectory()) return pageSlugs(p, `${base}${f}/`);
    if (!/\.mdx?$/.test(f)) return [];
    const name = f.replace(/\.mdx?$/, '');
    return [name === 'index' ? base : `${base}${name}/`];
  });
const removed = {
  '/docs/performance/': '/docs/understand/compare/',
  '/docs/whats-new/': '/docs/changelog/',
  '/docs/memory/refcount/': '/docs/memory/',
  '/license/en/': '/license/',
  // The earlier Meem License's Arabic text; Meem is Apache-2.0 now.
  '/license/arabic/': '/license/',
  // Release news pages, removed in the redesign: the changelog holds every release.
  '/news/0-18-1/': '/docs/changelog/',
  '/news/0-17-3/': '/docs/changelog/',
};
const redirects = {
  ...Object.fromEntries(pageSlugs(docsDir).filter((s) => s !== '404/').map((s) => [`/en/${s}`, `/${s}`])),
  ...removed,
  ...Object.fromEntries(Object.entries(removed).map(([from, to]) => [`/en${from}`, to])),
};

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'always',
  redirects,
  devToolbar: { enabled: false },
  integrations: [
    starlight({
      title: 'Meem',
      description: site.tagline,
      // English only, at the root (since Meem 0.18.1 the language itself is English).
      defaultLocale: 'root',
      locales: { root: { label: 'English', lang: 'en', dir: 'ltr' } },
      ...(hasLogo ? { logo: { src: logo, alt: 'Meem logo' } } : {}),
      favicon: '/favicon.svg',
      customCss: ['./src/styles/fonts.css', './src/styles/tokens.css', './src/styles/site.css'],
      head: [
        // The fonts on the first screen (Latin text, code; Arabic only inside strings): loaded early so the font does not swap after drawing.
        ...['inter', 'jetbrains-mono'].map((f) => ({
          tag: 'link',
          attrs: { rel: 'preload', href: `/fonts/${f}.woff2`, as: 'font', type: 'font/woff2', crossorigin: '' },
        })),
        // Warms up search before the first query (public/search-warm.js).
        { tag: 'script', attrs: { type: 'module', src: '/search-warm.js' } },
      ],
      components: {
        PageTitle: './src/components/PageTitle.astro',
        SocialIcons: './src/components/SocialIcons.astro',
        Sidebar: './src/components/Sidebar.astro',
        Footer: './src/components/Footer.astro',
      },
      routeMiddleware: './src/routeData.ts',
      credits: false,
      lastUpdated: false,
      sidebar,
    }),
  ],
});
