---
id: i01
kind: insight
title: "Строгое и нестрогое равенство"
minutes: 4
---

# Строгое и нестрогое равенство

**Strict equality (`===`)** сравнивает без приведения типов. Если типы разные — сразу `false`.

**Loose equality (`==`)** применяет **abstract equality comparison**: может приводить string ↔ number, boolean ↔ number, `null` ↔ `undefined`, объекты к примитивам.

```js
0 == false; // true  — boolean → number
'' == false; // true
null == undefined; // true
'5' == 5; // true  — string → number
```

В продуктовом коде **по умолчанию `===`**. `==` допустим для узких idiom (`value == null` ловит и `null`, и `undefined`).

## Частые ловушки

```js
[] == false   // true  (object → primitive)
[] == ![]     // true  (![] → false, далее coercion)
NaN == NaN    // false
```

Перед ответом полезно проговорить **типы операндов**.
