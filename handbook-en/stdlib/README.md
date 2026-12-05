# The standard library

- **Builtins** (no import): [builtins.md](builtins.md), generated from `builtin_funcs.BUILTINS`, with a working example for each builtin.
- **Modules** (`import name`), each page generated from the doc comments in the module's file:

| Module | Page | Status |
|---|---|---|
| `math` | [math.md](math.md) | experimental |
| `os` | [os.md](os.md) | experimental |
| `fs` | [fs.md](fs.md) | experimental; its functions that can fail return `!T` |
| `random` | [random.md](random.md) | experimental |
| `path` | [path.md](path.md) | experimental (since 0.8.0): joining paths, and a file's name, folder and extension; strings only |
| `collections` | [collections.md](collections.md) | experimental (since 0.17.0): a stack, a queue and a set, generic structs written in Meem |

The longer explanation and its examples are in `stdlib.md` in the compiler repository. What is missing for 1.0 is in `v1-readiness.md`
section 2. No JSON, networking or running commands before 1.0.

**Functions that allocate** take the allocator as an optional last argument. **What can fail** (converting a string to a number, files) returns `!T`
and is handled with `try` or `iferr` ([../language/13-errors.md](../language/13-errors.md)).

**An open file: readers and writers** (since 0.14.0, in `fs`). `open_read`, `open_write` and `open_append` return a handle by reference (`Reader` or `Writer`), closed with `fs.close`; `read_line` returns the line without its ending, or `nil` at the end of the file; `write`/`write_line` join their values like `concat` (no lists and no structs); and bytes go through `read_bytes`/`write_bytes` in a `slice[byte]`. Using a handle after it is closed, through any name, is runtime error `E0494`. And in `os`: `last_error()` for C functions called through `extern`.

```meem
import fs
func write_then_read(path str) !i64:
    k = try fs.open_write(path)
    try fs.write_line(k, "line ", 1)
    try fs.write_line(k, "line ", 2)
    try fs.close(k)
    q = try fs.open_read(path)
    closure fs.close(q)
    count_ = 0
    while true:
        line = try fs.read_line(q)
        if line == nil:
            stop
        closure free(line)
        count_ += 1
    try fs.remove_file(path)
    return count_
print(write_then_read("handbook_example.txt") iferr -1)
```

```output
2
```

**Stack, queue and set, and freeing them** (since 0.17.0, in `collections`). The three are generic structs that hold a list or a map,
created with `stack_of`, `queue_of` and `set_of`, and **their memory is given back with `free_stack`, `free_queue` and `free_set`**:
each frees its field (the list or the table). The struct is passed by value and the field is a reference, so freeing reaches the original; and the
container is not used after it (the detector sees use after free). What was allocated with `new` also needs its slot freed:
`free_stack(deref(s))` then `free(s)`. A list from an allocator other than the default is freed by hand: `free(s.items, m)`.

```meem
import collections
k = collections.stack_of([1, 2, 3])
print(collections.top(k) iferr -1, " ", collections.stack_len(k))
collections.free_stack(k)

c = collections.set_of(["alif", "ba", "alif"])
print(collections.set_len(c), " ", collections.set_has(c, "ba"))
collections.free_set(c)
```

```output
3 3
2 true
```
