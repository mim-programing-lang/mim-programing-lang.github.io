# Types

**The rule.** Every value has a type known at compile time. A variable's type is fixed by its first assignment, or written after its name: `x i64 = 3`. Numbers
have sizes (since 0.12.0, `design-numerics.md` in the compiler repository): **safe widening is implicit** (`i32` to `i64`,
`byte` to `i32`, `f32` to `f64`), **narrowing is explicit, by the type's name, and its range is checked** (`i8(n)`), and **mixing two types that
no single type holds is a compile error** (an integer and a float: `f64(x) / 2`). A literal takes the type it is needed as, and its capacity is checked at compile time
([../../semantics.md](../../semantics.md)).

| Type | Value | Notes |
|---|---|---|
| `i64` (and `i8` `i16` `i32`) | A signed integer of its size | The type of integer literals, lengths and indexes; overflowing the type's width is a runtime error (it wraps with `--fast`, and with `wrapping_add` and its siblings) |
| `u8` .. `u64`, and `byte` (= `u8`) | An unsigned integer | `-` on it is a compile error |
| `f64` (and `f32`) | An IEEE-754 float of its size | The type of fractional literals (`2.5`, `1e10`); `1 / 2` is integer division, `1 / 2.0` fractional; a float becomes an integer by a named rounding: `math.trunc/floor/ceil/round` |
| `str` | Immutable UTF-8 bytes | Length and indexing count code points; `+` only between two strings; never `nil` (since 0.11.0) |
| `char` | One code point | `'m'`, and an element of a string `n[0]` |
| `bool` | `true` or `false` | |
| `nil` | The absence of a value | Assigned to the optional type `T?`, to `pointer[...]`, `raw_pointer` and `c_str` only |
| `T?` | `T` or `nil` (since 0.11.0) | `i64?`, `str?`, `list[str]?`... checked before it is used as `T`: below |
| `list[T]` | Elements of one type; it grows | **By reference**: `b = q` gives two names for the same list |
| `map[K, V]` | Keys of type `str`, a sized integer, `char` or `bool` | By reference; iteration in insertion order |
| `array[T, length]` | A fixed size | **By value**: copied on assignment |
| struct | Named fields ([06-structs.md](06-structs.md)) | By value |
| `pointer[T]`, `raw_pointer` and `slice[T]` | The low-level layer ([09-low-level.md](09-low-level.md)) | |
| `allocator` | A memory allocator ([08-memory.md](08-memory.md)) | |
| `func(types) type` | A function pointer ([05-functions.md](05-functions.md)) | Since 0.7.0 |

The old unsized integer and float types **were removed** (since 0.12.0, `E0456`): you write the size (`i64` and `f64` most of the time). All the sizes are full value
types: a variable, a parameter, a return value, a field, an element of a list, map or array, and a map key (the integers). Reading a string as a number is
`parse(n, i64) iferr 0`.

```meem
x i64 = 7
k = f64(x) / 2       // an integer and a float do not mix without a conversion (since 0.12.0)
names list[str] = []
append(names, "Meem")
b = names
append(b, "Nun")
m array[i64, 2] = [1, 2]
n = m
n[0] = 9
print(k, " ", names, " ", m, " ", n)
```

```output
3.5 [Meem, Nun] [1, 2] [9, 2]
```


**The optional type** (since 0.11.0). `T?` is a value of `T` or `nil`, and it is not used as a `T` before it is checked:
- `if x != nil:` inside the block `x` has type `T`; and after `if x == nil:` followed by `return`/`stop`/`skip`/`panic`, so it does too;
  and inside `while x != nil:` the loop. Narrowing works for a variable or a parameter, and an assignment of a value that may be nil cancels it.
- `x iferr fallback` is its value or the fallback; and `x iferr:` followed by a block whose last line is the fallback or a jump.
- `print(x)` prints the value or `nil`. A `T?` field of a struct with no value starts as `nil`.
- **`==` between two optional values is a compile error** (`E0537` since 0.17.3): narrow the type first (`if x != nil:`), or compare
  after the fallback (`(x iferr 0) == (y iferr 0)`). Comparing with `nil` itself is supported.
- What returns an absence in the library: `find` (`i64?`), `read_line()` (`str?`: nil at the end of input), and `os.env` and `from_c_str` (`str?`).
- Structs and tuples can be optional since 0.14.0 (`point?`); arrays and slices cannot. Pointers accept `nil` with no `?` (like C pointers).

```meem
func first_even(q list[i64]) i64?:
    for n in q:
        if n % 2 == 0:
            return n
    return nil
x = first_even([1, 6, 3])
if x != nil:
    print(x * 10)
print(first_even([1]), " ", first_even([1]) iferr -1, " ", find("Meem", "e"))
```

