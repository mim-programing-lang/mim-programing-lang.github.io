# Builtins

**Generated** from `builtin_funcs.BUILTINS` by `scripts/gen_handbook.py`; never edited by hand. A builtin needs no import.
Every example is run in `tests/test_docs.py`. The errors listed for each builtin are the messages from its source (the catalog:
[../errors/catalog.md](../errors/catalog.md)).

## `alloc`

**Form:** `alloc(type, count[, allocator])`

allocates a block of adjacent zeroed items and returns a slice over it (indexing it is bounds-checked); from the allocator if passed and otherwise from the default, and it is freed with free(slice[, allocator])

```meem
sh = alloc(i32, 3)
sh[0] = 7
print(sh, " ", len(sh))
free(sh)
```

```output
[7, 0, 0] 3
```

## `alloc_raw`

**Form:** `alloc_raw(type, count[, allocator])`

allocates a block and returns a pointer to its start, whose indexing is not bounds-checked (inside danger); it is freed with free(pointer[, allocator])

```meem
danger:
    m = alloc_raw(i64, 2)
    m[1] = 5
    print(m[0] + m[1])
    free(m)
```

```output
5
```

## `append`

**Form:** `append(list, value)`

appends a value to the end of the list

**Its errors:**

- 'append' cannot be used with the map …
- 'append' only works with lists but the type '…' was found
- 'append' only works with lists but … is of type '…'
- an item cannot be appended to the array … because its size is fixed

```meem
q = [1]
append(q, 2)
print(q)
```

```output
[1, 2]
```

## `arena`

**Form:** `arena(parent)`

an allocator that takes blocks from its parent and allocates from them in sequence; reset(a) returns them all at once (free alone returns nothing)

```meem
arena = arena(default)
closure reset(arena)
q = split("a b c", " ", arena)
print(q)
```

```output
[a, b, c]
```

## `byte_at`

**Form:** `byte_at(text, index)`

the byte at that index (from 0) in the text, as a number from 0 to 255; outside the text is a runtime error

**Its errors:**

- the index %lld is out of bounds (the size is %lld)

```meem
print(byte_at("abc", 1))
```

```output
98
```

## `byte_len`

**Form:** `byte_len(text)`

how many bytes the text holds in UTF-8 (not how many characters, as len gives), at no cost

```meem
print(len("ميم"), " ", byte_len("ميم"))
```

```output
3 6
```

## `byte_slice`

**Form:** `byte_slice(text, start, end)   or   byte_slice(text, start)`

a part of the text by byte positions, a view with no allocation like sub; both ends must fall on a UTF-8 character boundary or it is a runtime error, so the text stays valid. What falls outside the text is clipped to its ends

```meem
print(byte_slice("ميم: 3", 0, 6))
```

```output
ميم
```

## `bytes`

**Form:** `bytes(text[, allocator])`

a copy of the text's bytes as a slice[byte] (for binary writing, the network and C); it is freed with free(s[, allocator])

The last allocator argument is optional (it is recognised by its type): what the builtin builds is allocated from it, and otherwise from the default one.

```meem
sh = bytes("ab")
print(sh)
free(sh)
```

```output
[97, 98]
```

## `c_str`

**Form:** `c_str(text[, allocator])`

a copy of the text ending in a zero for C functions (char *, the type c_str), allocated from the allocator if passed and otherwise from the default; it is freed with free(s[, allocator])

The last allocator argument is optional (it is recognised by its type): what the builtin builds is allocated from it, and otherwise from the default one.

**Its errors:**

- 'c_str' on a str whose value is nil (was it freed with free?)
- 'c_str' takes a str but '…' was found

```meem
e = c_str("ميم")
danger:
    print(from_c_str(e), " ", e[0])
free(e)
```

```output
ميم 217
```

## `cause`

**Form:** `cause(e)`

the earlier error that caused this one (after "from" when it was made), or nil

(no example yet)

## `chunk`

**Form:** `chunk(slice, from, to)`

a part of a slice: from the index `from` up to but not including `to`, over the same memory (bounds-checked)

**Its errors:**

- 'piece' takes a slice but '…' was found
- a piece's two bounds are integers, not '…'
- the piece from %lld to %lld is outside the slice (its length is %lld)

```meem
sh = alloc(i64, 5)
sh[3] = 3
print(chunk(sh, 2, 4))
free(sh)
```

```output
[0, 3]
```

## `concat`

**Form:** `concat(part, part, ...[, allocator])`

