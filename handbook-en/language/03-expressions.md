# Expressions

**The rule.** Precedence from the weakest: `or`, `and`, the comparisons, `|`, `^`, `&`, `<<` `>>`, `+` `-`, `*` `/` `%`, then the unary
`!` `-` `~`. All are left-associative. Comparisons do not chain. `and` and `or` short-circuit. The table and its details are in
[../../semantics.md](../../semantics.md).

- `/` between two integers truncates toward zero, and `%` takes the sign of the dividend. Division by zero is a runtime error.
- `+` between two strings joins them; a string with anything else is a compile error: `"x = " + str(3)`, or `concat("x = ", 3)`, or `print("x = ", 3)`.
- `==` and `!=` work on integers, floats, strings, characters, booleans and pointers; `<` on strings by code point order. **Comparing
  lists, arrays and maps directly is a compile error** (`E0147`): compare their elements. For a struct and a tagged union, `==` is derived
  by declaring `impl Equatable` in the type's definition (since 0.17.0, [14-generics.md](14-generics.md)), and `<` with `Comparable`.
- Bit operations work on integers only (`i64` and its siblings, and `u8`..`u64`), and always wrap.
- Indexing `q[f]` starts at 0; outside the bounds is a runtime error. `map[key]` for a missing key is a runtime error (check with `contains` or `has`).

```meem
print(2 + 3 * 4, " ", -7 / 2, " ", -7 % 2, " ", 1 / 2.0)
print("a" + "b", " ", "b" > "a", " ", 6 & 3, " ", 1 << 4)
q = {"a": 1}
print(contains(q, "b") or q["a"] == 1)
```

```output
14 -3 -1 0.5
اب true 2 16
true
```



**An expression over several lines** (since 0.11.0). While a `(`, `[` or `{` is open, the end of a line does not end the statement if the next
line is a continuation: deeper than the line the bracket was opened on, or starting with a closing bracket. The indentation of a continuation means nothing, and a comment at the end of
a line is allowed. A line that is not a continuation after an open bracket means a forgotten bracket, reported on its line. A list or map may have a trailing comma before it closes. A bracket not
closed by the end of the file is an error at its position (`E0434`).

```meem
prices = {
    "bread": 2,      // in dollars
    "dates": 30,
}
print(prices["bread"] + prices["dates"],
     " dollars")
```

```output
32 ريالاً
```

**Known limits.** No power operator (`math.pow`). No ternary conditional. The comparison `1 < x < 3` is a compile error. And no direct comparison
of containers, nor of a struct or a tagged union without declaring the trait.
**Strings are ordered by code point** (`<` and `sort`), not by any language's dictionary order: letters follow the order of the Unicode table, so
accented and other non-ASCII letters are not in their dictionary places, and capital Latin letters come before small ones. A known, deliberate limit before
1.0; for another order use `sort_by` with your comparison.

**Possible errors.**

```meem
print("age " + 30)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0226] line 1:16 - cannot add 'str' and 'i64' with '+': the two types differ and there is no automatic conversion
   1 | print("العمر " + 30)
     |                ^
  hint: convert the value explicitly so both sides are strings: "the number " + str(5)   or separate the values with a comma inside print: print("the number ", 5)
```


```meem
q = [1, 2]
print(q[5])
```

```error
exit code: 3
--- stdout ---
--- stderr ---
[runtime error E0321] line 2:8 - the index 5 is out of bounds (the size is 2)
  print(q[5])
```

