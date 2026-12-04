---
id: i01
kind: insight
title: "Форма вызова"
minutes: 3
---

# Форма вызова

Тип функции фиксирует, чем её можно вызвать и что считать результатом. Колбэк в props — такой же контракт.

```ts
type Select = (id: string) => void;

function bind(onSelect: Select) {
  onSelect('u1');
}
```

Необязательный параметр пишут `note?: string`. Вызов без него законен. Это не значит, что внутри аргумент — `null`.
