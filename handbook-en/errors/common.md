# Common errors: the cause and the fix

Each error has an example that causes it (the output as the compiler prints it, with its exit code) and an example that fixes it; both are run.
The full catalog of every message is in [catalog.md](catalog.md). Code 2: a compile error, nothing was run; code 3: a runtime error,
and what was printed before it stays.

## A string with a number in `+`

**Causes it:**

```meem
print("age " + 30)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0226] line 1:14 - cannot add 'str' and 'i64' with '+': the two types differ and there is no automatic conversion
   1 | print("age " + 30)
     |              ^
  hint: convert the value explicitly so both sides are strings: "the number " + str(5)   or separate the values with a comma inside print: print("the number ", 5)
```


**Fixes it:**

```meem
print("age " + str(30))
print("age ", 30)
```

```output
age 30
age 30
```


## Forgetting `:` after the condition

**Causes it:**

```meem
x = 3
if x > 2
    print(x)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[syntax error E0019] line 2:9 - the line ended abruptly: expected ':'
   2 | if x > 2
     |         ^
  hint: did you forget the ':' at the end of the condition line?
```


**Fixes it:**

```meem
x = 3
if x > 2:
    print(x)
```

```output
3
```


## Indentation that does not match

**Causes it:**

```meem
if true:
    print(1)
  print(2)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[lexical error E0006] line 3:1 - the indentation (2) does not match any earlier level
   3 |   print(2)
     | ^~
  hint: to come back to an earlier block use exactly the same number of spaces it has (the levels open now: 4 or 0).
```


**Fixes it:**

```meem
if true:
    print(1)
    print(2)
```

```output
1
2
```


## An undefined variable (or a misspelling)

**Causes it:**

```meem
counter = 1
print(count_)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0138] line 2:7 - the variable 'count_' is not defined in this scope
   2 | print(count_)
     |       ^~~~~~
  hint: did you mean 'counter'?
```


**Fixes it:**

```meem
counter = 1
print(counter)
```

```output
1
```


## Changing a variable's type

**Causes it:**

```meem
x = 1
x = "one"
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0408] line 2:1 - cannot assign a value of type 'str' to the variable 'x' of type 'i64'
   2 | x = "one"
     | ^
  hint: strings are not turned into numbers on their own.
```


**Fixes it:**

```meem
x = 1
describe = "one"
print(x, " ", describe)
```

```output
1 one
```


## Calling a function before its definition

**Causes it:**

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


**Fixes it:**

```meem
func twice(x i64) i64:
    return x * 2
print(twice(2))
```

```output
4
```


## An index outside the list

**Causes it:**

```meem
q = [1, 2, 3]
print(q[3])
```

```error
exit code: 3
--- stdout ---
--- stderr ---
[runtime error E0321] line 2:8 - the index 3 is out of bounds (the size is 3)
  print(q[3])
```


**Fixes it:**

```meem
q = [1, 2, 3]
print(q[len(q) - 1])
```

```output
3
```


## A key missing from the map

**Causes it:**

```meem
z = {"Sara": 30}
print(z["Ali"])
```

```error
exit code: 3
--- stdout ---
--- stderr ---
[runtime error E0337] line 2:8 - the key 'Ali' is not in the map
  print(z["Ali"])
```


**Fixes it:**

```meem
z = {"Sara": 30}
if contains(z, "Ali"):
    print(z["Ali"])
else:
    print("no age for Ali")
```

```output
no age for Ali
```


## Division by zero

**Causes it:**

```meem
b = 0
print(10 / b)
```

```error
exit code: 3
--- stdout ---
--- stderr ---
[runtime error E0403] line 2:10 - division by zero
  print(10 / b)
```


**Fixes it:**

```meem
b = 0
if b != 0:
    print(10 / b)
else:
    print("no division by zero")
```

```output
no division by zero
```


## A float in an integer variable

**Causes it:**

```meem
x i64 = 2.5
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0463] line 1:9 - the fraction literal 2.5 where an integer 'i64' is expected
   1 | x i64 = 2.5
     |         ^
  hint: write an integer, or convert with a rounding: math.round(...)
```


**Fixes it:**

