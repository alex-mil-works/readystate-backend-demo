---
id: i02
kind: insight
title: "Какие свойства разрешает ограничение типа"
minutes: 3
---

# Какие свойства разрешает ограничение типа

Constraint говорит, на что можно опереться внутри. Вызов с неподходящим аргументом не соберётся.

```ts
function pluckId<T extends { id: string }>(value: T): string {
  return value.id;
}
```

Не заменяйте constraint на `any`, чтобы «прошло». Тогда связь типов пропадёт.
