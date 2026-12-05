# Modules

**The rule.** `import name` at the top of the file brings in a standard module or `name.me` next to the file, `import "path/file"` a file by a relative
path, and `as` gives it another name. What is in the module is used qualified, `module.fn(...)`, or by its name alone if it does not clash.
`private` before a function, a struct or a constant hides it from whoever imports it. The standard modules: [../stdlib/README.md](../stdlib/README.md);
the search and initialisation rules are in `stdlib-design.md` in the compiler repository.

```meem
import math
import random as z
z.seed(7)
print(math.sqrt(16.0), " ", math.gcd(12, 18), " ", z.randint(1, 1))
```

```output
4.0 6 1
```


**Known limits.** A module is initialised once, in dependency order. No circular imports. The handbook's examples are one file each; importing between
files is tested in `tests/programs/modules/` and `tests/programs/multi/` in the compiler repository.

**Possible errors.**

```meem
import no_such_module
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0167] line 1:1 - the module 'no_such_module' does not exist
   1 | import no_such_module
     | ^~~~~~
  note: it was looked for in: the standard library, no_such_module.me, libraries/no_such_module.me
  hint: check the file's name and that it sits beside this file.
```

