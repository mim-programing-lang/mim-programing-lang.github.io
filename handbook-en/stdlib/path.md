# The module `path`

**Generated** from the doc comments in `stdlib/path.me` (`meem --list-module path --json`). It is imported with `import path`
and its functions are called as `path.fn(...)`. The longer explanation and its examples are in `stdlib.md` in the compiler repository.

## `join`

**Signature:** `join(first str, second str, a allocator)` ← `str`

The two paths joined by one separator: a "/" between them unless the first already ends in one.
A second path that is absolute (starts with "/") is returned on its own, and an empty first path
returns the second. The text comes from the allocator `a` if passed, otherwise from the default.

The last allocator argument is optional: when it is left out, the default one is used.

```meem
import path
print(path.join("data", "log.txt"))
```

```output
data/log.txt
```

```meem
import path
print(path.join("data/", "log.txt"))
```

```output
data/log.txt
```

```meem
import path
print(path.join("data", "/tmp/x"))
```

```output
/tmp/x
```

## `file_name`

**Signature:** `file_name(p str)` ← `str?`

The last part of the path, after the last "/": the whole path when it holds no separator, and nil
when it ends in one (since 0.12.0; it used to be the empty string).

```meem
import path
print(path.file_name("data/2026/log.txt") iferr "")
```

```output
log.txt
```

```meem
import path
print(path.file_name("log.txt") iferr "")
```

```output
log.txt
```

```meem
import path
print(path.file_name("data/") == nil)
```

```output
true
```

## `dir_name`

**Signature:** `dir_name(p str)` ← `str?`

The directory: what comes before the last "/", nil when the path holds no separator (since
0.12.0; it used to be the empty string), and "/" for a path at the root.

```meem
import path
print(path.dir_name("data/2026/log.txt") iferr "")
```

```output
data/2026
```

```meem
import path
print(path.dir_name("/log.txt") iferr "")
```

```output
/
```

```meem
import path
print(path.dir_name("log.txt") == nil)
```

```output
true
```

## `extension`

**Signature:** `extension(p str)` ← `str?`

The file name's extension with its dot: from the last "." in the last part; nil when that part
holds no dot, or the dot is its first character (a hidden file such as .bashrc), or the path ends
in a separator (since 0.12.0; it used to be the empty string).

```meem
import path
print(path.extension("images/trip.png") iferr "")
```

```output
.png
```

```meem
import path
print(path.extension("backup.tar.gz") iferr "")
```

```output
.gz
```

```meem
import path
print(path.extension(".bashrc") == nil)
```

```output
true
```