builds a new string from single values (strings, integers, fractions, booleans and characters) as '+' joins them, from the allocator if passed and otherwise from the default (0.7.0)

The last allocator argument is optional (it is recognised by its type): what the builtin builds is allocated from it, and otherwise from the default one.

**Its errors:**

- argument number … to 'concat' is of type '…' and is not joined into a str

```meem
n = concat("x = ", 3, ", y = ", 4.5)
print(n)
```

```output
x = 3, y = 4.5
```

## `contains`

**Form:** `contains(text, part)   or   contains(list, value)   or   contains(map, key)`

does the part appear in the text, or the value in the list, or the key in the map (as has)?

```meem
print(contains("Meem", "e"), " ", contains([1, 2], 3), " ", contains({"a": 1}, "a"))
```

```output
true false true
```

## `convert`

**Form:** `convert(value, type)`

Other spellings of the name: `convert`

reinterprets a pointer or a slice as another type: pointer[A] to pointer[B] or raw_pointer, slice[A] to slice[B] (inside danger)

**Its errors:**

- cast: the slice's size of %lld bytes does not divide by the new item's size %lld
- no cast from '…' to '…'

```meem
danger:
    m = alloc_raw(u8, 8)
    m[0] = 1
    z = convert(m, pointer[i64])
    print(z[0])
    free(m)
```

```output
1
```

## `copy`

**Form:** `copy(value[, allocator])`

an independent deep copy of a list, a map, a struct or an array (with every container inside it), or a copy of a str (since 0.13.0), from the allocator if passed and otherwise from the default; strings inside containers are shared, not copied

The last allocator argument is optional (it is recognised by its type): what the builtin builds is allocated from it, and otherwise from the default one.

**Its errors:**

- 'copy' does not work with the type '…'
- 'copy' works with lists, maps, structs, arrays and strings but the type '…' was found

```meem
a = [[1], [2]]
b = copy(a)
append(b[0], 9)
print(a, " ", b)
```

```output
[[1], [2]] [[1, 9], [2]]
```

## `deref`

**Form:** `deref(pointer)`

the slot the pointer points at: it is read and assigned to (deref(p) = value)

```meem
m = new("text")
print(deref(m))
free(m)
```

```output
text
```

## `ends_with`

**Form:** `ends_with(text, suffix)`

does the text end with the suffix? (an empty suffix: true)

```meem
print(ends_with("file.txt", ".txt"), " ", ends_with("file.txt", ".me"))
```

```output
true false
```

## `eof`

**Form:** `eof()`

has standard input ended (so read_line has no further line to read)?

```meem
lines = 0
while true:
    if eof():
        stop
    x = read_line()
    lines += 1
print("lines: ", lines)
```

```output
lines: 0
```

## `errno`

**Form:** `errno(e)`

the system error number (errno) carried by the error, or 0

(no example yet)

## `error_name`

**Form:** `error_name(e)`

the error's name alone as text (without its message and cause), with no allocation: for a map key or a comparison

(no example yet)

## `f32`

**Form:** `f32(value)`

the value in the type 'f32': widening never fails, narrowing outside the range is a runtime error, and inside unchecked it wraps; and a fraction to an integer needs a named rounding (math.trunc ...)

```meem
print(f32(0.1))
```

```output
0.1
```

## `f64`

**Form:** `f64(value)`

the value in the type 'f64': widening never fails, narrowing outside the range is a runtime error, and inside unchecked it wraps; and a fraction to an integer needs a named rounding (math.trunc ...)

(no example yet)

## `find`

**Form:** `find(text, part)   or   find(list, value)`

the index of the part's first occurrence in the text (counted in characters, from 0), or the index of the first item equal to the value in the list; nil when it is not there (i64? since 0.11.0, it used to be -1)

```meem
print(find("hello world", "wor"), " ", find([5, 7, 9], 9), " ", find([1], 4))
```

```output
6 2 nil
```

## `find_byte`

**Form:** `find_byte(text, part)   or   find_byte(text, part, from)`

the index of the part's first occurrence in the text in bytes (from the index `from` if passed), or nil when it is not there

```meem
print(find_byte("ميم: 3", ":"), " ", find_byte("ميم", "x"))
```

```output
6 nil
```

## `fixed_buffer`

**Form:** `fixed_buffer(byte_slice)`

an allocator that allocates in sequence from the bytes of a given slice, with no system call; allocating from it after it fills is a runtime error (or error.OutOfMemory with try_alloc). free on it returns nothing

**Its errors:**

