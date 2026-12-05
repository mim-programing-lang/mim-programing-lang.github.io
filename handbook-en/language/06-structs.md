# Structs

**The rule.** `struct name:` then one field per line: `name type` or `name type = default_value` (the ones with default values come
last). Construction is `name(values in order)`, or by name `name(field = value)`. A struct is **by value**: assignment and passing copy it.
A field `x.field` is read and assigned to. `cstruct` is a struct with C layout ([10-ffi.md](10-ffi.md)).

```meem
struct point:
    x i64
    y i64 = 0

a = point(3, 4)
b = a
b.x = 10
c = point(y = 7, x = 1)
print(a, " ", b.x, " ", c, " ", point(5))
```

```output
point { x: 3, y: 4 } 10 point { x: 1, y: 7 } point { x: 5, y: 0 }
```


**Generic structs** (`struct Pair[A, B]:`) and **the `impl` declaration** (traits, and derived `==` and `<`) are in
[14-generics.md](14-generics.md) (since 0.16.0 and 0.17.0).

**Known limits.** No functions inside a struct (write functions that take it as a parameter; a trait's functions are ordinary functions). A struct that contains itself by value is an error; through `pointer[...]` or
`list[...]` it is fine. A field with no type is a compile error (since 0.8.0; `--fix` writes its type).

**Possible errors.**

```meem
struct point:
    x i64
a = point(1, 2)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0425] line 3:5 - the struct 'point' has only 1 field, got 2 values
   3 | a = point(1, 2)
     |     ^~~~~
  hint: the fields: x
```

