# Memory: allocators and `closure`

**The rule (since 0.7.0).** No reference counting and no garbage collector. Every string built and every list and map is allocated from an **allocator**: the default one unless
another is named. Whatever is not freed returns to the system when the program exits. The details are in `memory.md`
and `allocators.md` in the compiler repository.

**The promise (since 0.13.0).** Meem frees what you build in the middle of an expression by itself, and warns you about a program that loses a local allocation that was neither freed nor
passed out of its function (and rejects it since 0.14.0), and about what it cannot prove is freed; the rest is up to you, and the detector points you to it. Its six limits are in
`memory-safety.md` section 0 in the compiler repository: what leaves the function (returned, stored, or passed to something that may keep it, or to
`extern`) is not judged by the language; there is no analysis of pointers, of `danger` or of C; containers do not own their elements; «the middle of an expression» is what has no name
and is consumed by something that does not keep it; what stays visible until exit, or is left behind by a runtime error, is not a leak; and the detector sees only what runs.

| Message | When |
|---|---|
| `E0472` (a **compile error** since 0.14.0) | An allocation assigned to a local in a function, which does not leave it and is not named in any `free`: it is lost on every call |
| `E0471` (behind `--warn-unproven`, and an error with `--strict-memory`, since 0.17.0) | No proof it is freed: it is freed on some paths only, or before an early exit, or reassigned in a loop without freeing the previous one |
| `E0473` (behind `--warn-unproven`, and an error with `--strict-memory`, since 0.17.0) | `free` on a list from `split` gives back its head, and its parts stay |

The fix is usually one line after the allocation: `closure free(x)`.

| Tool | What it does |
|---|---|
| `free(x[, m])` | Gives back a string, a list, a map, a slot or a slice now, and makes `x` nil. It does not follow what is inside a container |
| `closure statement` | Defers the statement to the exit from the block (including `return`, `stop` and `skip`), in reverse order |
| `arena(parent)` | An allocator that collects what is allocated from it; `reset(arena)` gives it all back |
| `tracker(parent)` | An allocator that reports what was not freed from it at `reset` or at the end |
| `fixed_buffer(slice)` | An allocator over fixed memory; filling it up is a runtime error |
| `list_of([...], m)` and `copy(x, m)` | Build the container in an allocator; `copy(n[, m])` gives an independent string with its own buffer (since 0.13.0) |
| `q = remove(map, key)` | Deletes and returns the value (since 0.13.0): yours to free |
| The last `allocator` argument of builtins and functions | Optional: what they build is allocated from it |
| The detector | On by default in a direct run (0.10.0; `--release` turns it off, and `build --debug` builds it in): a double free and use after free are runtime errors; `--debug-mem` adds the report at the end with the allocation line and the call line, and `--debug-mem=fail` fails the run with code 4 if anything is left (0.13.0) |
| `no_default` (a header) and `--no-default-allocator` | Every allocation names its allocator explicitly |

```meem
total = 0
for round in range(0, 3):
    a = arena(default)
    closure reset(a)
    words = split(concat("a b c ", round, a), " ", a)
    total += len(words)
n = "hello " + str(1)
closure free(n)
print(total, " ", n)
```

```output
12 hello 1
```


**Known limits.** A named string in a long loop stays until exit if it is not freed (`E0471` mentions it); a temporary with no name is given back since
0.13.0. Use after free through another name, and after `reset` on its arena, is caught by the detector
(on by default in a direct run since 0.10.0); in a file built without the detector it is undefined behaviour. What the language guarantees and what it does not is in
`memory-safety.md` in the compiler repository.

**Possible errors.**

```meem
m = new(1)
free(m)
free(m)
```

```error
exit code: 3
--- stdout ---
--- stderr ---
[runtime error E0349] line 3:1 - freeing a pointer whose value is nil (was it freed before?)
  free(m)
```

