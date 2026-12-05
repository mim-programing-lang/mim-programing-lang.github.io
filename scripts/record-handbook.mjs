// Runs every example of the English handbook (handbook-en/) with the compiler in MEEM_BIN, the way the compiler's own
// tests/test_docs.py runs the handbook: the code in a file «example.me» in an empty temporary folder, no input, no flags.
// It rewrites the ```output / ```error block under each example with what the compiler printed, and writes
// handbook-en/examples/manifest.json. A successful example must also succeed with --strict.
//
//   MEEM_BIN=/path/to/meem node scripts/record-handbook.mjs           record
//   MEEM_BIN=/path/to/meem node scripts/record-handbook.mjs --check   only compare, change nothing (fails on a difference)
import { readFileSync, writeFileSync, mkdtempSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { meem, meemJson, root } from './lib/meem.mjs';
import { hbDir, hbFiles, parseExamples, formatError } from './lib/handbook.mjs';

const check = process.argv.includes('--check');
const version = meemJson(['--version']);
const prefix = 'docs/handbook/';
const examples = [];
const problems = [];

function run(code, flags = []) {
  const tmp = mkdtempSync(path.join(tmpdir(), 'meem-hb-'));
  try {
    const file = path.join(tmp, 'example.me');
    writeFileSync(file, code.endsWith('\n') ? code : code + '\n');
    const env = { ...process.env };
    delete env.MEEM_PATH;
    const r = meem([file, ...flags], { cwd: tmp, input: '', env });
    return { stdout: r.stdout, stderr: r.stderr, exit: r.status };
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

for (const file of hbFiles()) {
  const full = path.join(hbDir, file);
  const text = readFileSync(full, 'utf8');
  const lines = text.split('\n');
  const title = (/^#\s+(.*)$/m.exec(text)?.[1] ?? file).replace(/`/g, '');
  const found = parseExamples(text);
  // from the last example to the first, so the line numbers of the earlier ones stay valid
  for (const e of [...found].reverse()) {
    const r = run(e.code);
    const m = { path: `${prefix}${file}#${e.n}`, title, topic: file.split('/')[0], tags: [], flags: [], ...r, version: version.version };
    if (r.exit === 0 && r.stderr === '') {
      const s = run(e.code, ['--strict']);
      if (s.exit !== 0 || s.stdout !== r.stdout) problems.push(`${file}#${e.n}: fails with --strict (exit ${s.exit})`);
    }
    const kind = r.exit === 0 && r.stderr === '' ? 'output' : 'error';
    const body = kind === 'output' ? r.stdout.replace(/\n$/, '') : formatError(m).replace(/\n$/, '');
    // the block under the example: from its ``` line to the closing ```
    let j = e.start;
    while (!/^```(output|error)\s*$/.test(lines[j])) j++;
    const shown = lines.slice(j + 1, e.end).join('\n');
    if (lines[j] !== '```' + kind || shown !== body) {
      if (check) problems.push(`${file}#${e.n}: the ${lines[j].slice(3)} block does not match what the compiler prints`);
      lines.splice(j, e.end - j + 1, '```' + kind, ...(body === '' ? [] : body.split('\n')), '```');
    }
    examples.unshift(m);
  }
  if (!check) writeFileSync(full, lines.join('\n'));
}
if (!check) {
  mkdirSync(path.join(hbDir, 'examples'), { recursive: true });
  examples.sort((a, b) => a.path.localeCompare(b.path, 'en'));
  writeFileSync(
    path.join(hbDir, 'examples/manifest.json'),
    JSON.stringify({ generated_by: 'scripts/record-handbook.mjs', release: version.version, development: version.version, compiler: version.build, examples }, null, 1) + '\n',
  );
}
console.log(`[record-handbook] ${examples.length} examples with ${version.build}${check ? ' (check only)' : ''}.`);
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
