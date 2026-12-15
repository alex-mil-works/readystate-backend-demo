---
id: i03
kind: insight
title: "Значение поля (event typing)"
minutes: 2
---

# Значение поля (event typing)

В форме количества `event.currentTarget.value` остаётся строкой даже у `type="number"`. Аннотация обработчика не превращает строку в число.

В обработчике изменения поля используйте `React.ChangeEvent<HTMLInputElement>` и `valueAsNumber`. Пустое числовое поле даёт `NaN`. Предусмотрите отдельное состояние для незавершённого ввода.
