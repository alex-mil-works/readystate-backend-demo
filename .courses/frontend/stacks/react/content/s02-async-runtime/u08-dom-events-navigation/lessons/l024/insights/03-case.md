---
id: i03
kind: insight
title: "Делегирование (event delegation)"
minutes: 2
---

# Делегирование (event delegation)

Внутри кнопки удаления появилась иконка. При щелчке по ней `event.target.dataset.id` пуст, потому что целью стал вложенный элемент.

Для цели типа Element найдите `target.closest('button[data-id]')` и проверьте принадлежность найденной кнопки контейнеру. `currentTarget` указывает на узел с обработчиком.
