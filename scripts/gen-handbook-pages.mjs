// Generates the site's reference pages from the English translation of the handbook in handbook-en/ (translated from the
// compiler's docs/handbook/, imported verbatim in handbook/ by import-handbook.mjs).
// The text is taken as it is; what changes: examples become the HBExample component (the code from the handbook and the
// output from the manifest), links between handbook pages become site links, links to documents outside the handbook
// become text, and headings start at h2. The generated pages are overwritten on every run; never edit them by hand.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { root } from './lib/meem.mjs';
import { hbDir, hbSource, parseExamples, assertHandbook } from './lib/handbook.mjs';

const word = (s) => s;
const { commit } = hbSource();
const CORRECTIONS = {};
const short = commit.slice(0, 7);
assertHandbook();

// handbook file -> site page.
export const PAGES = {
  'README.md': { slug: 'docs/handbook', title: 'The reference handbook', description: 'The one authoritative source for the Meem language: what each release added, the map of the handbook, and how its examples are run.' },
  'language/01-lexicon.md': { slug: 'docs/language/lexicon', description: 'The words of Meem: keywords, constants, types and operators, generated from the compiler itself.' },
  'language/02-types.md': { slug: 'docs/language/types', description: 'Sized integers and floats, strings, optionals, lists, maps, arrays, tuples and byte strings in Meem.', keywords: ['type', 'types', 'i64', 'f64', 'optional', 'tuple', 'list', 'map'] },
  'language/03-expressions.md': { slug: 'docs/language/expressions', description: 'Operator precedence, integer and float division, comparisons, bit operations, indexing and expressions over several lines.' },
  'language/04-statements.md': { slug: 'docs/language/statements', description: 'Assignment, constants, if, while, for, match, closure and global in Meem.' },
  'language/05-functions.md': { slug: 'docs/language/functions', description: 'Functions, parameters passed by value, recursion, implicit generics and function pointers in Meem.', keywords: ['function', 'functions', 'parameter', 'function pointer'] },
  'language/06-structs.md': { slug: 'docs/language/structs', description: 'Structs by value: fields, default values, construction by position or by name.', keywords: ['struct', 'structs', 'field', 'fields'] },
  'language/07-modules.md': { slug: 'docs/language/modules', description: 'Importing standard modules and files, qualified names, as, and private definitions.', keywords: ['module', 'modules', 'import'] },
  'language/08-memory.md': { slug: 'docs/memory/reference', description: 'Allocators, free, closure, arenas, the detector and the compile-time memory checks (E0471, E0472, E0473) in Meem.', keywords: ['memory', 'allocator', 'allocators', 'closure', 'free', 'arena'] },
  'language/09-low-level.md': { slug: 'docs/language/low-level', description: 'The danger region: raw blocks, slices, pointers, convert and unchecked.', keywords: ['pointer', 'pointers', 'slice', 'danger'] },
  'language/10-ffi.md': { slug: 'docs/language/ffi', description: 'Calling C with extern: C types, strings, cstruct, opaque handles and callbacks.' },
  'language/11-security.md': { slug: 'docs/language/security', description: 'What a Meem program can do on your machine, the options that forbid it, and the playground limits.' },
  'language/12-enums.md': { slug: 'docs/language/enums', description: 'Enums, member values and widths, and tagged unions unpacked with match.', keywords: ['enum', 'enums', 'member', 'tagged union'] },
  'language/13-errors.md': { slug: 'docs/language/errors', description: 'Errors as values: !T, try, iferr, err_closure, error context, error sets and unhandled errors.', keywords: ['error', 'errors', 'error handling', 'try', 'iferr'] },
  'language/14-generics.md': { slug: 'docs/language/generics', description: 'Generic functions, structs and enums with type parameters, and traits and constraints with trait and impl.', keywords: ['generic', 'generics', 'trait', 'traits', 'impl', 'constraint'] },
  'stdlib/README.md': { slug: 'docs/stdlib', description: 'The standard library: the builtins and the modules math, os, fs, random, path and collections.' },
  'stdlib/builtins.md': { slug: 'docs/stdlib/builtins', notes: true, description: 'Every builtin function of Meem, with its form, its errors and an example.', keywords: ['print', 'builtin', 'builtins', 'function', 'functions'] },
  'stdlib/math.md': { slug: 'docs/stdlib/math', description: 'The math module: roots, powers, rounding, trigonometry, logarithms and number formatting.' },
  'stdlib/os.md': { slug: 'docs/stdlib/system', description: 'The os module: arguments, environment variables, exit, time, dates and sleep.' },
  'stdlib/fs.md': { slug: 'docs/stdlib/files', description: 'The fs module: reading and writing files, folders, readers and writers, and binary files.' },
  'stdlib/random.md': { slug: 'docs/stdlib/random', description: 'The random module: seeding, random integers and random floats.' },
  'stdlib/path.md': { slug: 'docs/stdlib/paths', description: 'The path module: joining paths, and a file\'s name, folder and extension.', keywords: ['path', 'paths', 'file', 'folder', 'extension'] },
  'stdlib/collections.md': { slug: 'docs/stdlib/collections', description: 'The collections module: a stack, a queue and a set, generic structs written in Meem.', keywords: ['collections', 'set', 'stack', 'queue'] },
  'errors/common.md': { slug: 'docs/errors/common', description: 'The most common Meem errors, each with an example that causes it and one that fixes it.', keywords: ['error', 'errors', 'fix'] },
  'tools/options.md': { slug: 'docs/tools/options', description: 'Every command-line option of the meem compiler, generated from the compiler.' },
  'tools/check-json.md': { slug: 'docs/tools/check-json', schema: true, description: 'The JSON output of meem --check --json and its schema, for editors and tools.' },
  'migration/0.17-to-0.18.md': { slug: 'docs/migration/to-0-18', description: 'What changed between Meem 0.17 and 0.18: the English syntax, the .me extension, // comments, and the ar2en.py migration tool.', keywords: ['migration', 'upgrade', '0.18', 'English', 'ar2en'] },
  'migration/0.16-to-0.17.md': { slug: 'docs/migration/to-0-17', description: 'What changed between Meem 0.16 and 0.17: trait and impl reserved, warnings that became errors, --warn-unproven, traits and the collections library.', keywords: ['migration', 'upgrade', '0.17'] },
  'migration/0.15-to-0.16.md': { slug: 'docs/migration/to-0-16', description: 'What changed between Meem 0.15 and 0.16: generic structs and enums, and explicit type arguments.', keywords: ['migration', 'upgrade', '0.16'] },
  'migration/0.14-to-0.15.md': { slug: 'docs/migration/to-0-15', description: 'What changed between Meem 0.14 and 0.15: tagged unions and generic functions; nothing breaks.', keywords: ['migration', 'upgrade', '0.15'] },
  'migration/0.13-to-0.14.md': { slug: 'docs/migration/to-0-14', description: 'What changed between Meem 0.13 and 0.14: E0472 a compile error, tuples, enum values, readers and writers.', keywords: ['migration', 'upgrade', '0.14'] },
  'migration/0.12-to-0.13.md': { slug: 'docs/migration/to-0-13', description: 'What changed between Meem 0.12 and 0.13: the compiler frees temporaries, new allocation warnings, and the memory report.', keywords: ['migration', 'upgrade', '0.13'] },
  'migration/0.11-to-0.12.md': { slug: 'docs/migration/to-0-12', description: 'What changed between Meem 0.11 and 0.12: sized numbers, explicit conversion and parse.', keywords: ['migration', 'upgrade', '0.12'] },
  'migration/0.10-to-0.11.md': { slug: 'docs/migration/to-0-11', description: 'What changed between Meem 0.10 and 0.11: optional types, error context and error sets.', keywords: ['migration', 'upgrade', '0.11'] },
  'migration/0.9-to-0.10.md': { slug: 'docs/migration/to-0-10', description: 'What changed between Meem 0.9 and 0.10: the memory detector on by default, --release and --debug.', keywords: ['migration', 'upgrade', '0.10'] },
  'migration/0.7-to-0.8.md': { slug: 'docs/migration/to-0-8', description: 'What changed between Meem 0.7 and 0.8: deprecated forms became errors, stable message IDs, new escapes.', keywords: ['migration', 'upgrade', '0.8'] },
  'migration/0.6-to-0.7.md': { slug: 'docs/migration', description: 'What changed between Meem 0.6 and 0.7: from reference counting to allocators and closure.' },
  'migration/errors.md': { slug: 'docs/migration/errors', description: 'Migrating to error handling (0.7.0): functions that became !T and the shortest fix for each.', keywords: ['migration', 'error handling', 'try', 'iferr'] },
  'glossary.md': { slug: 'docs/glossary', description: 'The terms the Meem handbook uses, and what each means in Meem.' },
  // errors/catalog.md is shown by a component (src/components/ErrorCatalog.astro) in docs/errors/catalog.mdx
  // learn/README.md is the material of the lessons in src/content/docs/learn/ (written by hand from the handbook)
};
const EXTRA = { 'errors/catalog.md': '/docs/errors/catalog/', 'learn/README.md': '/learn/', 'tools/check-json.schema.json': '/docs/tools/check-json/#the-schema' };