```output
60
nil -1 1
```

**The optional struct** (since 0.14.0): a function that returns a struct or nothing, checked like any other `T?`.

```meem
struct point:
    x i64
    y i64
func first_positive(q list[point]) point?:
    for n in q:
        if n.x > 0:
            return n
    return nil
points list[point] = [point(-1, 2), point(3, 4)]
m = first_positive(points)
if m != nil:
    print(m.y)
print(first_positive([point(-5, 0)]))
free(points)
```

```output
4
nil
```


**Tuples and multiple return values** (since 0.14.0, `design-types-survey.md` section 3 in the compiler repository). A tuple is a struct with no name, with named, typed fields: `(quotient i64, remainder i64)`, two fields or more. It is written as a type wherever a type is written (a return type, a variable `p (x i64, y i64) = (3, 4)`, a parameter, an element of a list or map), and its value `(a, b)` takes its type from where it is. It is unpacked with `q, r = f()` (and `_` for a field you do not want), and in `for (x, y) in ...`; a field is read with `n.quotient`, and it prints as `(quotient: 3, remainder: 1)`. Two tuples with the same names and types in the same order are one type. With `!T`: `func f() !(a i64, b i64)`, `q, r = try f()` and `f() iferr (0, 0)`.

```meem
func divide(a i64, b i64) (quotient i64, remainder i64):
    return (a / b, a % b)
q, r = divide(17, 5)
n = divide(9, 4)
print(q, " ", r, " ", n, " ", n.quotient)
places list[(x f64, y f64)] = [(1.0, 2.0), (3.5, 0.5)]
for (x, y) in places:
    print(x + y)
free(places)
```

```output
3 2 (quotient: 2, remainder: 1) 2
3.0
4.0
```


**A strong newtype** (no new feature): a struct with one field makes metres and seconds two types that do not mix, and the code generated for it is the same code as for `f64` (`design-types-survey.md`, experiment 7).

```meem
struct metres:
    q f64
struct second:
    q f64
func speed(m metres, s second) f64:
    return m.q / s.q
print(speed(metres(100.0), second(8.0)))
```

```output
12.5
```


```meem
struct metres:
    q f64
struct second:
    q f64
func speed(m metres, s second) f64:
    return m.q / s.q
print(speed(second(8.0), metres(100.0)))
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0179] line 7:13 - the argument for the parameter 'm' in the function 'speed' must be of type 'struct metres' but 'struct second' was passed
   7 | print(speed(second(8.0), metres(100.0)))
     |             ^
  hint: 'metres' and 'second' are two different structs even when their fields match: a struct's type is its name, not the shape of its fields. Build the value with metres(...).
```


**Strings by the byte** (since 0.14.0): `len`, `sub`, `find` and `n[f]` work by character, for a string as a value; `byte_len`, `byte_at`, `byte_slice` (a view, cut on a UTF-8 character boundary) and `find_byte` work by the byte, for a string as data, and `bytes` and `str_from_bytes` convert between a string and `slice[byte]`. Numbers can also be written in hexadecimal `0xFF` and binary `0b1010`.

```meem
n = "μεμ: 3"
print(len(n), " ", byte_len(n), " ", byte_at(n, 0), " ", find_byte(n, ":"), " [", byte_slice(n, 0, 6), "]")
sh = bytes(n)
print(len(sh), " ", str_from_bytes(sh) iferr "?")
free(sh)
print(0xFF, " ", 0b1010, " ", 0x10 | 0b1)
```

```output
6 9 206 6 [μεμ]
9 μεμ: 3
255 10 17
```


**Generic types** (since 0.15.0 for functions, and 0.16.0 for structs and enums) and traits (since 0.17.0) are in
[14-generics.md](14-generics.md): `struct Pair[A, B]:`, `enum Result[T]:`, `func max[T](...)`, `trait` and `impl`.
**The tagged union** (an enum with a payload, since 0.15.0) and the enum (members with no values) are in [12-enums.md](12-enums.md).

**Known limits.** A container parameter with no element type (`q list`) stays a shorthand for a generic, not a second way
([05-functions.md](05-functions.md)).
Comparing an integer with a float above 2^53 is approximate. Indexing a string by character (`n[f]`) costs time linear in its length: the string is UTF-8, and reaching character number f
counts from its start; to go through the whole string, use `for c in n` (`strings-and-print.md` in the compiler repository).

**Possible errors.**

```meem
x = 1
x = "text"
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0408] line 2:1 - cannot assign a value of type 'str' to the variable 'x' of type 'i64'
   2 | x = "text"
     | ^
  hint: strings are not turned into numbers on their own.
```

