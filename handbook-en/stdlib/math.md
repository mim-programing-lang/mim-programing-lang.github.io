# The module `math`

**Generated** from the doc comments in `stdlib/math.me` (`meem --list-module math --json`). It is imported with `import math`
and its functions are called as `math.fn(...)`. The longer explanation and its examples are in `stdlib.md` in the compiler repository.

## `sqrt`

**Signature:** `sqrt(x f64)` ← `f64`

The square root. A negative number: runtime error.

```meem
import math
print(math.sqrt(16.0))
```

```output
4.0
```

```meem
import math
print(math.sqrt(2))
```

```output
1.4142135623730951
```

## `pow`

**Signature:** `pow(base f64, exponent f64)` ← `f64`

The base raised to the power.

```meem
import math
print(math.pow(2, 10))
```

```output
1024.0
```

```meem
import math
print(math.pow(9, 0.5))
```

```output
3.0
```

## `abs`

**Signature:** `abs(x f64)` ← `f64`

The absolute value of a fraction.

```meem
import math
print(math.abs(-2.5))
```

```output
2.5
```

## `abs_int`

**Signature:** `abs_int(n i64)` ← `i64`

The absolute value of an integer. The smallest integer: runtime error (it has no positive twin).

```meem
import math
print(math.abs_int(-7))
```

```output
7
```

## `floor`

**Signature:** `floor(x f64)` ← `i64`

The largest integer that does not exceed x. Outside the integer range: runtime error.

```meem
import math
print(math.floor(2.7))
```

```output
2
```

```meem
import math
print(math.floor(-2.1))
```

```output
-3
```

## `ceil`

**Signature:** `ceil(x f64)` ← `i64`

The smallest integer not less than x. Outside the integer range: runtime error.

```meem
import math
print(math.ceil(2.1))
```

```output
3
```

```meem
import math
print(math.ceil(-2.7))
```

```output
-2
```

## `round`

**Signature:** `round(x f64)` ← `i64`

The nearest integer; a half goes away from zero. Outside the integer range: runtime error.

```meem
import math
print(math.round(2.5))
```

```output
3
```

```meem
import math
print(math.round(-2.5))
```

```output
-3
```

```meem
import math
print(math.round(2.4))
```

```output
2
```

## `trunc`

**Signature:** `trunc(x f64)` ← `i64`

The integer part of the fraction, dropping what is after the point (towards zero): it was
`count(x)` before 0.12.0. Outside the i64 range, or not a number: runtime error.

```meem
import math
print(math.trunc(3.9))
```

```output
3
```

```meem
import math
print(math.trunc(-3.9))
```

```output
-3
```

## `round_to`

**Signature:** `round_to(x f64, places i64)` ← `f64`

Rounds to a number of decimal places (0 to 15). Anything else: runtime error.

```meem
import math
print(math.round_to(3.14159, 2))
```

```output
3.14
```

```meem
import math
print(math.round_to(2.5, 0))
```

```output
3.0
```

## `min`

**Signature:** `min(a f64, b f64)` ← `f64`

The smaller of two fractions.

```meem
import math
print(math.min(2.5, 1.5))
```

```output
1.5
```

## `max`

**Signature:** `max(a f64, b f64)` ← `f64`

The larger of two fractions.

```meem
import math
print(math.max(2.5, 1.5))
```

```output
2.5
```

## `min_int`

**Signature:** `min_int(a i64, b i64)` ← `i64`

The smaller of two integers.

```meem
import math
print(math.min_int(3, -4))
```

```output
-4
```

## `max_int`

**Signature:** `max_int(a i64, b i64)` ← `i64`

The larger of two integers.

```meem
import math
print(math.max_int(3, -4))
```

```output
3
```

## `sin`

**Signature:** `sin(angle f64)` ← `f64`

The sine of the angle (in radians).

```meem
import math
print(math.sin(0))
```

```output
0.0
```

## `cos`

**Signature:** `cos(angle f64)` ← `f64`

The cosine of the angle (in radians).

```meem
import math
print(math.cos(0))
```

```output
1.0
```

## `tan`

**Signature:** `tan(angle f64)` ← `f64`

The tangent of the angle (in radians).

```meem
import math
print(math.tan(0))
```

```output
0.0
```

## `asin`

**Signature:** `asin(x f64)` ← `f64`

The angle whose sine is x (in radians). x outside [-1, 1]: runtime error.

```meem
import math
print(math.asin(1))
```

```output
1.5707963267948966
```

## `acos`

**Signature:** `acos(x f64)` ← `f64`

The angle whose cosine is x (in radians). x outside [-1, 1]: runtime error.

```meem
import math
print(math.acos(1))
```

```output
0.0
```

## `atan`

**Signature:** `atan(x f64)` ← `f64`

The angle whose tangent is x (in radians).

```meem
import math
print(math.atan(0))
```

```output
0.0
```

## `atan2`

**Signature:** `atan2(y f64, x f64)` ← `f64`

