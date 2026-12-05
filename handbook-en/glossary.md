# Glossary

The terms the handbook uses, as **the compiler's messages write them** (since 0.18.0 every message is English), and what they
mean in Meem. The keywords and types are listed by name in [language/01-lexicon.md](language/01-lexicon.md).

| Term | Meaning in Meem |
|---|---|
| compiler | `meem`: translates the program and runs it (`meem b.me`), or builds it into an executable (`meem build`) |
| direct run | Translating in memory and running at once |
| build | A standalone executable |
| compile error | Found before running; exit code 2 |
| runtime error | While running; exit code 3 |
| warning | Does not stop the program; becomes an error with `--strict`. A confirmed problem is a compile error, not a warning (since 0.17.0) |
| advisory warning | Stays a warning with `--strict` |
| removed form | An old form that became a compile error in 0.8.0; `--fix` writes its replacement |
| lexer / parser / semantic analyzer | The stages of translation, named in the messages |
| diagnostic | An error or a warning with its position; the output of `--check --json` is made of them |
| tools contract | What the JSON output and the exit codes promise to the editor and to tools |
| module | A `.me` file that is imported |
| standard library | The modules that come with the compiler |
| builtin | A function the compiler knows with no import |
| allocator | Where memory is allocated from and given back to |
| default allocator | What memory is allocated from when no allocator is named |
| arena | An allocator that gives back everything allocated from it at once, with `reset` |
| debug allocator | An allocator that reports leaks and misuse (`tracker`) |
| leak | Memory not freed before exit |
| free | Giving memory back to its allocator |
| defer | A statement postponed to the exit from the block (`closure`) |
| unsafe block | `danger:`: raw memory operations |
| slice | A pointer and a length, by value; it owns nothing |
| pointer | The address of a slot or a block |
| raw pointer | A `void *` from C |
| fixed-size type | `i32`, `byte`...: an integer of a set width, a full value type since 0.12.0 |
| view | A string on the bytes of another string, with no copying (`sub`, `trim`) |
| code point | The unit strings are counted in |
| FFI | Calling a C function with `extern` |
| callback | A Meem function that C calls |
| function pointer | A value of type `func(...) type` |
| C struct | `cstruct` |
| function instance | A copy of a generic function for particular argument types |
| generic type | A type with type parameters: `struct Pair[A, B]`, `enum Result[T]` (since 0.16.0) |
| type parameter | The name between `[` and `]` in a definition, standing for a type given when it is used |
| monomorphized instance | The type or function generated for one particular combination of types (`Pair[str,i64]`) |
| trait | A set of signatures a type implements by declaring `impl` (since 0.17.0) |
| constraint | `[T impl Trait]`: what a type parameter requires of the type it is given |
| derivation | `==` and `<` written by the compiler field by field when their functions are not written |
| tagged union | An enum whose members carry a payload (`Circle(radius f64)`, since 0.15.0) |
| LLVM | The compilation library the compiler generates machine code with (`--emit-ir` saves what it gives it) |
| IEEE-754 | The standard for representing floating-point numbers; `f64` in Meem is double precision on it (64 bits), and `f32` single precision |
| playground | Running a small program on the website |
