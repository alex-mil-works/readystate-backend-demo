---
id: i01
kind: insight
title: "Состояние и результат промиса"
minutes: 3
---

# Состояние и результат промиса

Промис находится в одном из трёх состояний: ожидает результат (`pending`), выполнен со значением (`fulfilled`) или отклонён с причиной (`rejected`). Первый вызов переданных конструктором `resolve` или `reject` определяет дальнейшую судьбу промиса.
```js
let finish;
const inner = new Promise(resolve => { finish = resolve; });
const outer = new Promise((resolve, reject) => {
  resolve(inner);
  reject(new Error('слишком поздно'));
});
finish(42);
outer.then(console.log); // 42
```
После `resolve(inner)` внешний промис следует за внутренним и может оставаться в ожидании. Последующий `reject` уже ничего не меняет. Сам вызов `resolve` также не прерывает выполнение оставшихся строк функции.