```meem
import math
x i64 = math.trunc(2.5)
k f64 = 2.5
print(x, " ", k)
```

```output
2 2.5
```


## Converting a string to a number without handling the failure

`parse(str, i64)` has the type `!i64`: the string may not be a number, so it is handled where it is.

**Causes it:**

```meem
print(parse("three", i64) + 1)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0399] line 1:7 - 'parse(...)' is of type '!i64' (it may fail) and is not used as if it were 'i64'
   1 | print(parse("three", i64) + 1)
     |       ^~~~~
  hint: handle the error where it is: try parse(...) (which passes the error to the function's caller), or parse(...) iferr fallback, or parse(...) iferr e: then a block that handles "e"
```


**Fixes it:**

```meem
print((parse("three", i64) iferr 0) + 1)
n = parse("3", i64) iferr e:
    print("not a number: ", e)
    0
print(n)
```

```output
1
3
```


## Ignoring the result of a function that can fail

**Causes it:**

```meem
import fs
fs.write_file("out.txt", "line\n")
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0397] example.me:2:4 - the result of 'fs.write_file(...)' of type '!void' is dropped: it may be an unhandled error
   2 | fs.write_file("out.txt", "line\n")
     |    ^~~~~~~~~~~~~
  hint: handle the error where it is: try fs.write_file(...) (which passes the error to the function's caller), or fs.write_file(...) iferr e: then a block, or fs.write_file(...) iferr e: then a block that handles "e"
```


**Fixes it:**

```meem
import fs
fs.write_file("out.txt", "line\n") iferr e:
    print("could not write: ", e)
try fs.append_file("out.txt", "second line\n")
print(try fs.read_file("out.txt"))
```

```output
line
second line

```


## `try` in a function that returns no error

**Causes it:**

```meem
func read_count(n str) i64:
    return try parse(n, i64)
print(read_count("5"))
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0052] line 2:12 - 'try' in the function 'read_count', which does not return an error (its type is 'i64')
   2 |     return try parse(n, i64)
     |            ^~~
  hint: make its return type '!i64' so the error passes to its caller, or handle it here with iferr: expression iferr fallback
```


**Fixes it:**

```meem
func read_count(n str) !i64:
    return try parse(n, i64)
print(read_count("5") iferr -1, " ", read_count("x") iferr -1)
```

```output
5 -1
```


## A function that does not return on every path

**Causes it:**

```meem
func sign_text(x i64) str:
    if x > 0:
        return "positive"
print(sign_text(-1))
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0266] line 1:1 - the function 'sign_text' may end without returning a value
   1 | func sign_text(x i64) str:
     | ^~~~~~~~~
  hint: add 'return value' at the end of the function and on every path through the conditions.
```


**Fixes it:**

```meem
func sign_text(x i64) str:
    if x > 0:
        return "positive"
    return "not positive"
print(sign_text(-1))
```

```output
not positive
```


## Comparing lists directly

**Causes it:**

```meem
print([1, 2] == [1, 2])
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0147] line 1:14 - comparing lists, arrays, maps and structs directly is not supported
   1 | print([1, 2] == [1, 2])
     |              ^~
  hint: compare the items one by one (like a[0] == b[0]), or declare 'impl Equatable' in the struct's definition so '==' is derived.
```


**Fixes it:**

```meem
a = [1, 2]
b = [1, 2]
mtsawytan = len(a) == len(b)
for f in range(0, len(a)):
    if a[f] != b[f]:
        mtsawytan = false
print(mtsawytan)
```

```output
true
```


## Freeing twice

**Causes it:**

```meem
m = new(1)
free(m)
free(m)
```

```error
exit code: 3
--- stdout ---
--- stderr ---
[runtime error E0349] line 3:1 - freeing a pointer whose value is nil (was it freed before?)
  free(m)
```


**Fixes it:**

```meem
m = new(1)
free(m)
print(m == nil)
```

```output
true
```


## An unsafe operation outside `danger`

**Causes it:**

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


**Fixes it:**

```meem
sh = alloc(i64, 2)
sh[1] = 5
print(sh)
free(sh)
```

```output
[0, 5]
```