- 'fixed_buffer' takes a slice[byte], not '…'

```meem
danger:
    raw = alloc(byte, 256)
    m = fixed_buffer(raw)
    e = new(7, m)
    print(deref(e))
    reset(m)
    free(raw)
```

```output
7
```

## `free`

**Form:** `free(pointer[, allocator])`

frees the slot the pointer points at and makes the pointer nil (with the allocator that allocated it; if left out, the default)

**Its errors:**

- the constant '…' cannot be freed: 'free' makes the pointer nil, which changes the constant

```meem
m = new(1)
free(m)
print(m == nil)
```

```output
true
```

## `from_c_str`

**Form:** `from_c_str(s)`

a str viewing the bytes of a c_str with no copy, its length up to the first zero (inside danger); it stays valid as long as the memory does. A c_str whose value is nil gives nil (str? since 0.11.0)

**Its errors:**

- 'from_c_str' takes a c_str (pointer[u8]) but '…' was found

```meem
e = c_str("C")
danger:
    print(len(from_c_str(e)))
free(e)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0440] line 3:15 - argument number 1 to 'len' is of type 'str?' and may be nil
   3 |     print(len(from_c_str(e)))
     |               ^
  hint: the value may be nil: check it first with  if x != nil:  (inside the block it has its own type), or give a fallback  x iferr value
```

## `has`

**Form:** `has(map, key)`

is the key in the map?

```meem
q = {"a": 1}
print(has(q, "a"), " ", has(q, "b"))
```

```output
true false
```

## `i16`

**Form:** `i16(value)`

the value in the type 'i16': widening never fails, narrowing outside the range is a runtime error, and inside unchecked it wraps; and a fraction to an integer needs a named rounding (math.trunc ...)

```meem
print(i16(-30000))
```

```output
-30000
```

## `i32`

**Form:** `i32(value)`

the value in the type 'i32': widening never fails, narrowing outside the range is a runtime error, and inside unchecked it wraps; and a fraction to an integer needs a named rounding (math.trunc ...)

```meem
print(i32(2000000000))
```

```output
2000000000
```

## `i64`

**Form:** `i64(value)`

the value in the type 'i64': widening never fails, narrowing outside the range is a runtime error, and inside unchecked it wraps; and a fraction to an integer needs a named rounding (math.trunc ...)

(no example yet)

## `i8`

**Form:** `i8(value)`

the value in the type 'i8': widening never fails, narrowing outside the range is a runtime error, and inside unchecked it wraps; and a fraction to an integer needs a named rounding (math.trunc ...)

```meem
print(i8(100), " ", u8(255))
```

```output
100 255
```

## `insert`

**Form:** `insert(list, index, value)`

