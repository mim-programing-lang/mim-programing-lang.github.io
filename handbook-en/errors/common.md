# الأخطاء الشائعة: السبب والإصلاح

لكل خطأ مثال يسببه (الناتج كما يطبعه المجمّع، برمز خروجه) ومثال يصلحه؛ كلاهما يُشغَّل في `tests/test_docs.py`.
الفهرس الكامل لكل رسالة في [catalog.md](catalog.md). رمز 2: خطأ ترجمة لم يُنفَّذ معه شيء؛ رمز 3: خطأ تشغيل،
ويبقى ما طُبع قبله.

## نص مع عدد بـ`+`

**يسببه:**

```meem
print("العمر " + 30)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0226] line 1:16 - cannot add 'str' and 'i64' with '+': the two types differ and there is no automatic conversion
   1 | print("العمر " + 30)
     |                ^
  hint: convert the value explicitly so both sides are strings: "the number " + str(5)   or separate the values with a comma inside print: print("the number ", 5)
```


**يصلحه:**

```meem
print("العمر " + str(30))
print("العمر ", 30)
```

```output
العمر 30
العمر 30
```


## نسيان `:` بعد الشرط

**يسببه:**

```meem
x = 3
if x > 2
    print(x)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[syntax error E0019] line 2:9 - the line ended abruptly: expected ':'
   2 | if x > 2
     |         ^
  hint: did you forget the ':' at the end of the condition line?
```


**يصلحه:**

```meem
x = 3
if x > 2:
    print(x)
```

```output
3
```


## مسافة بادئة لا تطابق

**يسببه:**

```meem
if true:
    print(1)
  print(2)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[lexical error E0006] line 3:1 - the indentation (2) does not match any earlier level
   3 |   print(2)
     | ^~
  hint: to come back to an earlier block use exactly the same number of spaces it has (the levels open now: 4 or 0).
```


**يصلحه:**

```meem
if true:
    print(1)
    print(2)
```

```output
1
2
```


## متغير غير معرَّف (أو خطأ إملائي)

**يسببه:**

```meem
counter = 1
print(count_)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0138] line 2:7 - the variable 'count_' is not defined in this scope
   2 | print(count_)
     |       ^~~~~~
  hint: did you mean 'counter'?
```


**يصلحه:**

```meem
counter = 1
print(counter)
```

```output
1
```


## تغيير نوع المتغير

**يسببه:**

```meem
x = 1
x = "واحد"
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0408] line 2:1 - cannot assign a value of type 'str' to the variable 'x' of type 'i64'
   2 | x = "واحد"
     | ^
  hint: strings are not turned into numbers on their own.
```


**يصلحه:**

```meem
x = 1
describe = "واحد"
print(x, " ", describe)
```

```output
1 واحد
```


## استدعاء دالة قبل تعريفها

**يسببه:**

```meem
print(twice(2))
func twice(x i64) i64:
    return x * 2
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0125] line 1:7 - the function or struct 'twice' is not defined
   1 | print(twice(2))
     |       ^~~~~
  hint: did you mean 'slice'?
```


**يصلحه:**

```meem
func twice(x i64) i64:
    return x * 2
print(twice(2))
```

```output
4
```


## فهرس خارج القائمة

**يسببه:**

```meem
q = [1, 2, 3]
print(q[3])
```

```error
exit code: 3
--- stdout ---
--- stderr ---
[runtime error E0321] line 2:8 - the index 3 is out of bounds (the size is 3)
  print(q[3])
```


**يصلحه:**

```meem
q = [1, 2, 3]
print(q[len(q) - 1])
```

```output
3
```


## مفتاح غائب من القاموس

**يسببه:**

```meem
z = {"سارة": 30}
print(z["علي"])
```

```error
exit code: 3
--- stdout ---
--- stderr ---
[runtime error E0337] line 2:8 - the key 'علي' is not in the map
  print(z["علي"])
```


**يصلحه:**

```meem
z = {"سارة": 30}
if contains(z, "علي"):
    print(z["علي"])
else:
    print("لا عمر لعلي")
```

```output
لا عمر لعلي
```


## القسمة على صفر

**يسببه:**

```meem
b = 0
print(10 / b)
```

```error
exit code: 3
--- stdout ---
--- stderr ---
[runtime error E0403] line 2:10 - division by zero
  print(10 / b)
```


**يصلحه:**

```meem
b = 0
if b != 0:
    print(10 / b)
else:
    print("لا قسمة على صفر")
```

```output
لا قسمة على صفر
```


## كسر في متغير عدد صحيح

**يسببه:**

```meem
x i64 = 2.5
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0463] line 1:9 - the fraction literal 2.5 where an integer 'i64' is expected
   1 | x i64 = 2.5
     |         ^
  hint: write an integer, or convert with a rounding: math.round(...)
```


