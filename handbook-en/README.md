# The Meem reference handbook

**The one authoritative source for the language.** It describes **0.18.1** (tag `v0.18.1`): **the English syntax**
(`release-0.18.0.md` in the compiler repository). Every keyword, type name, builtin, standard module and message is English,
the file extension is `.me`, and identifiers are ASCII; text inside quotes stays UTF-8 (a program can still print any
language). **Every 0.17 program breaks**, and the migration tool is `scripts/ar2en.py` ([migration/0.17-to-0.18.md](migration/0.17-to-0.18.md)).
Before it, 0.17.3: `==` on a tagged union without `impl Equatable` is a compile error, and a qualified generic type can be
written as a type (`collections.Stack[i64]`). Before that: **traits and constraints**, the `collections` library and the
warning policy in 0.17.0; **generic structs and enums** in 0.16.0; and **the tagged union and generic functions** in 0.15.0.
The migration guides are in [migration/0.16-to-0.17.md](migration/0.16-to-0.17.md) and [migration/0.17-to-0.18.md](migration/0.17-to-0.18.md).
The `version` field in the manifest says for each example which compiler recorded it. What was added in a release is marked
«since 0.8.0», «since 0.10.0» and so on in the pages; what is not implemented yet is marked «planned» and kept apart from
what is done.

**Hashes.** The author of every commit was rewritten on 2026-11-14, so their hashes changed: the table of old and new hashes
is `history-hashes.md` in the compiler repository, and the hashes in documents older than that date translate through it.

**The rules:** every code example (a `meem` block followed by an `output` or `error` block) is run and its output compared.
What is generated from the code (marked «generated») is produced by the compiler's `scripts/gen_handbook.py`, and the tests
fail if it goes stale. There are no performance numbers here; measurements, with their tables and method, are in the
compiler repository's `performance.md`.

**This translation.** The compiler's handbook is written in Arabic prose around English code. This English translation is
the one the website shows. Its examples run with the real compiler when the site is built (`scripts/record-handbook.mjs`),
and the output under each example is what that compiler printed.

## The map

| Section | What is in it |
|---|---|
| [language/](language/) | The language: [lexicon](language/01-lexicon.md) (generated), [types](language/02-types.md), [expressions](language/03-expressions.md), [statements](language/04-statements.md), [functions](language/05-functions.md), [structs](language/06-structs.md), [modules](language/07-modules.md), [memory, allocators and closure](language/08-memory.md), [the low-level layer](language/09-low-level.md), [FFI](language/10-ffi.md), [what a program can do](language/11-security.md), [enums](language/12-enums.md), [error handling](language/13-errors.md), [generics and traits](language/14-generics.md). Each part has the rule, examples, known limits and the errors you may meet |
| [stdlib/](stdlib/README.md) | The [builtins](stdlib/builtins.md) and the standard modules (generated): signature, meaning, errors and an example |
| [errors/](errors/) | A [catalog of every message](errors/catalog.md) (generated) and the [common errors, with their causes and fixes](errors/common.md) |
| [tools/](tools/) | [Command-line options](tools/options.md) (generated) and the [`--check --json` schema](tools/check-json.md) |
| [learn/](learn/README.md) | A suggested course for beginners |
| [migration/](migration/0.6-to-0.7.md) | From 0.6 to 0.7, [to error handling](migration/errors.md), [from 0.7 to 0.8](migration/0.7-to-0.8.md), [from 0.9 to 0.10](migration/0.9-to-0.10.md), [from 0.10 to 0.11](migration/0.10-to-0.11.md), [from 0.11 to 0.12](migration/0.11-to-0.12.md), [from 0.12 to 0.13](migration/0.12-to-0.13.md), [from 0.13 to 0.14](migration/0.13-to-0.14.md), [from 0.14 to 0.15](migration/0.14-to-0.15.md), [from 0.15 to 0.16](migration/0.15-to-0.16.md), [from 0.16 to 0.17](migration/0.16-to-0.17.md), and [from 0.17 to 0.18 (to English)](migration/0.17-to-0.18.md) |
| [glossary.md](glossary.md) | The terms used in the handbook |
| [examples/manifest.json](examples/manifest.json) | Every example: its path, title, topic, output, exit code and version |

