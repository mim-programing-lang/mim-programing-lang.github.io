# What a Meem program can do on your machine

**The rule.** A Meem program runs **with the full permissions of whoever runs it, with no isolation**, like any program. Do not run a program whose source you do not trust.
(The full record is in `v1-readiness.md` section 5 in the compiler repository.)

| Capability | Through | What forbids it today |
|---|---|---|
| Reading, writing and deleting files, and creating and listing folders | `fs` | `--no-system` (since 0.7.0) |
| Reading environment variables and arguments | `os` | `--no-system` (since 0.7.0) |
| Any C function in any library (networking, running commands...) | `extern` | `--no-ffi` (for the user's program) |
| Corrupting memory, and undefined behaviour | `danger`, `unchecked` | `--no-unsafe` |
| Using the processor and memory without limit | a loop | the operating system's limits only |
| Writing control codes to the terminal | `print` | nothing |

`--no-ffi` and `--no-unsafe` refuse with a compile error before anything runs:

```meem
danger:
    m = alloc_raw(i64, 1)
```

```output
```


The example above runs without the two options and prints nothing. With `--no-unsafe` the compiler refuses it with code 2:

```
[semantic error E0415] line 1:1 - a 'danger' region is refused by the --no-unsafe option
```

And an `extern` declaration with `--no-ffi`:

```
[semantic error E0183] line 1:1 - an 'extern' declaration is refused by the --no-ffi option
```

And `import fs` or `import os` with `--no-system`, in the main file or in a file it imports:

```
[semantic error E0170] myprogram.me:1:1 - the module 'fs' is refused by the --no-system option
```

**Known limits.** The three options apply to the user's program, not to the standard library. Nothing in the compiler limits the processor or memory:
the playground limits them with its container.

## In the playground

The playground runs the program on a server with the real compiler, in a new container for each run. The limits are final,
and the whole interface contract is in `playground-api.md` in the compiler repository:

| Limit | Value |
|---|---|
| Compiler options | `--no-unsafe --no-ffi --no-system --debug-mem`, always |
| Modules | `math` and `random` only (`--no-system` refuses `fs` and `os` with a compile error); a program of one file |
| Time | 5 seconds of processor, and 8 seconds of wall time from the container's start (starting it and compiling take about half a second) |
| Output | 64 kB each for stdout and stderr; at that point it is cut and the program stopped |
| Memory | 512 MB, with no swap |
| Processes | 64 |
| Network | none |
| Source size | 64 kB (more is refused) |
| Request body | 96 kB (more is 413) |
| Rate per address | 5 runs in a row, then 20 a minute (429) |
| Concurrency and queue | for the whole service (by default 2 and 8; on the server 4 and 16); more is 503 |

No input (stdin closed), no arguments and no environment variables. **Status:** the service is done and tested and not published yet.
