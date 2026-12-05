# The module `collections`

**Generated** from the doc comments in `stdlib/collections.me` (`meem --list-module collections --json`). It is imported with `import collections`
and its functions are called as `collections.fn(...)`. The longer explanation and its examples are in `stdlib.md` in the compiler repository.

## `stack_of`

**Signature:** `stack_of(items list[T])` ← `Stack[T]`

A stack from items (and for an empty one pass an empty list with its type written:
`items list[i64] = []`).
The item type is inferred from the list, so it is not written explicitly.

```meem
import collections
print(stack_len(stack_of([1, 2, 3])))
```

```output
3
```

## `queue_of`

**Signature:** `queue_of(items list[T])` ← `Queue[T]`

A queue from items, the first of them the front of the queue.

```meem
import collections
print(queue_len(queue_of([1, 2])))
```

```output
2
```

## `set_of`

**Signature:** `set_of(items list[T])` ← `Set[T]`

A set from the items of a list (a repeat is merged). It requires that T implement Hashable.

```meem
import collections
print(set_len(set_of([3, 1, 3])))
```

```output
2
```

## `push`

**Signature:** `push(s pointer[Stack[T]], item T)` ← `void`

Puts `item` on top of the stack.
usage: s = new(stack_of([1]))  then  push(s, 2)  and its top becomes 2

## `pop`

**Signature:** `pop(s pointer[Stack[T]])` ← `T?`

Takes the top of the stack and returns it, or nil when the stack is empty.
usage: s = new(stack_of([1, 2]))  then  pop(s) iferr -1  gives 2

## `top`

**Signature:** `top(s Stack[T])` ← `T?`

The top of the stack without taking it, or nil.

```meem
import collections
print(collections.top(stack_of([1, 2, 3])) iferr -1)
```

```output
3
```

## `stack_len`

**Signature:** `stack_len(s Stack[T])` ← `i64`

How many items the stack holds.

```meem
import collections
print(collections.stack_len(stack_of([5])))
```

```output
1
```

## `free_stack`

**Signature:** `free_stack(s Stack[T])` ← `void`

Returns the stack's memory to the default allocator: it frees the list of items, so the stack is
not used after it.
usage: s = stack_of([1, 2])  then  free_stack(s)  (and for one from `new`: free_stack(deref(s)) then free(s))

## `push_back`

**Signature:** `push_back(q pointer[Queue[T]], item T)` ← `void`

Puts `item` at the back of the queue.
usage: q = new(queue_of([1]))  then  push_back(q, 2)  and its back becomes 2

## `pop_front`

**Signature:** `pop_front(q pointer[Queue[T]])` ← `T?`

Takes the front of the queue and returns it, or nil when the queue is empty.
usage: q = new(queue_of([1, 2]))  then  pop_front(q) iferr -1  gives 1

## `queue_len`

**Signature:** `queue_len(q Queue[T])` ← `i64`

How many items the queue holds.

```meem
import collections
print(collections.queue_len(queue_of([5, 6])))
```

```output
2
```

## `free_queue`

**Signature:** `free_queue(q Queue[T])` ← `void`

Returns the queue's memory to the default allocator: it frees the list of items, so the queue is
not used after it.
usage: q = queue_of([1, 2])  then  free_queue(q)

## `set_add`

**Signature:** `set_add(s pointer[Set[T]], item T)` ← `void`

Adds `item` to the set (what is already there is not repeated).
usage: s = new(set_of([1]))  then  set_add(s, 2)  and its length becomes 2

## `set_has`

**Signature:** `set_has(s Set[T], item T)` ← `bool`

Is `item` in the set?

```meem
import collections
print(collections.set_has(set_of([1, 2]), 2))
```

```output
true
```

## `set_remove`

**Signature:** `set_remove(s pointer[Set[T]], item T)` ← `bool`

Removes `item` if it is there; returns whether it was.
usage: s = new(set_of([1]))  then  set_remove(s, 1)  gives true

## `set_len`

**Signature:** `set_len(s Set[T])` ← `i64`

How many items the set holds.

```meem
import collections
print(collections.set_len(set_of([1, 1])))
```

```output
1
```

## `free_set`

**Signature:** `free_set(s Set[T])` ← `void`

Returns the set's memory to the default allocator: it frees its table, so the set is not used
after it.
usage: s = set_of([1, 2])  then  free_set(s)

## `Stack` (struct)

`items list[T]`

Stack: last in, first out. Its items are a list, and its last item is the top of the stack.

## `Queue` (struct)

`items list[T]`

Queue: first in, first out. It is taken from the front with pop_front.

## `Set` (struct)

`table map[T, bool]`

Set: membership without repetition, over map[T, bool], so T's hash and equality are the map's.