The angle of the point (x, y) from the horizontal axis (in radians, between -pi and pi). The
order is y then x.

```meem
import math
print(math.atan2(1, 1))
```

```output
0.7853981633974483
```

## `to_radians`

**Signature:** `to_radians(degrees f64)` ← `f64`

Turns degrees into radians.

```meem
import math
print(math.to_radians(180))
```

```output
3.141592653589793
```

## `to_degrees`

**Signature:** `to_degrees(radians f64)` ← `f64`

Turns radians into degrees.

```meem
import math
print(math.to_degrees(pi))
```

```output
180.0
```

## `log`

**Signature:** `log(x f64)` ← `f64`

The natural logarithm. A non-positive number: runtime error.

```meem
import math
print(math.log(1))
```

```output
0.0
```

## `log10`

**Signature:** `log10(x f64)` ← `f64`

The logarithm to base 10. A non-positive number: runtime error.

```meem
import math
print(math.log10(100))
```

```output
2.0
```

## `log2`

**Signature:** `log2(x f64)` ← `f64`

The logarithm to base 2. A non-positive number: runtime error.

```meem
import math
print(math.log2(8))
```

```output
3.0
```

## `exp`

**Signature:** `exp(x f64)` ← `f64`

Euler's number raised to x.

```meem
import math
print(math.exp(0))
```

```output
1.0
```

## `gcd`

**Signature:** `gcd(a i64, b i64)` ← `i64`

The greatest common divisor of two integers (the sign is dropped; zero with n gives n).

```meem
import math
print(math.gcd(-12, 18))
```

```output
6
```

```meem
import math
print(math.gcd(0, 5))
```

```output
5
```

## `lcm`

**Signature:** `lcm(a i64, b i64)` ← `i64`

The least common multiple of two integers (zero if either is zero).

```meem
import math
print(math.lcm(4, 6))
```

```output
12
```

## `is_nan`

**Signature:** `is_nan(x f64)` ← `bool`

Is the value "not a number" (the result of an undefined operation such as 0.0 / 0.0)?

```meem
import math
print(math.is_nan(1.5))
```

```output
false
```

## `is_inf`

**Signature:** `is_inf(x f64)` ← `bool`

Is the value infinite (positive or negative)?

```meem
import math
print(math.is_inf(1.5))
```

```output
false
```

```meem
import math
print(math.is_inf(1.0 / 0.0))
```

```output
true
```

## `format_float`

**Signature:** `format_float(x f64, places i64, a allocator)` ← `str`

The fraction as text with a fixed number of places after the point (0 to 100), rounded to the
nearest value; places outside that range: runtime error.
The rounding is of the value actually stored (binary), and on an exact tie to the even digit:
format_float(0.125, 2) gives 0.12, and format_float(2.675, 2) gives 2.67 because 2.675 is stored
slightly below it. The result fills the places with zeros: format_float(2, 3) gives 2.000.
The text comes from the allocator `a` if passed, otherwise from the default.

The last allocator argument is optional: when it is left out, the default one is used.

```meem
import math
print(math.format_float(3.14159, 2))
```

```output
3.14
```

```meem
import math
print(math.format_float(2, 3))
```

```output
2.000
```

```meem
import math
print(math.format_float(-1234.5678, 1))
```

```output
-1234.6
```

```meem
import math
print(math.format_float(0.125, 2))
```

```output
0.12
```

```meem
import math
print(math.format_float(2.5, 0))
```

```output
2
```

## `format_int`

**Signature:** `format_int(n i64, width i64, zeros bool, a allocator)` ← `str`

The integer as text in a width of at least `width` characters (0 to 100): padded on the left with
spaces, or with zeros after the sign when `zeros` is true. A number longer than the width is left
as it is; a width outside the range is a runtime error (since 0.8.0).
The text comes from the allocator `a` if passed, otherwise from the default.

The last allocator argument is optional: when it is left out, the default one is used.

```meem
import math
print(math.format_int(42, 5, true))
```

```output
00042
```

```meem
import math
print(math.format_int(-7, 4, true))
```

```output
-007
```

```meem
import math
print(math.format_int(123456, 3, true))
```

```output
123456
```

```meem
import math
for z in [7, 42, 1234]:
    print("[", math.format_int(z, 4, false), "] ", math.format_int(z, 4, true))
```

```output
[   7] 0007
[  42] 0042
[1234] 1234
```

## `pi` (const)

Type: `f64`. The ratio of a circle's circumference to its diameter. example: pi  ←  3.141592653589793

```meem
import math
print(math.format_float(math.pi, 5), " ", math.format_float(2 * math.pi * 3.0, 2))
```

```output
3.14159 18.85
```

## `e` (const)

Type: `f64`. The base of the natural logarithm (Euler's number). example: e  ←  2.718281828459045

```meem
import math
print(math.format_float(math.e, 5), " ", math.format_float(math.log(math.e), 1))
```

```output
2.71828 1.0
```
