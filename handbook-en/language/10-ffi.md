# Calling C (FFI)

**The rule.** `extern "library" func name(param c_type, ...) c_type as "c_name"` at the top level declares a function from a C library;
with no library it comes from the C library itself. The types in the signature are C types (their table is in [01-lexicon.md](01-lexicon.md)). The symbol is checked before
running: a missing one is a compile error with code 2. `--no-ffi` forbids `extern` in the user's program (not in the standard library). The details are in
`stdlib-design.md` and `low-level.md` in the compiler repository.

- `str` is passed null-terminated; a string returned by C is copied (`owned_str`: copied, then the original is freed with `free`). A `str` is never NULL: C returning
  NULL is a runtime error (`E0443`); `str?` (since 0.11.0, instead of `str_or_nil`) accepts NULL as a parameter and as a return value, and is nil then.
- Sized numbers: a value outside the range of `i32` is a runtime error at the call.
- Since 0.7.0: `cstruct` (C layout, `size_of` matches `sizeof`) and `pointer[cstruct]` in a signature, `c_str` (a `char *`
  with no copy, with `c_str(n[, m])` and `from_c_str(p)`), and a Meem function passed by name to C (a callback).
- **Threads through `extern`** (`pthread_create`, `thrd_create`) work in a direct run and built (since 0.12.0), but the runtime state is not
  thread-safe and a data race is undefined behaviour: what is allowed and what is not is in `memory-safety.md` section 6 in the compiler repository.

```meem
extern "m" func sqrt(x f64) f64 as "sqrt"
extern func length_c(n str) u64 as "strlen"
cstruct head:
    kind u8
    len i32
print(sqrt(2.0), " ", length_c("Meem"), " ", size_of(head))
```

```output
1.4142135623730951 6 8
```


**The opaque handle** (since 0.14.0): `cstruct name` with no colon and no fields is an opaque C type (like `struct FILE;` in C), used only as `pointer[name]`, so a file handle and a window handle are two types that do not mix; by value, with `deref` or with `size_of` it is error `E0478`.

```meem
cstruct file_c
extern func open(path str, mode str) pointer[file_c] as "fopen"
extern func close(m pointer[file_c]) i32 as "fclose"
m = open("/etc/hostname", "r")
if m != nil:
    print(close(m))
```

```output
0
```


**A struct is not passed to C by value** (since 0.14.0 an error with its own message, `E0477`, not a silent wrong result): the compiler does not yet write the ABI rules for passing a struct by value; pass a pointer, or write a small wrapper in C.

```meem
cstruct pair:
    a i32
    b i32
extern func divide_c(a i32, b i32) pair as "div"
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0477] line 4:37 - the struct 'pair' by value in the return type of the extern function 'section_c': Meem does not pass structs to C by value
   4 | extern func divide_c(a i32, b i32) pair as "div"
     |                                     ^~~~
  hint: pass a pointer to it: pointer[pair], with a C layout (cstruct). And if a C function takes it or returns it by value, write it a small wrapper in C that takes a pointer and writes into it.
```


**Known limits.** No variadic functions (`printf`). Lists, maps, structs and tuples are not passed by value. `long` in C corresponds to `i64` on Linux x86-64 only (on Windows `long` is 4 bytes: `i32`). A Meem function is passed to
C by its name, not through a variable. C code that keeps a string pointer after it returns is the declaration writer's responsibility.

**Possible errors.**

```meem
extern "m" func odd(x f64) f64 as "no_such_function_xyz"
print(odd(1.0))
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[codegen error E0416] line 1:1 - the symbol 'no_such_function_xyz' is not in the library 'm' and not in the C library (the extern declaration of 'odd')
   1 | extern "m" func odd(x f64) f64 as "no_such_function_xyz"
     | ^~~~~~
  hint: check the C function's name after 'as', and the library's name after 'extern'.
```

