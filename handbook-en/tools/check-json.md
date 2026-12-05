# The check output `meem --check --json`

`meem --check --json file.me` prints one line of JSON and does not run the program; the exit code is 0 with no errors and 2 with errors. Its schema (JSON Schema)
is in [check-json.schema.json](check-json.schema.json), **and the compiler's tests check it against the compiler's real output** for programs
with errors, warnings, imports and a danger region. The meaning of the fields and their rules (the value of `file`, `related`, and advisory warnings)
are in `tools-contract.md` in the compiler repository, which is the contract: its number, `contract`, does not change meaning without being raised.

| Top-level field | Meaning |
|---|---|
| `version` | 3 (since 0.8.0) |
| `ok` | no errors |
| `file`, `path` | the main file for display, and its full path |
| `summary` | the number of errors and warnings |
| `diagnostics` | each diagnostic: `id` (the message's stable ID, since 0.8.0), `severity`, `phase`, `message`, `line`, `column`, `length`, `hint`, `notes`, `related`, `source_line` and `advisory`, and `unsafe` when present |
| `imports` | what the main file imports directly |
| `files` | every file of the program, in load order |

All the command-line options are in [options.md](options.md).
