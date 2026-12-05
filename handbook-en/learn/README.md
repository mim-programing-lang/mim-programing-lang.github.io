# A suggested course for beginners

Each lesson has its goal, an example program with its output (run when the handbook is built), the common
mistakes in it (explained with their fixes in [../errors/common.md](../errors/common.md)), and a reference. The order is a suggestion: each lesson
uses only what came before it. The examples run with no input, so `read_line` returns nil.

| Lesson | Goal |
|---|---|
| 1. Printing and strings | To print text and numbers, and to know that `print` takes many values |
| 2. Variables and arithmetic | To store a value under a name and calculate with it, and to tell integer division from fractional division |
| 3. Input | To read a line from the user and turn it into a number |
| 4. Conditions | To choose between two paths with `if` and `else` |
| 5. Loops | To repeat with `for`, `range` and `while`, and to stop repeating with `stop` |
| 6. Lists | To add to a list, sort it and search it |
| 7. Maps | To link a key to a value, and to go over the keys in insertion order |
| 8. Functions | To write a function with parameters and a return type, and to call it after its definition |
| 9. Structs | To gather the data of one thing in a struct |
| 10. More about strings | To split a string, search it and trim its spaces |
| 11. Modules | To import a standard module and use its functions |
| 12. Files | To write a file and read its lines |
| 13. Memory for beginners | To know that what is allocated returns at exit, and when to write `closure free` in long loops |

## 1. Printing and strings

**Goal:** To print text and numbers, and to know that `print` takes many values.

```meem
print("hello, world")
print("I am ", 12, " years old")
```

```output
hello, world
I am 12 years old
```


**Common mistakes:** a string without quotes; `+` between a string and a number.

**Reference:** [03-expressions.md](../language/03-expressions.md)

## 2. Variables and arithmetic

**Goal:** To store a value under a name and calculate with it, and to tell integer division from fractional division.

```meem
length = 7
width = 2
print(length * width, " ", length / width, " ", f64(length) / 2)
```

```output
14 3 3.5
```

**An integer and a float are two types.** `7` is an integer, and its type is named `i64`: the number is its size in bits. `2.5` is a float, of type `f64`. You do not write
the names yet: Meem knows them from the value. **Division between two integers is integer division** (`7 / 2` is `3`); to get `3.5`, convert one of them:
`f64(length) / 2`. Meem does not add an integer and a float without a conversion, so it never hides which one you meant (since 0.12.0).

**Common mistakes:** `length / 2.0` (an integer and a float with no conversion: «no type holds both», `E0458`); changing a variable's type after its first assignment; and naming a variable after a reserved builtin (`len = 7` is syntax error `E0474`).

**Reference:** [02-types.md](../language/02-types.md)

## 3. Input

**Goal:** To read a line from the user and turn it into a number.

```meem
name = read_line("What is your name? ") iferr ""
print("Hello, ", name)
```

```output
What is your name? Hello, 
```


**Common mistakes:** `read_line()` returns `str?` (nil at the end of input), so write `read_line() iferr ""`; and `parse(...)` has the type `!i64`: the string may not be a number, so write `parse(read_line() iferr "", i64) iferr 0`.

**Reference:** [builtins.md](../stdlib/builtins.md)

## 4. Conditions

**Goal:** To choose between two paths with `if` and `else`.

```meem
grade = 75
if grade >= 90:
    print("excellent")
elif grade >= 60:
    print("pass")
else:
    print("fail")
```

```output
pass
```


**Common mistakes:** forgetting `:`, or uneven indentation.

**Reference:** [04-statements.md](../language/04-statements.md)

## 5. Loops

**Goal:** To repeat with `for`, `range` and `while`, and to stop repeating with `stop`.

```meem
total = 0
for i in range(1, 11):
    total += i
print(total)
n = 1
while n < 100:
    n *= 2
print(n)
```

```output
55
128
```


**Common mistakes:** `range(1, 10)` does not include 10.

**Reference:** [04-statements.md](../language/04-statements.md)

## 6. Lists

**Goal:** To add to a list, sort it and search it.

```meem
grades = [70, 95, 82]
append(grades, 60)
sort(grades)
print(grades, " ", len(grades), " ", find(grades, 95))
```

```output
[60, 70, 82, 95] 4 3
```


**Common mistakes:** an index outside the list; and a list is a reference (`b = q` does not copy).

