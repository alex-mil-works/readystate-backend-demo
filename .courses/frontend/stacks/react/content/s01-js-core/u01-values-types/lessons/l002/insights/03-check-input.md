---
id: i03
kind: insight
title: "Проверка поля формы"
minutes: 4
---

# Проверка поля формы

`typeof` удобен для грубой проверки, но для поля «количество» его мало.

```js
function readQty(value) {
  if (value === null) return null;
  if (Array.isArray(value)) return null;
  if (typeof value === 'number' && Number.isNaN(value)) return null;
  return value;
}
```

`typeof null` равен `"object"` — это старая особенность, а не признак объекта. Массив тоже даёт `"object"`, поэтому нужен `Array.isArray`. `typeof NaN` равен `"number"`. `Number.isNaN` отличает `NaN` от других чисел, в том числе от строки `"NaN"`.

Типичная ошибка: отсечь массив проверкой `typeof value === "object"`. Тогда список товаров пройдёт как обычный объект. Проверяйте `null`, массив и `NaN` отдельными условиями.
