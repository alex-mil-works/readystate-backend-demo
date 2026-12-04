---
id: i01
kind: insight
title: "Проверка значения типа unknown"
minutes: 3
---

# Проверка значения типа unknown

Переменная типа `unknown` может содержать любое значение. Её можно передать дальше как `unknown`. Чтобы вызвать строковый метод, компилятору нужно подтверждение типа:
```ts
function normalize(input: unknown) {
  if (typeof input === 'string') return input.trim();
  return '';
}
```
При типе `any` вызов `input.trim()` прошёл бы проверку и без условия. Для числа он завершился бы ошибкой во время выполнения.
