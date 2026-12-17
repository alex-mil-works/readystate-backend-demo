---
id: i02
kind: insight
title: Минимальная проверка
minutes: 3
---

# Минимальная проверка

Сначала проверьте, что входные данные — объект с полем `id`. Затем проверьте тип самого поля. Так TypeScript сужает тип на каждом шаге (type narrowing).

```ts
type User = { id: string };

function parseUser(raw: unknown): User {
  if (typeof raw !== 'object' || raw === null || !('id' in raw)) {
    throw new Error('invalid user');
  }
  if (typeof raw.id !== 'string') throw new Error('invalid id');
  return { id: raw.id };
}
```

Функция возвращает новый объект только с проверенными полями. Для сложной структуры те же ограничения можно описать схемой валидации.
