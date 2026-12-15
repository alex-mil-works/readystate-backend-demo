---
id: i03
kind: insight
title: "Обобщённый список (generic component)"
minutes: 2
---

# Обобщённый список (generic component)

При независимых типах `items` и `renderItem` можно случайно передать список заказов функции отрисовки пользователей.

Один параметр `T` связывает `items: T[]` и `renderItem: (item: T) => React.ReactNode`. Для ключа передайте `getKey`, если универсальный список ничего не знает о поле ID.
