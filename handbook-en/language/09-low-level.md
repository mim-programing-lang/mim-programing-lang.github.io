# The low-level layer: `danger`, slices and pointers

**The rule (since 0.7.0).** Raw memory operations go inside `danger:` (a block) or a `danger func`, and `--no-unsafe` forbids them. The details and the design
decisions are in `low-level.md` in the compiler repository.

| Form | Where | What it does |
|---|---|---|
| `alloc(type, count[, m])` | Anywhere | A zeroed block as a **slice** `slice[type]`, with bounds checks; `free(s[, m])` |
| `try_alloc(...)` | Anywhere | The same, but `!slice[type]`: on failure `error.OutOfMemory` (since 0.7.0) |
| `alloc_raw(type, count[, m])` | `danger` | The block as a pointer `pointer[type]`, indexed `m[f]` with no check (`--debug-mem` checks it) |
| `slice(m, len)` and `raw_slice(p, type, len)` | `danger` | A slice over a pointer or over memory from C |
| `chunk(s, from, to)` | Anywhere | A part of a slice, checked |
| `convert(value, type)` | `danger` | A pointer to a pointer, a pointer to `raw_pointer` and back, and a slice to a slice |
| `size_of(type)` | Anywhere | The bytes of an element |
| `unchecked expression` | `danger` | Indexing with no bounds check, and a numeric conversion that truncates with no range check (`unchecked u8(x)`) |
| `new(value[, m])`, `deref(m)` and `free(m)` | Anywhere | One slot on the heap |

The sized numbers (`i8` to `u64`, `byte`, `f32`, `f64`) are full value types since 0.12.0
([02-types.md](02-types.md)): a block's element has its type, writing into it takes a value of its type or of a type that widens to it safely, and narrowing is explicit
(`i32(x)`) and checks the range (runtime error `E0328`), except inside `unchecked`, where it truncates. A literal outside the type's range is a compile error (`E0457`).

```meem
sh = alloc(byte, 4)
sh[0] = 200
print(sh, " ", len(sh), " ", size_of(i32))
danger:
    m = alloc_raw(i32, 2)
    m[1] = -5
    print(m[0] + m[1], " ", unchecked u8(300))
    free(m)
free(sh)
```

```output
[200, 0, 0, 0] 4 4
-5 44
```


**Known limits.** No pointer arithmetic (`m + 1`). A pointer carries no length: indexing it outside the block is undefined behaviour in
a normal run. The detector does not check the bounds of memory from C.

**Possible errors.**

```meem
m = alloc_raw(i64, 2)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0414] line 1:5 - 'alloc_raw' is only written inside a 'danger' region
   1 | m = alloc_raw(i64, 2)
     |     ^~~~~~~~~
  hint: put it in a  danger:  block, or in a function defined with  danger func ...
```


```meem
sh = alloc(byte, 2)
sh[0] = 256
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0457] line 2:9 - the literal 256 is outside the range of 'u8' (0 to 255)
   2 | sh[0] = 256
     |         ^
  hint: pick a wider type, or write a value inside the range.
```