// The title of a handbook page (the first h1 in its file), used instead of the file name as link text.
function titleOf(file) {
  for (const f of [file, `${file}/README.md`]) {
    try {
      const m = /^#\s+(.*)$/m.exec(readFileSync(path.join(hbDir, f), 'utf8'));
      if (m) return m[1].replace(/`/g, '');
    } catch {}
  }
  return null;
}

const urlOf = (file) => (PAGES[file] ? `/${PAGES[file].slug}/` : EXTRA[file] ?? null);

function rewriteLink(label, target, from) {
  const [p, frag] = target.split('#');
  if (/^https?:/.test(p)) return `[${label}](${target})`;
  if (!p) return label; // مرساة داخل الصفحة: عناوين الموقع تختلف، فالنص وحده
  const resolved = path.normalize(path.join(path.dirname(from), p)).replace(/\/$/, '');
  let url = urlOf(resolved) ?? urlOf(`${resolved}/README.md`);
  const DIRS = { language: '/docs/language/lexicon/', stdlib: '/docs/stdlib/', errors: '/docs/errors/common/', tools: '/docs/tools/options/', learn: '/learn/', migration: '/docs/migration/' };
  if (!url && DIRS[resolved]) url = DIRS[resolved];
  if (url) return `[${/\.(md|json)$|^\.\.?\/|\/$/.test(label) ? titleOf(resolved) ?? label : label}](${url})`;
  // Outside the handbook: a document in the compiler repository, not a page on the site.
  // الاسم وحده إن كان نص الرابط مساراً (../../enums.md)، لا المسار النسبي.
  const shown = /^[./]*[^\s]*\.(md|json|py)$/.test(label) ? `\`${path.basename(p)}\`` : label;
  return `${shown} <small>(a document in the compiler repository)</small>`;
}

function escapeProse(line) {
  return line
    .split(/(`+[^`]*`+)/)
    .map((part, i) => (i % 2 ? part : part.replace(/([{}<])/g, '\\$1')))
    .join('');
}

function convert(file, meta) {
  let text = readFileSync(path.join(hbDir, file), 'utf8');
  for (const [from, to] of CORRECTIONS[file] ?? []) {
    if (!text.includes(from)) throw new Error(`تصحيح لم يجد نصه في ${file}: ${from}`);
    text = text.split(from).join(to);
  }
  const examples = parseExamples(text);
  const exAt = new Map(examples.map((e) => [e.start, e]));
  const lines = text.split('\n');
  let title = meta.title;
  const out = [];
  let minLevel = 6;
  for (const l of lines) {
    const h = /^(#{2,6})\s/.exec(l);
    if (h) minLevel = Math.min(minLevel, h[1].length);
  }
  const shift = minLevel > 2 ? minLevel - 2 : 0;
  let dropping = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (exAt.has(i)) {
      const e = exAt.get(i);
      out.push(`<HBExample id="${file}#${e.n}" />`);
      i = e.end;
      continue;
    }
    const fence = /^(\s*)```(\S*)\s*$/.exec(line);
    if (fence) {
      const body = [];
      for (i++; i < lines.length && !/^\s*```\s*$/.test(lines[i]); i++) body.push(lines[i]);
      if (dropping) continue;
      let lang = fence[2];
      // كتلة ميم بلا ناتج: للعرض. لا تُفحص بالمجمّع المحلي (0.6): تصف 0.7.
      // A code block with no output: shown, not checked. An unlabelled block is Meem code when it reads like code (a keyword
      // at the start of a line), and text otherwise (compiler messages, program output).
      if (lang === 'meem') lang = 'meem nocheck';
      else if (!lang || lang === 'output' || lang === 'error') {
        const first = body.find((l) => l.trim()) ?? '';
        const code = body.some((l) => /^\s*(func|struct|cstruct|enum|trait|import|errors:|for |while |if |match |print\(|return |const |danger|extern |[a-z_][a-z0-9_]* (=|[a-z]))/.test(l));
        lang = code && !/^\s*\[/.test(first) ? 'meem nocheck' : 'text';
      }
      out.push(`${fence[1]}\`\`\`${lang}`, ...body, `${fence[1]}\`\`\``);
      continue;
    }
    const h1 = /^#\s+(.*)$/.exec(line);
    if (h1 && !title) {
      title = word(h1[1]).replace(/`/g, '');
      continue;
    }
    if (h1) continue;
    const h = /^(#{2,6})\s+(.*)$/.exec(line);
    if (h) {
      dropping = (meta.drop ?? []).some((d) => h[2].includes(d));
      if (dropping) continue;
      out.push(`${'#'.repeat(h[1].length - shift)} ${escapeProse(word(h[2]))}`);
      continue;
    }
    if (dropping) continue;
    // الروابط خارج الشيفرة وحدها: «`داله اسم[ن](...)`» صيغة لا رابط. ورابط نصه فيه شيفرة («[مخطط `--check --json`](…)») رابط.
    const prose = escapeProse(word(line));
    const spans = [...prose.matchAll(/`+[^`]*`+/g)].map((m) => [m.index, m.index + m[0].length]);
    const inCode = (at) => spans.some(([a, b]) => at > a && at < b);
    out.push(
      prose
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (all, label, target, at) => (inCode(at) ? all : rewriteLink(label, target, file)))
        // عنوان مجرد تتبعه علامة ترقيم عربية («…/issues؛»): الربط الآلي يضمّ العلامة إلى الرابط فيكسره. رابط صريح، والعلامة خارجه.
        .replace(/(^|\s)(https?:\/\/[^\s<>\[\]()]+?)([؛،؟.]*)(?=\s|$)/g, (all, pre, url, punct, at) => (inCode(at) ? all : `${pre}[${url}](${url})${punct}`)),
    );
  }
  return { title, body: out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n' };
}

function description(body) {
  const para = body.split('\n\n').find((p) => p && !/^[|<#:`>-]/.test(p.trim()) && /[A-Za-z]/.test(p));
  return (para ?? '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/<[^>]+>/g, '').replace(/[*`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 155).replace(/\s\S*$/, '…');
}

for (const [file, meta] of Object.entries(PAGES)) {
  const { title, body } = convert(file, meta);
  const depth = meta.slug.split('/').length;
  const up = '../'.repeat(depth + 1);
  let schema = '';
  if (meta.schema) {
    const json = readFileSync(path.join(hbDir, 'tools/check-json.schema.json'), 'utf8').trimEnd();
    schema = `\n## The schema\n\nThe file \`tools/check-json.schema.json\` in the reference handbook, as it is (its one description string translated):\n\n\`\`\`json\n${json}\n\`\`\`\n`;
  }
  // ملاحظات الموقع في آخر قسم كل مدمجة (src/components/BuiltinNotes.astro): أخطاؤها بمعرّفاتها، والحجز والأداء.
  let text = body;
  if (meta.notes) {
    const out = [];
    let current = null;
    for (const line of body.split('\n')) {
      const h = /^## `([^`]+)`\s*$/.exec(line);
      if (/^## /.test(line) && current) out.push(`<BuiltinNotes name="${current}" />`, '');
      if (/^## /.test(line)) current = h ? h[1] : null;
      out.push(line);
    }
    if (current) out.push('', `<BuiltinNotes name="${current}" />`);
    text = out.join('\n') + '\n';
  }
  const page = `---
title: ${JSON.stringify(title)}
description: ${JSON.stringify(meta.description ?? (description(body) || title))}${meta.keywords ? `\nkeywords: ${JSON.stringify(meta.keywords)}` : ''}
---

import HBExample from '${up}components/HBExample.astro';
import VersionBanner from '${up}components/VersionBanner.astro';
import HBSource from '${up}components/HBSource.astro';${meta.notes ? `\nimport BuiltinNotes from '${up}components/BuiltinNotes.astro';` : ''}

<VersionBanner />

<HBSource file="${file}" />

${text}${schema}`;
  const dest = path.join(root, 'src/content/docs', `${meta.slug}.mdx`);
  mkdirSync(path.dirname(dest), { recursive: true });
  writeFileSync(dest, page);
}
console.log(`[gen-handbook] ${Object.keys(PAGES).length} pages from the reference handbook (${short}).`);
