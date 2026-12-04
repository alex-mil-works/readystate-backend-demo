---
id: i01
kind: insight
title: Восемь результатов typeof
minutes: 3
---

# Восемь результатов `typeof`

Оператор `typeof` возвращает **строку** — грубую метку типа значения:

| Значение           | `typeof`      |
| ------------------ | ------------- |
| `undefined`        | `"undefined"` |
| `null`             | `"object"` ⚠️ |
| `true` / `false`   | `"boolean"`   |
| `42`, `NaN`        | `"number"`    |
| `'hi'`             | `"string"`    |
| `10n`              | `"bigint"`    |
| `Symbol()`         | `"symbol"`    |
| `{}`, `[]` | `"object"`    |
| `function(){}`     | `"function"`  |

Исторический баг: **`typeof null === 'object'`** — артефакт первой реализации (null имел type tag как object). Поэтому проверяйте `null` отдельно.

`typeof` **не** различает `Array`, `Date`, plain object — всё `"object"`. Для массивов используйте `Array.isArray()`.

## Практический вывод

Проверка «это объект?» через `typeof x === 'object'` **ложно срабатывает** на `null`. Безопаснее:

```js
x !== null && typeof x === 'object';
```
