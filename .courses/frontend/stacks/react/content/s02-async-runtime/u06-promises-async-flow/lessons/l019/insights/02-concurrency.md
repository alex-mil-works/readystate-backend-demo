---
id: i02
kind: insight
title: "Что запускает запросы"
minutes: 3
---

# Что запускает запросы

Запрос начинается при вызове `fetch`. `Promise.all` принимает результаты этих вызовов и ждёт их:
```js
const profile = fetch('/profile');
const lessons = fetch('/lessons');
const responses = await Promise.all([profile, lessons]);
```
Если вместо промисов передать `[() => fetch('/profile')]`, функция останется обычным значением: `Promise.all` её не вызовет. Отклонение итогового промиса также не отменяет уже начатые запросы. Для отмены передайте им сигнал.
