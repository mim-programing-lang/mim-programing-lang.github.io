# الهياكل

**القاعدة.** `struct name:` ثم حقل في كل سطر: `الاسم النوع` أو `name type = value_default` (ذوات القيم الافتراضية في
الآخر). الإنشاء `name(values baltrtyb)` أو بالأسماء `name(field = value)`. الهيكل **بالقيمة**: الإسناد والتمرير ينسخانه.
والحقل `x.field` يُقرأ ويُسند إليه. `cstruct` هيكل بتخطيط C ([10-ffi.md](10-ffi.md)).

```meem
struct point:
    x i64
    y i64 = 0

a = point(3, 4)
b = a
b.x = 10
c = point(y = 7, x = 1)
print(a, " ", b.x, " ", c, " ", point(5))
```

```output
point { x: 3, y: 4 } 10 point { x: 1, y: 7 } point { x: 5, y: 0 }
```


**الهياكل المعمَّمة** (`struct pair[a, b]:`) و**إعلان `impl`** (السمات، واشتقاق `==` و`<`) في
[14-generics.md](14-generics.md) (منذ 0.16.0 و0.17.0).

**القيود المعروفة.** لا دوال داخل الهيكل (اكتب دوالاً تأخذه معاملاً؛ ودوال السمة دوال عادية). هيكل يحوي نفسه بالقيمة خطأ؛ عبر `pointer[...]` أو
`list[...]` يصح. الحقل بلا نوع خطأ ترجمة (منذ 0.8.0؛ و`--fix` يكتب نوعه).

**أخطاء محتملة.**

```meem
struct point:
    x i64
a = point(1, 2)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0425] line 3:5 - the struct 'point' has only 1 field, got 2 values
   3 | a = point(1, 2)
     |     ^~~~~
  hint: the fields: x
```

