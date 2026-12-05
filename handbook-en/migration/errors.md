# Migrating to error handling (0.7.0)

Since 0.7.0 (option A in `errors-design.md` in the compiler repository). **A break with no compatibility layer**: a program that
called a function that became `!T` does not compile until it handles its failure. The compile message says what to write.

## What changed

| Before | After | The shortest fix |
|---|---|---|
| `n = fs.read_file(m)` stopped the program if it failed | `!str` | `n = try fs.read_file(m)` (in a `!T` function, or at the top level) |
| `fs.write_file(m, n)` as a statement | `!void` | `try fs.write_file(m, n)` |
| `append_file`, `read_lines`, `list_dir`, `create_dir`, `remove_file` | `!T` | As above |
| Converting `"12"` or `"2.5"` to a number | `!i64` and `!f64` | `parse(n, i64) iferr 0`, or `try parse(n, i64)` (the conversion's form today) |
| `s = try_alloc(...)` then `s == nil` | `!slice` | `s = try_alloc(...) iferr e:` then what to do |
| `try`, `iferr` and `err_closure` were ordinary names | Reserved words | Change the name |
| The message «cannot convert the string 'x' to a number» with code 3 | It only happens with `try` at the top level: «unhandled error: InvalidFormat» with code 3 | Handle the error |

## An example, before and after

Before (0.6), shown in today's syntax:

```
import fs
n = fs.read_file("numbers.txt")
total = 0
for line in split(n, "\n"):
    total += number(line)          // the old conversion, which stopped the program on a bad line
print(total)
```

After:

```meem
import fs
try fs.write_file("numbers.txt", "4\n5\nx\n")
func total(path str) !i64:
    sum = 0
    for line in try fs.read_lines(path):
        sum += parse(line, i64) iferr 0
    return sum
print(total("numbers.txt") iferr -1, " ", total("missing.txt") iferr -1)
```

```output
9 -1
```


## What did not change

An index outside the bounds, division by zero, overflow, a key missing from a map, converting a float out of range, and running out of memory in any allocation
except `try_alloc`: runtime errors as before (programming mistakes, not expected situations).
