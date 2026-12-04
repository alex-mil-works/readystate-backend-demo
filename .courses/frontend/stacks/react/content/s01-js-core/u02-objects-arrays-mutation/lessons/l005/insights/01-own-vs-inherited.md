---
id: i01
kind: insight
title: "Где объект находит свойство"
minutes: 3
---

# Где объект находит свойство

При чтении `child.a` JavaScript сначала ищет собственное свойство, затем проверяет цепочку прототипов.
```js
const parent = { a: 1 };
const child = Object.create(parent);
child.b = 2;

console.log(child.a);                   // 1
console.log('a' in child);              // true
console.log(Object.hasOwn(child, 'a')); // false
console.log(Object.hasOwn(child, 'b')); // true
```
При разборе объекта с настройками бывает важно, указал ли вызывающий код значение сам. Используйте `Object.hasOwn`: он работает и с объектами без прототипа, и со свойством по имени `hasOwnProperty`.