## What is released and what is in development

| | Status |
|---|---|
| 0.7.0 | **Released and published** (tag `v0.7.0`): `cstruct`, `c_str`, function pointers, main functions, new `fs` functions and `os.now`, **error handling** (`!n`, breaking), **enums**, and `--no-system`. Meem editor 0.1.0 ran with it |
| 0.8.0 | **Released and published** (tag `v0.8.0`): the escapes `\r`, `\xHH` and `\uHHHH`, the deprecated forms removed, stable message IDs (`E0001`), the unassigned result of `+` freed, a `--debug-mem` report by line, `sort_by`, `format_int`, `format_date`, `sleep` and the `path` module; `for` over an enum, enum map keys and enums in modules, calling an expression (`q[0](x)`), and the standard library in `no_default` mode ([migration/0.7-to-0.8.md](migration/0.7-to-0.8.md)) |
| 0.9.0 | **Released and published** (tag `v0.9.0`): the beta before 1.0, with no new language feature and nothing breaking; a string too large for memory became runtime error `E0427` «out of memory» instead of a crash, and a call chain deeper than the limit became `E0385` instead of an internal error. Bug reports: https://github.com/mim-programing-lang/meem-feedback |
| 0.9.1 | **Released and published** (tag `v0.9.1`): an exceptional patch release before 1.0, with the Meem License 1.0 (the files `LICENSE`, the Arabic one, which is authoritative, and `LICENSE.en`) at the root of the package, and documentation fixes; no feature and no change to the language or the tools |
| 0.10.0 | **Released and published** (tag `v0.10.0`): a list or map used after `free` is a runtime error, not a crash; views make no hidden copies; the memory detector is on by default in a direct run and sees use after free (`--release` turns it off, `build --debug` builds it in); the small code model in `build`; message fixes ([migration/0.9-to-0.10.md](migration/0.9-to-0.10.md)) |
| 0.11.0 | **Released, not published** (tag `v0.11.0`). Breaking: the optional type `n?`, and a string is never `nil`; the library with its final signatures (`find`, `read_line`, `env`); `print(e)` with the context; complete `match` on errors; reserved words; `.me` only. Added: error context (`with`, `from`, `message`, `cause`), «originated in» and the trace, error sets `!{a, b} n`, `closure ... iferr`, and expressions over several lines ([migration/0.10-to-0.11.md](migration/0.10-to-0.11.md)) |
| 0.12.0 | **Released, not published** (tag `v0.12.0`). Breaking: sized numbers (`i8`..`i64`, `u8`..`u64`, `f32`/`f64`; the old unsized integer and float types were removed, and mixing types with no type to hold both is a compile error), `message` and paths are `str?`, and `--wrap-overflow` was removed. Added: `parse`, exponents in literals, `--fast` and explicit wrapping, the uniform call `x.f()`, and concurrency protection (`pthread_create` builds) ([migration/0.11-to-0.12.md](migration/0.11-to-0.12.md)) |
| 0.13.0 | **Released, not published** (tag `v0.13.0`). Visible allocation: the compiler frees temporaries by itself, the warnings `E0471`, `E0472` (the confirmed leak) and `E0473`, `--debug-mem=fail`, the report with the calling line, `copy` for strings, `remove` returns the value, a fix for `for` over something freed, internal linkage and TBAA for floats. It breaks no correct program ([migration/0.12-to-0.13.md](migration/0.12-to-0.13.md)) |
| 0.14.0 | **Released, not published** (tag `v0.14.0`): tuples, multiple return values and destructuring, optional structs and tuples, enum member values and widths, hexadecimal and binary literals, opaque structs, `E0472` as a compile error, readers, writers and binary files, byte strings, `os.last_error()`, and function pointers that return `!n` ([migration/0.13-to-0.14.md](migration/0.13-to-0.14.md)) |
| 0.15.0 | **Released, not published** (tag `v0.15.0`). Added without breaking: **the tagged union** (an `enum` with fields in its members, built with `Enum.member(value)` and unpacked with `case Enum.member(binding):`), and **generic functions** `func name[T](...)`, copied for each combination of types they are called with, by inference; errors `E0496`–`E0505` ([migration/0.14-to-0.15.md](migration/0.14-to-0.15.md)) |
| 0.16.0 | **Released, not published** (tag `v0.16.0`). Added: **generic structs** `struct Pair[A, B]:` and **generic enums** `enum Result[T]:` (each combination of types is its own type with its own layout), explicit type arguments at construction (`Pair[str, f64](...)`), stable instance names derived from the types, an instantiation depth limit of 10 (`E0508`), and no generics in `cstruct` or `extern`. Breaking: `E0476` (a variable named after a function) as an advisory warning ([migration/0.15-to-0.16.md](migration/0.15-to-0.16.md)) |
| 0.17.0 | **Released, not published** (tag `v0.17.0`). **Two new reserved words, `trait` and `impl`**: traits and constraints (`[T impl Trait]`), `==` and `<` derived field by field, the standard traits, operators for the programmer's types, map keys of the programmer's types, the **`collections`** library written in Meem (stack, queue and set), and the options `--warn-unproven` and `--strict-memory`. Also breaking: **the warning policy** (thirteen warnings became compile errors, and eleven left the default mode) ([migration/0.16-to-0.17.md](migration/0.16-to-0.17.md)) |
| 0.17.1 | **Released, not published** (tag `v0.17.1`): a patch for the editor, with no change to the language: `type_args` for each builtin in `--list-keywords --json`, `number-exponent` in `features`, the positions of `E0509`, `E0510`, `E0511` and `E0515`, and no cascading error after an error on a line that opens a block |
| 0.17.2 | **Released, not published** (tag `v0.17.2`): a correction of this handbook, with **free functions in `collections`** (`free_stack`, `free_queue` and `free_set`, [stdlib/README.md](stdlib/README.md)), and no change to the compiler or the language |
| 0.17.3 | **Released and published** (tag `v0.17.3`): fixes before the unified release: `==` and `!=` on a tagged union without `impl Equatable` are compile error `E0536` (they used to return `false` silently), between two optional values `E0537`, **a qualified generic type can be written as a type** (`collections.Stack[i64]`), no cascading error after a type parameter cannot be inferred, and messages that name no removed type and reveal no internal representation |
| 0.18.0 | **The English syntax**: every keyword, type name, builtin, module and message is English, the extension `.me`, identifiers ASCII, and text inside quotes UTF-8 as before. **Every 0.17 program breaks**, and the migration tool is `scripts/ar2en.py` ([migration/0.17-to-0.18.md](migration/0.17-to-0.18.md)) |
| 0.18.1 | **The extension `.me`** instead of `.meem`, and **the comment `//`** for one line and **`/* */`** for several, nested (`#` was removed, except `#!` on the first line of the file, and an unclosed `/*` is error `E0539`) |
| After 0.18.0 | **Planned**: what remains before 1.0 is in the compiler repository's `v1-readiness.md`; «reallocation» and file information **have no release yet**; Windows after 1.0 |
| Planned | Putting the playground on a server: the service is done and tested and not published; its limits are in [language/11-security.md](language/11-security.md) |

## Examples and generated pages

- The manifest `examples/manifest.json` is enough to show every example with its output without running it.
- The generated pages change with the code, so they change with every release.

## The license

Meem (the compiler, its tools and its standard library, the Meem editor, the language, its specifications, documentation and
examples, this handbook among them) is under the Meem License 1.0: the file `LICENSE` in Arabic, which is the authoritative
text, and its English translation for guidance, `LICENSE.en`, at the root of the compiler repository and of the package. The
programs you write in Meem, and the files built from them, are yours (article 1b). The licenses of the third-party parts in the
package are in the compiler repository's `third-party.md`.
Bug reports: https://github.com/mim-programing-lang/meem-feedback/issues; contact and permission requests: meemlang@outlook.sa.