**Reference:** [builtins.md](../stdlib/builtins.md)

## 7. Maps

**Goal:** To link a key to a value, and to go over the keys in insertion order.

```meem
ages = {"Sara": 30, "Ali": 25}
ages["Mona"] = 28
for name in ages:
    print(name, ": ", ages[name])
print(keys(ages))
```

```output
Sara: 30
Ali: 25
Mona: 28
[Sara, Ali, Mona]
```


**Common mistakes:** reading a missing key (check with `contains`).

**Reference:** [builtins.md](../stdlib/builtins.md)

## 8. Functions

**Goal:** To write a function with parameters and a return type, and to call it after its definition.

```meem
func area(w f64, h f64) f64:
    return w * h
print(area(2.5, 4.0))
```

```output
10.0
```


**Common mistakes:** calling before the definition; a path with no `return`.

**Reference:** [05-functions.md](../language/05-functions.md)

## 9. Structs

**Goal:** To gather the data of one thing in a struct.

```meem
struct Student:
    name str
    grade i64
t = Student("Layla", 91)
print(t.name, " ", t.grade)
print(t)
```

```output
Layla 91
Student { name: Layla, grade: 91 }
```


**Common mistakes:** the number of values does not match the number of fields.

**Reference:** [06-structs.md](../language/06-structs.md)

## 10. More about strings

**Goal:** To split a string, search it and trim its spaces.

```meem
line = "  apple, banana, grape  "
parts = split(trim(line), ", ")
print(parts, " ", contains(line, "banana"), " ", starts_with(parts[0], "ap"))
```

```output
[apple, banana, grape] true true
```


**Common mistakes:** the length counts code points, not bytes, and combining marks count too.

**Reference:** [builtins.md](../stdlib/builtins.md)

## 11. Modules

**Goal:** To import a standard module and use its functions.

```meem
import math
print(math.sqrt(81.0), " ", math.format_float(math.pi, 2))
```

```output
9.0 3.14
```


**Common mistakes:** the name of a module that does not exist.

**Reference:** [07-modules.md](../language/07-modules.md)

## 12. Files

**Goal:** To write a file and read its lines.

```meem
import fs
try fs.write_file("list.txt", "bread\nmilk\n")
for item in try fs.read_lines("list.txt"):
    print("- ", item)
```

```output
- bread
- milk
```



**Common mistakes:** forgetting `try` or `iferr` with a function that can fail (a compile error that says what to write); and `try` at the top level ends the program with code 3 if it fails.

**Reference:** [fs.md](../stdlib/fs.md)

## 13. Memory for beginners

**Goal:** To know that what is allocated returns at exit, and when to write `closure free` in long loops.

```meem
for i in range(0, 3):
    n = "line " + str(i)
    closure free(n)
    print(n)
```

```output
line 0
line 1
line 2
```


Three rules are enough for a beginner:

1. What you build (a string with `+` or `str(...)`, a list, a map) stays until the end of the program if you do not free it, then all of it returns at exit. In
   a short program that does no harm.
2. A string you build **and assign to a variable inside a long loop**: free it with `closure free(name)` right after you make it, so it returns at the end of every turn.
3. A string you build **and do not assign** to a variable, but pass straight to `print`, `len` or a comparison, returns by itself after it is used (since 0.8.0):
   `print("line " + str(i))` needs no `free`.

To see what is left, run the program with `--debug-mem`: at its end it prints every line that allocated and did not free, with its blocks and size, the largest first. This
program builds a thousand strings in a loop with no `free`:

```
a = "x"
for i in range(0, 1000):
    n = "line " + str(z)
```

And what `meem program.me --debug-mem` prints at its end:

```
[memory] note: blocks not freed from default: 1000 (26890 bytes), returned to the system at exit
  line 3: 1000 blocks, 26890 bytes
  hint: a repeated allocation on one line (a loop, most likely) is returned with  closure free(...)  right after it is made, or with an arena for the stage
```

**Common mistakes:** forgetting to free in a long loop raises the peak memory (`--debug-mem` reveals it by line). And freeing a string and then using it
afterwards: `--debug-mem` catches it as a runtime error.

**Reference:** [08-memory.md](../language/08-memory.md)

## After the course

The low-level layer (`danger`, slices, `extern`) is not for beginners: [../language/09-low-level.md](../language/09-low-level.md)
and [../language/10-ffi.md](../language/10-ffi.md).
