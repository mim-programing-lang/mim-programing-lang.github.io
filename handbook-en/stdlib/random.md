# The module `random`

**Generated** from the doc comments in `stdlib/random.me` (`meem --list-module random --json`). It is imported with `import random`
and its functions are called as `random.fn(...)`. The longer explanation and its examples are in `stdlib.md` in the compiler repository.

## `seed`

**Signature:** `seed(n i64)` ← `void`

Fixes the generator's seed: what is drawn after it is one known sequence for that seed. Call it
once at the start of the program for results that repeat.
usage: seed(42)

```meem
import random
random.seed(42)
a = random.randint(1, 100)
random.seed(42)
b = random.randint(1, 100)
print(a == b)
```

```output
true
```

## `randint`

**Signature:** `randint(from_ i64, to i64)` ← `i64`

A random integer between `from_` and `to`, **both included**, each value equally likely.
`from_` greater than `to` is a runtime error.
(Unlike range(from_, to), which excludes its end: for a random index in a list write
randint(0, len(items) - 1).)

```meem
import random
print(random.randint(5, 5))
```

```output
5
```

## `float`

**Signature:** `float()` ← `f64`

A random fraction greater than or equal to 0 and less than 1, with the full precision of the
fraction (53 bits).

```meem
import random
print(random.float() < 1.0)
```

```output
true
```
