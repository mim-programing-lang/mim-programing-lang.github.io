# Statements

**The rule.** One statement per line. A block starts after `:` with indentation. **Scope is function scope**: `if`, `while` and `for` do not create
a scope (`semantics.md` in the compiler repository).

| Statement | Form |
|---|---|
| Assignment | `x = value`, with a type `x i64 = value`, and compound `+=` `-=` `*=` `/=` `%=` |
| Constant | `const limit = 10` (never assigned again) |
| Condition | `if ...:` then `elif ...:` then `else:` |
| Conditional loop | `while ...:` |
| Loop over items | `for i in range(from, to)`, or a list, an array, a string (its characters), a map (its keys) or a slice |
| Leaving and skipping | `stop`, `skip` |
| Matching | `match value:` then `case a:` or `case a or b:` or `case _:` |
| Deferring | `closure statement`: runs on leaving the block, in reverse order |
| A global variable inside a function | `global x` before assigning to it |

```meem
total = 0
for i in range(1, 6):
    if i == 3:
        skip
    total += i
match total:
    case 0:
        print("zero")
    case 12 or 13:
        print("total = ", total)
    case _:
        print("something else")
for key in {"b": 2, "a": 1}:
    print(key)
func count() void:
    closure print("second")
    print("first")
count()
```

```output
total = 12
b
a
first
second
```


**Known limits.** `range(end)`, `range(start, end)` and `range(start, end, step)` do not include the end, and they are
for `for` only. No `for` with an index and an element together.

**Possible errors.**

```meem
if true
    print(1)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[syntax error E0019] line 1:8 - the line ended abruptly: expected ':'
   1 | if true
     |        ^
  hint: did you forget the ':' at the end of the condition line?
```

