# Error handling

**The rule (since 0.7.0).** A function that can fail writes `!` before its return type (`!i64`, `!str`, `!void`), and returns `return error.name` when it fails.
A `!T` value is not used as a `T`: it is handled where it is, or it is a compile error that says what to write. The whole decision is in
`errors-design.md` in the compiler repository, and the migration in [../migration/errors.md](../migration/errors.md).

| Form | What it does |
|---|---|
| `try expression` | The successful result; on failure the current function leaves with the same error (and its closures run). At the top level: «unhandled error» with code 3 |
| `expression iferr value` | The result, or the value on failure (evaluated only on failure) |
| `expression iferr e:` then a block | The error is in `e`; the last line of every path is the fallback value, or `return`/`stop`/`skip` |
| `match e:` and `case error.name:` | Handling each error its own way; `case _` for the rest |
| `closure f() iferr e:` then a block, and `closure f() iferr _` | Clean-up that can fail (since 0.11.0): the block handles its failure and does not leave it (`E0454`), and `_` ignores it explicitly |
| `closure try f()` | In a `!T` function (since 0.11.0): the clean-up failing on a successful exit is the function's error, and the closures declared before it run as a failure path; on an exit with an error, the first error stays |
| `f() iferr _` | A statement on its own: the failure is ignored explicitly (`E0455` where a fallback is expected) |
| `err_closure statement` | Like `closure`, and only runs if the function leaves with an error; in one stack with them, in reverse order of declaration |
| `errors:` then names | The program's errors, on top of the standard set (`NotFound` `PermissionDenied` `AlreadyExists` `NotAFile` `NotADirectory` `NotText` `TooLarge` `InvalidFormat` `OutOfRange` `OutOfMemory` `SystemFailure`) |
| `return error.name from e with values...` | An error with context (since 0.11.0): `from` keeps the earlier error, and `with` builds a message from single values, like `print`'s arguments |
| `print(e)` and `str(e[, m])` | The whole error (since 0.11.0): `name: the message (system number n: its description) ← the cause ...`; with no context, the name alone |
| `error_name(e)`, `message(e[, m])`, `cause(e)`, `errno(e)` | The name alone, a copy of the message, the earlier error (`error?`), and `errno` or 0 |

```meem
errors:
    InsufficientBalance

func withdraw(balance i64, amount i64) !i64:
    if amount > balance:
        return error.InsufficientBalance
    return balance - amount

func withdraw_twice(balance i64, amount i64) !i64:
    err_closure print("the operation was cancelled")
    after_first = try withdraw(balance, amount)
    return try withdraw(after_first, amount)

print(withdraw_twice(100, 30) iferr -1)
rest = withdraw_twice(50, 30) iferr e:
    match e:
        case error.InsufficientBalance:
            print("the balance is not enough")
            0
        case _:
            print("another error: ", e)
            -1
print(rest)
n = parse("42", i64) iferr 0
print(n + 1, " ", parse("x", i64) iferr -1)
```

```output
40
the operation was cancelled
the balance is not enough
0
43 -1
```


**Runtime errors remain** (programming mistakes, code 3, not handled): an index outside the bounds, division by zero, overflow, a missing key, a full
stack, `i64(f64)` out of range, what the detector catches, and running out of memory except in `try_alloc`. **A runtime error runs neither `closure`
nor `err_closure`** (like `panic` in Zig): the program ends at once, so the temporary file that a `closure` would have deleted stays on disk
(`memory-safety.md` section 5 in the compiler repository). Clean-up that must happen needs an expected error (`!T`), not a programming mistake.

**Error context** (since 0.11.0). Errors from `fs` carry the path and the system error number, `parse()` the bad text (cut to 60
bytes), and `try_alloc` the count. The context sits in a fixed store of 64 errors that is never freed and never allocates: an error stored and then followed by 64 newer ones keeps its name
intact, and its context becomes «no longer available»; to keep it for good, copy `message(e, m)` at the time. A message is 256 bytes, cut on a character boundary.

```meem
import fs
errors:
    SettingsUnavailable

func load() !str:
    return fs.read_file("/no/such/settings.txt") iferr e:
        return error.SettingsUnavailable from e with "could not load"

n = load() iferr e:
    print(e)
    print(error_name(e), " | ", errno(cause(e) iferr e))
    ""
print(parse("three", i64) iferr 0)
```

```output
SettingsUnavailable: could not load ← NotFound: /no/such/settings.txt (system number 2: no file or directory by this name)
SettingsUnavailable | 2
0
```

**Error sets** (since 0.11.0). The compiler infers for every function the errors it may return (from `return error.name`, `try`, and «e» from
`iferr e:` narrowed by a `match` branch), and a `match` on «e» is checked against them:
- **The set is known:** every name in it is named, or there is a `case _` (`E0449`); a name it does not return is an error (`E0451`); and a `case _` after all the names is a note behind `--warn-unproven` (`E0452`, since 0.17.0)
  . `case _` is not needed when they are all named, even in a block that is expected to give a value.
- **The set is open** (an error from a parameter, a field or a function pointer): `case _` is required (`E0450`).
- **Written in the signature** (optional): `func f(...) !{NotFound, PermissionDenied} str:`, and an error inferred outside it is an error (`E0453`). It is what the
  caller sees.

```meem
errors:
    BadNumbers

func parse_number(n str) !{BadNumbers, InvalidFormat, OutOfRange} i64:
    if n == "":
        return error.BadNumbers
    return try parse(n, i64)

k = parse_number("x") iferr e:
    match e:
        case error.BadNumbers:
            0
        case error.InvalidFormat or error.OutOfRange:
            -1
print(k)
```

```output
-1
```

**An unhandled error** (since 0.11.0). The message `E0353` with the whole error, then «raised in» with the place of the first `return` that returned it (in every mode), then «then» for each
`try` that passed it on and each `return e` that returned it again (development mode: a direct run, and `build --debug`); 16 places, then «and n others»:

```
[runtime error E0353] line 13:1 - unhandled error: BadNumbers: the string is empty
  raised in: line 7 (c)
  then:      line 10 (b)
  then:      line 12 (a)
  then:      line 13
  try a("")
```

**Known limits.** `!T` is not stored in a variable or passed on (and it will not be: the owner's decision); a function pointer that returns `!T` is supported since 0.14.0;
and the set does not show in the signatures printed by `--list-module` yet.

**Possible errors.**

```meem
func half(n str) !i64:
    return try parse(n, i64) / 2
x = half("8")
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0399] line 3:5 - 'half(...)' is of type '!i64' (it may fail) and is not used as if it were 'i64'
   3 | x = half("8")
     |     ^~~~
  hint: handle the error where it is: try half(...) (which passes the error to the function's caller), or half(...) iferr fallback, or half(...) iferr e: then a block that handles "e"
```


```meem
func f() !i64:
    return 1
k = f() iferr e:
    print("failed")
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0204] line 3:9 - an 'iferr' block is expected to give a value of type 'i64'
   3 | k = f() iferr e:
     |         ^~~~~
  hint: make the last line of every path in the block the fallback value (or return or stop or skip). For example:  n = parse(some_text, i64) iferr e: print("not a number") 0
```

