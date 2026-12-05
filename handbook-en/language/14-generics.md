# Generics: functions, structs and enums

**The feature (functions since 0.15.0, structs and enums since 0.16.0).** `func name[T](...)` declares a generic function, and `struct Name[T]:`
and `enum Name[T]:` a generic type, with one type parameter or more; the compiler copies each of them for every combination of types it is used with,
with no run-time cost: the copy is as if you had written it with the concrete types.

## The form

```
func name[T](param T, ...) T:
    ...
```

- Type parameters go between `[` and `]`, separated by commas; their names are capital letters or short words (by convention `T`, `U` and `K`).
- They are written in the parameter types and the return type like any other type.
- **No new reserved words:** `[` and `]` are existing punctuation.

## Example: a function with one type parameter

```meem
func max[T](a T, b T) T:
    if a > b:
        return a
    return b

print(max(10, 20))
print(max(1.5, 0.5))
```

```output
20
1.5
```

The call `max(10, 20)` creates a copy for integers internally, and the call `max(1.5, 0.5)` a copy for floats (`fn_max_1` and `fn_max_2` in the generated code); each copy is separate and computed with its own types.

## Example: two independent type parameters

```meem
func swap[T, U](a T, b U) U:
    return b

print(swap(100, "text"))
print(swap("text", 3.14))
```

```output
text
3.14
```

## Type checking

Types are checked inside each copy, not in the function's definition. If you call it with types that do not support the operation it needs (`>` between two structs, for example), the compiler reports the error at the call.

---

# Generic structs (0.16.0)

`struct Name[T]:` declares a struct with type parameters written in the types of its fields:

```meem
struct Pair[A, B]:
    first A
    second B

p = Pair("Omar", 31)
print(p.first, " ", p.second)
```

```output
Omar 31
```

**Construction infers the type parameters from the field values**, just as a function infers its types from its arguments. `Pair[str, i64]`
and `Pair[f64, bool]` are **two different types**, each with its own copy and its own layout in memory.

## Explicit type arguments

When the values do not settle the parameters (an empty list, for example), they are written in square brackets before the parentheses:

```meem
struct Box[T]:
    items list[T]

y = Box[i64]([])
append(y.items, 7)
print(len(y.items), " ", y.items[0])
```

```output
1 7
```

A comma inside `[` after the name of a generic type is not indexing, so there is no ambiguity: `Pair[str, f64]("length", 2.5)`.

## A generic type in signatures and fields

It is written with its concrete arguments like any other type:

```
func first_of(w Pair[str, i64]) str:
    return w.first
```

## Recursion

A generic struct refers to itself **through a pointer or a list**, with the same parameters, not with a type built from them:

```
struct Node[T]:
    value T
    next pointer[Node[T]]
```

A `struct X[T]: inside pointer[X[list[T]]]`, on the other hand, makes each copy ask for a copy with a bigger type, so the copying never ends: the compiler refuses it
with message `E0508` at depth 10.

---

# Generic enums (0.16.0)

`enum Name[T]:` declares a tagged union with type parameters in its members' payloads:

```meem
enum Result[T]:
    done(value T)
    fail(line i64)

func show(r Result[i64]) void:
    match r:
        case Result.done(q):
            print("done: ", q)
        case Result.fail(x):
            print("failed at line ", x)

show(Result[i64].done(5))
r = Result.done(2.5)          // T = f64, from the payload
```

```output
done: 5
```

- Explicit construction `Result[i64].done(5)`, and inferred `Result.done(5)` from the payload's type.
- **In `match`, the template's name is written without arguments** (`case Result.done(q)`), as in the definition; the type of the binding `q`
  is the field's type in that copy.
- Completeness is checked for each copy, as for an ordinary tagged union (see [12-enums.md](12-enums.md)).

There is no `Option[T]` and no `Result[T, E]` in the library: the language already has `T?` and `!T`.

---

# Instance names and how many there are