**يصلحه:**

```meem
import math
x i64 = math.trunc(2.5)
k f64 = 2.5
print(x, " ", k)
```

```output
2 2.5
```


## تحويل نص إلى عدد بلا معالجة الفشل

`parse(str, i64)` من النوع `!i64`: النص قد لا يكون عدداً، فيُعالَج في موضعه.

**يسببه:**

```meem
print(parse("ثلاثة", i64) + 1)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0399] line 1:7 - 'parse(...)' is of type '!i64' (it may fail) and is not used as if it were 'i64'
   1 | print(parse("ثلاثة", i64) + 1)
     |       ^~~~~
  hint: handle the error where it is: try parse(...) (which passes the error to the function's caller), or parse(...) iferr fallback, or parse(...) iferr e: then a block that handles "e"
```


**يصلحه:**

```meem
print((parse("ثلاثة", i64) iferr 0) + 1)
n = parse("٣", i64) iferr e:
    print("ليس عدداً: ", e)
    0
print(n)
```

```output
1
3
```


## نتيجة دالة قد تفشل مهملة

**يسببه:**

```meem
import fs
fs.write_file("ناتج.txt", "سطر\n")
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0397] example.me:2:4 - the result of 'fs.write_file(...)' of type '!void' is dropped: it may be an unhandled error
   2 | fs.write_file("ناتج.txt", "سطر\n")
     |    ^~~~~~~~~~~~~
  hint: handle the error where it is: try fs.write_file(...) (which passes the error to the function's caller), or fs.write_file(...) iferr e: then a block, or fs.write_file(...) iferr e: then a block that handles "e"
```


**يصلحه:**

```meem
import fs
fs.write_file("ناتج.txt", "سطر\n") iferr e:
    print("تعذّرت الكتابة: ", e)
try fs.append_file("ناتج.txt", "سطر ثانٍ\n")
print(try fs.read_file("ناتج.txt"))
```

```output
سطر
سطر ثانٍ

```


## `try` في دالة لا ترجع خطأ

**يسببه:**

```meem
func aqra_count(n str) i64:
    return try parse(n, i64)
print(aqra_count("5"))
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0052] line 2:12 - 'try' in the function 'aqra_count', which does not return an error (its type is 'i64')
   2 |     return try parse(n, i64)
     |            ^~~
  hint: make its return type '!i64' so the error passes to its caller, or handle it here with iferr: expression iferr fallback
```


**يصلحه:**

```meem
func aqra_count(n str) !i64:
    return try parse(n, i64)
print(aqra_count("5") iferr -1, " ", aqra_count("س") iferr -1)
```

```output
5 -1
```


## دالة لا ترجع في كل مسار

**يسببه:**

```meem
func sign_text(x i64) str:
    if x > 0:
        return "موجب"
print(sign_text(-1))
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0266] line 1:1 - the function 'sign_text' may end without returning a value
   1 | func sign_text(x i64) str:
     | ^~~~~~~~~
  hint: add 'return value' at the end of the function and on every path through the conditions.
```


**يصلحه:**

```meem
func sign_text(x i64) str:
    if x > 0:
        return "موجب"
    return "غير موجب"
print(sign_text(-1))
```

```output
غير موجب
```


## مقارنة القوائم مباشرة

**يسببه:**

```meem
print([1, 2] == [1, 2])
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0147] line 1:14 - comparing lists, arrays, maps and structs directly is not supported
   1 | print([1, 2] == [1, 2])
     |              ^~
  hint: compare the items one by one (like a[0] == b[0]), or declare 'impl Equatable' in the struct's definition so '==' is derived.
```


**يصلحه:**

```meem
a = [1, 2]
b = [1, 2]
mtsawytan = len(a) == len(b)
for f in range(0, len(a)):
    if a[f] != b[f]:
        mtsawytan = false
print(mtsawytan)
```

```output
true
```


## تحرير مرتين

**يسببه:**

```meem
m = new(1)
free(m)
free(m)
```

```error
exit code: 3
--- stdout ---
--- stderr ---
[runtime error E0349] line 3:1 - freeing a pointer whose value is nil (was it freed before?)
  free(m)
```


**يصلحه:**

```meem
m = new(1)
free(m)
print(m == nil)
```

```output
true
```


## عملية خطرة خارج `danger`

**يسببه:**

```meem
m = alloc_raw(i64, 2)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0414] line 1:5 - 'alloc_raw' is only written inside a 'danger' region
   1 | m = alloc_raw(i64, 2)
     |     ^~~~~~~~~
  hint: put it in a  danger:  block, or in a function defined with  danger func ...
```


**يصلحه:**

```meem
sh = alloc(i64, 2)
sh[1] = 5
print(sh)
free(sh)
```

```output
[0, 5]
```