inserts the value before the item at that index (0 to the list's length; the length means at its end, as append does)

**Its errors:**

- the insert position %lld is outside the list (0 to %lld)

```meem
q = [1, 3]
insert(q, 1, 2)
insert(q, 3, 4)
print(q)
```

```output
[1, 2, 3, 4]
```

## `join`

**Form:** `join(strings, separator[, allocator])`

joins a list of strings into one string with the separator between them

The last allocator argument is optional (it is recognised by its type): what the builtin builds is allocated from it, and otherwise from the default one.

**Its errors:**

- argument number 1 to 'join' must be a list of strings but the type '…' was found

```meem
print(join(["a", "b", "c"], " - "))
```

```output
a - b - c
```

## `keys`

**Form:** `keys(map[, allocator])`

a new list of the map's keys in insertion order, from the allocator (if left out, the default); string keys are copies

The last allocator argument is optional (it is recognised by its type): what the builtin builds is allocated from it, and otherwise from the default one.

```meem
q = {"a": 1, "b": 2}
print(keys(q))
```

```output
[a, b]
```

## `len`

**Form:** `len(collection)`

how many items a list, an array or a map holds, or how many characters a str holds

**Its errors:**

- 'len' does not work with the type '…'
- 'len' only works with lists, arrays, maps and strings but the type '…' was found

```meem
print(len("hello"), " ", len([1, 2, 3]), " ", len({"a": 1}))
```

```output
5 3 1
```

## `list_of`

**Form:** `list_of(list, allocator)`

a new list from the allocator with the same items as the list (a one-level copy: the containers and strings in it are shared); it grows from its allocator and is freed with free (0.7.0)

The last allocator argument is optional (it is recognised by its type): what the builtin builds is allocated from it, and otherwise from the default one.

**Its errors:**

- 'list_of' takes a list, not '…'

```meem
arena = arena(default)
q = list_of([1, 2, 3], arena)
print(q)
reset(arena)
```

```output
[1, 2, 3]
```

## `lower`

**Form:** `lower(text[, allocator])`

turns Latin letters into lower case

The last allocator argument is optional (it is recognised by its type): what the builtin builds is allocated from it, and otherwise from the default one.

```meem
print(lower("MEEM ميم"))
```

```output
meem ميم
```

## `message`

**Form:** `message(e[, allocator])`

a copy of the error's message (what followed 'with' when it was made) as text from the allocator, or nil when it has no message or its context was overwritten (since 0.12.0; it used to be an empty string). An empty message is nil too

The last allocator argument is optional (it is recognised by its type): what the builtin builds is allocated from it, and otherwise from the default one.

(no example yet)

## `new`

**Form:** `new(value[, allocator])`

allocates a new slot on the heap holding the value and returns a pointer to it (from the allocator if passed, otherwise from the default)

```meem
m = new(41)
print(deref(m) + 1)
free(m)
```

```output
42
```

## `panic`

**Form:** `panic(message)`

ends the program with a runtime error (exit code 3) and its message: for a programmer's mistake that cannot be carried on from

```meem
print("before")
panic("stop here")
```

```error
exit code: 3
--- stdout ---
before
--- stderr ---
[runtime error] line 2:1 - stop here
  panic("stop here")
```

## `parse`

**Form:** `parse(text, type)`

reads the text as a number of the written type (i64, u8, f64...): !type, with error.InvalidFormat for text that is not a number, and error.OutOfRange for a number that does not fit in it

**Its errors:**

- 'parse' reads a number of the numeric types, not '…'
- 'parse' reads text, not '…'

```meem
print((parse("42", i64) iferr 0) + 1, " ", parse("x", i64) iferr -1, " ", parse("300", byte) iferr 0, " ", parse("2.5", f64) iferr 0.0)
```

```output
43 -1 0 2.5
```

## `print`

**Form:** `print(value, value, ...)`

prints the values one after another with no separator, then a newline

```meem
print("x = ", 3, " ", [1, 2], " ", true)
```

```output
x = 3 [1, 2] true
```

## `range`

**Form:** `for i in range(end):   or   range(start, end)   or   range(start, end, step)`

consecutive numbers for a for loop, from start up to but not including end

**Its errors:**

- 'range' is only used in the head of a 'for' loop
- the bounds of 'range' must be integers but the type '…' was found
- the step of 'range' cannot be zero

```meem
for z in range(0, 3):
    print(z)
```

```output
0
1
2
```

## `raw_slice`

**Form:** `raw_slice(raw_pointer, type, length)`

a slice over memory that came from a C library (inside danger; the length is the writer's responsibility)

**Its errors:**

- 'raw_slice' takes a raw_pointer but '…' was found
- raw_slice: a negative length, or a nil pointer with the length %lld

```meem
extern func copy(n str) raw_pointer as "strdup"
extern func ahrr_c(m raw_pointer) void as "free"
raw = copy("abc")
danger:
    sh = raw_slice(raw, byte, 3)
    print(sh)
ahrr_c(raw)
```

```output
[97, 98, 99]
```

## `read_line`

**Form:** `read_line()   or   read_line("message", value, ...)`

Other spellings of the name: `read_line`

reads a line from the user's input (after showing an optional message); nil at the end of the input (str? since 0.11.0, it used to be an empty string indistinguishable from an empty line)

The last allocator argument is optional (it is recognised by its type): what the builtin builds is allocated from it, and otherwise from the default one.

**Its errors:**

- argument number … to '…' is of type '…' and cannot be put in a message

```meem
x = read_line()
print("[", x, "]")
```

```output
[nil]
```

## `remove`

**Form:** `remove(map, key)   or   remove(list, index)`

removes a key from the map and returns its value (since 0.13.0; a runtime error when it is not there, and the value is yours: free it if it is a string or a container you do not need), or the item at that index from the list (outside it is a runtime error)

```meem
q = {"a": 1, "b": 2}
remove(q, "a")
l = [10, 20, 30]
remove(l, 1)
print(q, " ", l)
```

```output
{b: 2} [10, 30]
```

## `replace`

**Form:** `replace(text, old, new[, allocator])`

replaces every occurrence of the old text with the new one

The last allocator argument is optional (it is recognised by its type): what the builtin builds is allocated from it, and otherwise from the default one.

**Its errors:**

- the text to replace in 'replace' cannot be empty

```meem
print(replace("cat and cat", "cat", "dog"))
```

```output
dog and dog
```

## `reset`

**Form:** `reset(allocator)`

ends an arena (returning all of its blocks to its parent) or a tracker (reporting whatever was not freed); the allocator is not used afterwards

**Its errors:**

- system and default are not reset: 'reset' is for an arena and a tracker
- the allocator was already ended with 'reset'

```meem
arena = arena(default)
q = list_of([1, 2], arena)
print(len(q))
reset(arena)
```

```output
2
```

## `reverse`

**Form:** `reverse(list)`

reverses the order of the list's items in place

```meem
q = [1, 2, 3]
reverse(q)
print(q)
```

```output
[3, 2, 1]
```

## `size_of`

**Form:** `size_of(type)`

how many bytes one item of this type takes in a block or a slice

```meem
print(size_of(i64), " ", size_of(i32), " ", size_of(byte))
```

```output
8 4 1
```

## `slice`

**Form:** `slice(pointer, length)`

a slice over a block: a pointer and a length that do not own the block; indexing it is bounds-checked (made inside danger)

**Its errors:**

- 'slice' takes a pointer to a block but '…' was found
- a slice's length is an integer, not '…'
- the slice is longer than its block: its length is %lld items and the block is %lld bytes
- the slice's length %lld is negative

```meem
danger:
    m = alloc_raw(i64, 3)
    sh = slice(m, 3)
    sh[2] = 9
    print(sh)
    free(m)
```

```output
[0, 0, 9]
```

## `sort`

**Form:** `sort(list)`

sorts a list of integers, fractions or strings in place, ascending. A not-a-number fraction goes last; strings go by code point (not Arabic dictionary order)

**Its errors:**

- 'sort' on a list whose items are '…' is not supported

```meem
q = [3, 1, 2]
sort(q)
n = ["b", "a"]
sort(n)
print(q, " ", n)
```

```output
[1, 2, 3] [a, b]
```

## `sort_by`

**Form:** `sort_by(list, before)`

sorts the list in place with a comparator: before(a, b) is true when a comes before b. A stable sort (equals keep their order), and for any item type (since 0.8.0)

**Its errors:**

- the comparator of 'sort_by' is of type '…' but '…' was found

```meem
struct person:
    name str
    age i64
func min(a person, b person) bool:
    return a.age < b.age
n = [person("Ali", 30), person("Mona", 25), person("Sara", 30)]
sort_by(n, min)
for sh in n:
    print(sh.name, " ", sh.age)
```

```output
Mona 25
Ali 30
Sara 30
```

## `split`

**Form:** `split(text, separator[, allocator])`

splits the text at every occurrence of the separator into a list of strings

The last allocator argument is optional (it is recognised by its type): what the builtin builds is allocated from it, and otherwise from the default one.

**Its errors:**

- the separator of 'split' cannot be an empty string

```meem
print(split("a,b,,c", ","))
```

```output
[a, b, , c]
```

## `starts_with`

**Form:** `starts_with(text, prefix)`

does the text start with the prefix? (an empty prefix: true)

```meem
print(starts_with("hello", "he"), " ", starts_with("hello", "llo"))
```

```output
true false
```

## `str`

**Form:** `str(value[, allocator])`

turns one single value (i64 and its siblings, f64, bool, char, nil) into text; a str stays as it is

The last allocator argument is optional (it is recognised by its type): what the builtin builds is allocated from it, and otherwise from the default one.

**Its errors:**

- cannot convert … into a str

```meem
print(str(12) + str(0.5) + str(true))
```

```output
120.5true
```

## `str_from_bytes`

**Form:** `str_from_bytes(slice[, allocator])`

an independent str from the bytes of a slice[byte] after a UTF-8 check; NotText when they are not UTF-8 or hold a zero byte. The caller owns it and frees it with free

The last allocator argument is optional (it is recognised by its type): what the builtin builds is allocated from it, and otherwise from the default one.

**Its errors:**

- 'str_from_bytes' takes a slice[byte], not '…'

```meem
sh = bytes("ميم")
print(str_from_bytes(sh) iferr "?")
free(sh)
```

```output
ميم
```

## `sub`

**Form:** `sub(text, start, end)   or   sub(text, start)`

a part of the text (counted in characters) as a view over its own bytes, with no allocation and no copy (0.7.0); it lives as long as the original text does, and is never freed

```meem
n = "hello world"
print(sub(n, 6), "|", sub(n, 0, 5))
```

```output
world|hello
```

## `substr`

**Form:** `substr(text, start, end[, allocator])   or   substr(text, start)`

a part of the text from start up to but not including end (counted in characters)

The last allocator argument is optional (it is recognised by its type): what the builtin builds is allocated from it, and otherwise from the default one.

```meem
print(substr("hello world", 0, 5), "|", substr("hello", 2))
```

```output
hello|llo
```

## `tracker`

**Form:** `tracker(parent)`

an allocator that wraps its parent and records every block: it catches a double free and a free with another allocator, and reports whatever was not freed at reset or at the end of the program

```meem
k = tracker(default)
m = new(1, k)
free(m, k)
reset(k)
print("no leak")
```

```output
no leak
```

## `trim`

**Form:** `trim(text)`

the text without the spaces at its start and end (space, \t, \n, \r, \v, \f), as a view over its own bytes with no allocation (like sub)

```meem
print("[", trim("  text  \n"), "]")
```

```output
[text]
```

## `try_alloc`

**Form:** `try_alloc(type, count[, allocator])`

like alloc, but it returns !slice: error.OutOfMemory when the allocation fails, instead of the runtime error

```meem
sh = try_alloc(i64, 4) iferr e:
    panic("out of memory")
print(len(sh))
free(sh)
```

```output
4
```

## `u16`

**Form:** `u16(value)`

the value in the type 'u16': widening never fails, narrowing outside the range is a runtime error, and inside unchecked it wraps; and a fraction to an integer needs a named rounding (math.trunc ...)

```meem
print(u16(65535))
```

```output
65535
```

## `u32`

**Form:** `u32(value)`

the value in the type 'u32': widening never fails, narrowing outside the range is a runtime error, and inside unchecked it wraps; and a fraction to an integer needs a named rounding (math.trunc ...)

```meem
print(u32(4000000000))
```

```output
4000000000
```

## `u64`

**Form:** `u64(value)`

the value in the type 'u64': widening never fails, narrowing outside the range is a runtime error, and inside unchecked it wraps; and a fraction to an integer needs a named rounding (math.trunc ...)

```meem
print(u64(9223372036854775807))
```

```output
9223372036854775807
```

## `u8`

**Form:** `u8(value)`

Other spellings of the name: `byte`

the value in the type 'u8': widening never fails, narrowing outside the range is a runtime error, and inside unchecked it wraps; and a fraction to an integer needs a named rounding (math.trunc ...)

```meem
danger:
    print(unchecked u8(256 + 7))
```

```output
7
```

## `upper`

**Form:** `upper(text[, allocator])`

turns Latin letters into upper case

The last allocator argument is optional (it is recognised by its type): what the builtin builds is allocated from it, and otherwise from the default one.

```meem
print(upper("Meem ميم"))
```

```output
MEEM ميم
```

## `values`

**Form:** `values(map[, allocator])`

a new list of the map's values in insertion order, from the allocator (if left out, the default); the values themselves are not copied (a list in the map is that same list)

The last allocator argument is optional (it is recognised by its type): what the builtin builds is allocated from it, and otherwise from the default one.

```meem
q = {"a": 1, "b": 2}
print(values(q))
```

```output
[1, 2]
```

## `wrapping`

**Form:** `wrapping(value, type)`

the value in the written integer type by cutting its bits (defined wrapping): wrapping(300, byte) is 44

**Its errors:**

- 'wrapping' converts an integer into an integer type

```meem
print(wrapping(300, byte), " ", wrapping(-1, u16))
```

```output
44 65535
```

## `wrapping_add`

**Form:** `wrapping_add(a, b)`

adds two integers with defined wrapping on overflow (two's complement at their type's width), with no runtime error

```meem
print(wrapping_add(i8(127), i8(1)), " ", wrapping_add(u8(250), 10))
```

```output
-128 4
```

## `wrapping_mul`

**Form:** `wrapping_mul(a, b)`

multiplies two integers with defined wrapping on overflow (two's complement at their type's width), with no runtime error

```meem
print(wrapping_mul(u8(16), 16), " ", wrapping_mul(i64(4611686018427387904), 2))
```

```output
0 -9223372036854775808
```

## `wrapping_sub`

**Form:** `wrapping_sub(a, b)`

subtracts two integers with defined wrapping on overflow (two's complement at their type's width), with no runtime error

```meem
print(wrapping_sub(u8(0), 1))
```

```output
255
```