- **Instance names are stable**, derived from the types and not from a counter: `Pair[str,i64]`, so the IR and the trace read well and the names stay
  the same between two builds.
- **One copy for each combination** in the whole program; what is not used is not generated.
- Above **256 copies** of one name, it is reported with `--warn-unproven` (`E0514`): each copy is separate code in the built file.

---

# Traits: constraints on type parameters (0.17.0)

A generic function with no constraint is checked **when it is copied**: if it is called with a type that does not support the operation, the error appears there. A constraint
makes the requirement explicit in the signature, so the error appears **at the call**, with a message that says what the type lacks.

## Defining a trait

```
trait Addable[T]:
    func +(a T, b T) T
```

A trait is **a list of signatures with no body**, and its type parameter (`[T]`) stands for «the type itself», so there is no `Self` keyword. Operator
names are written as they are (`func <`, `func ==`).

## Declaring an implementation, and automatic derivation

```meem
struct Point impl Comparable and Hashable:
    x i64
    y i64

func <(a Point, b Point) bool:
    return a.x < b.x or (a.x == b.x and a.y < b.y)

print(Point(1, 2) < Point(1, 3), " ", Point(1, 2) == Point(1, 2))
```

```output
true true
```

- `impl` goes after the type's name in its definition, and several traits are separated by **`and`**.
- The functions are **ordinary functions** in the module, not inside an implementation block.
- **What you do not write is derived**: here only `<` was written, and `==` and `hash` were derived field by field. Derivation is refused if
  a field does not implement the trait (`E0520`).
- `>`, `<=` and `>=` are derived from `<`, and `!=` from `==`: writing one function makes the four operators work.

For a type defined somewhere else, the statement is written on its own at the top level: `str impl Printable`.

## The standard traits

| Trait | Requires | Implemented by the builtin types |
|---|---|---|
| `Equatable` | `func ==` | numbers, strings, characters and booleans |
| `Comparable` | `func <` (and includes `Equatable`) | numbers, strings, characters and booleans |
| `Hashable` | `func hash` (and includes `Equatable`) | integers, strings, characters and booleans |
| `Printable` | `func str` | all of them |
| `Numeric` | — | the ten number types only, **and no programmer type implements it** (`E0519`) |

**A trait that requires a trait:** `trait Hashable[T] impl Equatable:`, and whoever implements the first implements the second with it.

## A constraint on a type parameter

```meem
func min[T impl Comparable](a T, b T) T:
    if a < b:
        return a
    return b

print(min(7, 3), " ", min("b", "a"))
```

```output
3 a
```

Calling it with a type that does not implement the trait is an error **at the call**: `'Raw' does not implement 'Comparable', which 'min' requires`
(`E0521`), and its hint is to declare the implementation in the type's definition.

## A map key of the programmer's type

Every type that implements `Hashable` can be a key: its fields are hashed and compared, and a string field **by its bytes, not by its pointer**.

```meem
struct Key impl Hashable:
    number i64
    name str

d map[Key, i64] = {}
d[Key(1, "a")] = 10
print(len(d), " ", d[Key(1, "a")])
```

```output
1 10
```

`==` works on **the tagged union** too: the tag first, then the payload.

# Limits (0.17.0)

- **No dynamic polymorphism**: a trait is a constraint on a type parameter, not the type of a value; for values of different types, use an enum with a payload.
- **No generics in `cstruct` or `extern`** (`E0511` and `E0515`): a C layout and a C function's signature are one fixed type.
- A pointer to a generic function (taking it as a value without calling it) is not supported.
- **Explicit type arguments on a qualified name** (`module.fn[i64](...)`) are not supported; inference is enough, and the
  `collections` library is built on it.
- **A qualified generic type can be written as a type since 0.17.3**: `collections.Stack[i64]` in a declaration, a parameter, a return type,
  a field and inside `pointer[...]`, and with a type parameter too (`collections.Stack[T]` in a generic function). It was a syntax error until 0.17.2.
