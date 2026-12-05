# Enums

**The rule (since 0.7.0).** `enum Name:` at the top level, then one member per line. The name is a type, the member is `Name.member`, and its number is its position
from 0. The decision and its details are in `enums.md` in the compiler repository.

| Operation | What it does |
|---|---|
| `==` and `!=` | Between two values of the same enum |
| `print(l)` and `str(l)` | The member's name |
| `i64(l)` | The member's number |
| `Color(n)` | The member by its number: `!Color`, and outside the members `error.OutOfRange` |
| `match l:` | Without `case _` every member must be named (a compile error names the missing one); a function whose complete `match` branches all `return` gets no complaint |
| `for l in Color:` | The members in their order of definition (since 0.8.0) |
| A map key | `map[Color, i64]` and `{Color.red: 1}` (since 0.8.0) |
| In an imported module | `Color` alone if it is not in two modules, and `module.Color.red` always; a `private enum` is not exported (since 0.8.0) |

```meem
enum Signal:
    red
    yellow
    green

func next(a Signal) Signal:
    match a:
        case Signal.red:
            return Signal.green
        case Signal.green:
            return Signal.yellow
        case Signal.yellow:
            return Signal.red

a = Signal.red
for step in range(0, 4):
    print(step, ": ", a, " (", i64(a), ")")
    a = next(a)
print(Signal(1) iferr Signal.red, " ", Signal(9) iferr Signal.red)
```

```output
0: red (0)
1: green (2)
2: yellow (1)
3: red (0)
yellow red
```

`for` over an enum, and a map key of it (since 0.8.0):

```meem
enum Day:
    saturday
    sunday
    monday

hours map[Day, i64] = {}
for d in Day:
    hours[d] = 8 - i64(d)
print(hours, " ", hours[Day.sunday])
```

```output
{saturday: 8, sunday: 7, monday: 6} 7
```



**Member values and the enum's width** (since 0.14.0). `enum Name: u8` sets its width (a sized integer type; with no width, `i32`), and `member = 5` its value (an integer literal, negative or hexadecimal); a member with no value takes its position, or the previous value + 1 after a member with a value (like C). An enum is stored as its member's value: `i64(l)` is the value, `Color(n)` goes by the value, and `for` goes in definition order; an enum can be a field in a `cstruct` (binary files and C).

```meem
enum Status: u16
    ok = 200
    not_found = 404
    server_error = 500
enum Direction: i8
    left = -1
    middle
    right
s = Status.not_found
print(s, " ", i64(s), " ", size_of(Status), " ", Status(500) iferr Status.ok)
for a in Direction:
    print(a, " = ", i64(a))
```

```output
not_found 404 2 server_error
left = -1
middle = 0
right = 1
```


```meem
enum color: u8
    red = 300
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0481] line 2:5 - the value of the member 'red' (300) is outside the range of 'u8' (0 to 255)
   2 |     red = 300
     |     ^~~
  hint: widen the enum (enum Name: i64) or make the value smaller.
```


**The tagged union** (since 0.15.0). If you add fields after a member's name, `member(name type, ...)`, the enum becomes «tagged»: each member carries different data. It is built with `Enum.member(value, ...)` and unpacked with `case Enum.member(binding, ...):`. The tag is always i64 (the width of a tagged enum cannot be set). A member with no fields is written in `case` with no parentheses. A tagged enum cannot refer to itself by value (use `pointer[...]`).

```meem
enum Shape:
    circle(radius f64)
    rect(width f64, height f64)
    point_only

func area(s Shape) f64:
    match s:
        case Shape.circle(r):
            return 3.14159 * r * r
        case Shape.rect(w, h):
            return w * h
        case Shape.point_only:
            return 0.0
    return 0.0

print(area(Shape.circle(1.0)))
print(area(Shape.rect(3.0, 4.0)))
print(area(Shape.point_only))
```

```output
3.14159
12.0
0.0
```

The binding `_` ignores a field without declaring a variable:

```meem
enum result:
    passed(value i64)
    fail(cause str, code i64)

func show(n result) void:
    match n:
        case result.passed(q):
            print("passed:", q)
        case result.fail(_, code):
            print("failed:", code)

show(result.passed(42))
show(result.fail("error", 404))
```

```output
passed:42
failed:404
```

**Known limits.** No ordering (`<`) between members without `impl Comparable`. `==` between two tagged values needs
`impl Equatable` in the enum's definition (since 0.17.0, [14-generics.md](14-generics.md)); **without it, it is a compile error**
(`E0536` since 0.17.3) that names the trait; it used to be accepted and always return `false` until 0.17.2. Errors
are not an enum: their set is open and global ([13-errors.md](13-errors.md)).

**Possible errors.**

```meem
enum Signal:
    red
    green
a = Signal.red
match a:
    case Signal.red:
        print("stop")
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0388] line 5:1 - the 'match' on the enum 'Signal' does not name: green
   5 | match a:
     | ^~~~~
  hint: name every member in a 'case', or add  case _:  for the rest.
```

