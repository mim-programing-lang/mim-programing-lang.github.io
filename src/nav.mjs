import { links } from '../site.config.mjs';

// أقسام الموقع وأشرطتها الجانبية. المصدر الواحد للشريط العلوي وللشريط الجانبي.
// كل قسم مجموعة عليا في sidebar؛ src/routeData.ts يُبقي في كل صفحة مجموعة قسمها وحدها.

export const sections = [
  {
    id: 'learn',
    label: 'Learn Meem',
    href: '/learn/',
    items: [
      { label: 'The path and your progress', slug: 'learn' },
      {
        label: 'Level 1: Beginner',
        items: ['learn/print', 'learn/variables', 'learn/input', 'learn/conditions', 'learn/loops', 'learn/lists', 'learn/dictionaries', 'learn/functions', 'learn/structs', 'learn/memory-basics'],
      },
      { label: 'Level 2: Intermediate', items: ['learn/strings', 'learn/modules', 'learn/files', 'learn/memory', 'learn/enums', 'learn/errors', 'learn/tuples', 'learn/generics', 'learn/collections'] },
      { label: 'Level 3: Systems', items: ['learn/allocators', 'learn/unsafe', 'learn/build'] },
      {
        label: 'Small projects',
        items: ['learn/projects', 'learn/projects/words', 'learn/projects/sales', 'learn/projects/algorithms', 'learn/projects/tictactoe', 'learn/projects/linecount'],
      },
      'learn/next',
    ],
  },
  {
    id: 'docs',
    label: 'Reference',
    href: '/docs/',
    items: [
      { label: 'Overview', slug: 'docs' },
      {
        label: 'Understand Meem',
        items: ['docs/understand/capabilities', 'docs/understand/memory', 'docs/understand/errors', 'docs/understand/unsafe', 'docs/understand/compare'],
      },
      { label: 'Coming from another language', items: ['docs/from/c', 'docs/from/python', 'docs/from/zig'] },
      { label: 'Quick references', items: ['docs/reference', 'docs/cheatsheet', 'docs/glossary', 'docs/stdlib/allocation'] },
      'docs/handbook',
      {
        label: 'The language',
        items: [
          'docs/language/lexicon',
          'docs/language/types',
          'docs/language/expressions',
          'docs/language/statements',
          'docs/language/functions',
          'docs/language/structs',
          'docs/language/modules',
          'docs/language/low-level',
          'docs/language/ffi',
          'docs/language/security',
          'docs/language/enums',
          'docs/language/errors',
          'docs/language/generics',
        ],
      },
      { label: 'Manual memory', items: ['docs/memory', 'docs/memory/reference'] },
      {
        label: 'Standard library',
        items: ['docs/stdlib', 'docs/stdlib/builtins', 'docs/stdlib/math', 'docs/stdlib/system', 'docs/stdlib/files', 'docs/stdlib/paths', 'docs/stdlib/random', 'docs/stdlib/collections'],
      },
      { label: 'Errors', items: ['docs/errors/common', 'docs/errors/catalog'] },
      { label: 'Tools', items: ['docs/tools/options', 'docs/tools/check-json', 'docs/build'] },
      { label: 'Migration', items: ['docs/changelog', 'docs/migration/to-0-18', 'docs/migration/to-0-17', 'docs/migration/to-0-16', 'docs/migration/to-0-15', 'docs/migration/to-0-14', 'docs/migration/to-0-13', 'docs/migration/to-0-12', 'docs/migration/to-0-11', 'docs/migration/to-0-10', 'docs/migration/to-0-8', 'docs/migration', 'docs/migration/errors'] },
    ],
  },
];

// The top bar: five links at most. Everything else is in the sidebars or the footer.
export const topNav = [
  { label: 'Learn', href: '/learn/' },
  { label: 'Docs', href: '/docs/' },
  { label: 'Download', href: '/download/' },
  { label: 'Support', href: '/support/' },
  { label: 'Feedback', href: links.issues, external: true },
];

// The footer links.
export const footerNav = [
  { label: 'About', href: '/about/' },
  { label: 'Examples', href: '/try/' },
  { label: 'Beta testing', href: '/beta/' },
  { label: 'License', href: '/license/' },
];

/** The label as shown (the site is English only; kept so the components keep one shape). */
export const navLabel = (label, _lang) => label;

export const sidebar = sections.map(({ label, items }) => ({ label, items }));
