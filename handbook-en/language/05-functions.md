# Functions

**The rule.** `func name(param type, ...) return_type:` then the body. The return type is `void` for a function that returns no value. A function lives at the
top level only (no nested functions), and is called **after** its definition in the file. Every path of a function with a return type ends with `return`,
or it is a **compile error** (`E0266`; it was a warning until 0.17.0).

- **The implicit generic function** (a formal rule since 0.11.0): a parameter whose type is a container kind with no element type (`q list`, `d map`) makes
  the function copied for each argument type it is called with, and the type it returns is inferred for each copy. It is a shorthand for the generic types that came into the language in 0.15.0 (`func
  f[T](q list[T])`, [14-generics.md](14-generics.md)), not a second way. It cannot be taken as a value (a function pointer has fixed types).
- Parameters are passed by value, like assignment: lists and maps are references, and structs and arrays are copied.
- A last parameter of type `allocator` may be left out: the default is passed ([08-memory.md](08-memory.md)).
- Recursion is allowed; a full stack is a runtime error, not a crash.
- **Function pointers** (since 0.7.0): the type `func(i64) i64`, and the value is the name of a defined function with no parentheses; it is called through the name of a variable or parameter, or through an expression (since 0.8.0): `q[0](x)`, `z.f(x)`, `pick(1)(9)`.
- `danger func` is a function whose body is a danger region ([09-low-level.md](09-low-level.md)).

```meem
func largest_item(q list) i64:
    max = q[0]
    for z in q:
        if z > max:
            max = z
    return max

func double(x i64) i64:
    return x * 2

func apply(f func(i64) i64, x i64) i64:
    return f(x)

func factorial(n i64) i64:
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print(largest_item([3, 9, 2]), " ", apply(double, 21), " ", factorial(10))
```

```output
9 42 3628800
```

Calling an expression (since 0.8.0): an element of a list of functions, a field of type `func`, and the result of a function that returns a function:

```meem
func twice(x i64) i64:
    return x * 2

func square(x i64) i64:
    return x * x

struct op:
    name str
    f func(i64) i64

func pick(i i64) func(i64) i64:
    if i == 0:
        return twice
    return square

q list[func(i64) i64] = [twice, square]
z = op("square", square)
print(q[0](5), " ", z.f(7), " ", pick(1)(9))
```

```output
10 49 81
```



**Function pointers that return `!T`** (since 0.14.0): `func(i64) !i64` as the type of a variable, a field, a parameter or a map value, and a call through it gives a `!T` handled with `try` or `iferr`. Matching is exact about failing (an `i64` function cannot be assigned to `func(i64) !i64`), and an external function cannot be taken as a value.

```meem
errors:
    negative
func double_positive(x i64) !i64:
    if x < 0:
        return error.negative with x
    return x * 2
handlers map[str, func(i64) !i64] = {"double": double_positive}
f = handlers["double"]
print(f(5) iferr -1, " ", f(-3) iferr -1)
free(handlers)
```

```output
10 -1
```


**Known limits.** No default parameter values (except the last allocator), and no named arguments (except to build structs). No closures over variables.
A function pointer to an external function is not available (after 1.0).

**Possible errors.**

```meem
print(twice(2))
func twice(x i64) i64:
    return x * 2
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0125] line 1:7 - the function or struct 'twice' is not defined
   1 | print(twice(2))
     |       ^~~~~
  hint: did you mean 'slice'?
```

