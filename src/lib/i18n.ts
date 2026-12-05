// The site is English only since Meem 0.18.1 (the language itself became English). These helpers stay so the components
// keep one shape: every page is English, and internal links have no language prefix.
import type { AstroGlobal } from 'astro';

export type Lang = 'en';

export const contentLang = (_Astro: AstroGlobal): Lang => 'en';
export const uiLang = (_Astro: AstroGlobal): Lang => 'en';

/** An internal link: kept as it is (there is no /en/ prefix any more). */
export const localHref = (_lang: Lang, href: string) => href;

/** The page path without its slashes: «/learn/print/» -> «learn/print». */
export const pageSlug = (Astro: AstroGlobal) => Astro.url.pathname.replace(/^\/|\/$/g, '');
