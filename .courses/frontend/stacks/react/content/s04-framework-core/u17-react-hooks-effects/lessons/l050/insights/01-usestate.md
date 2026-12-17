---
id: i01
kind: insight
title: Почему важен порядок вызовов useState
minutes: 3
---

# Почему важен порядок вызовов useState

При повторном рендере React сопоставляет вызовы `useState` одного компонента по их порядку. Вызывайте этот хук на верхнем уровне компонента или собственного хука, до условных возвратов.
```jsx
const [query, setQuery] = useState('');
const [items, setItems] = useState(createInitialItems);
```
Во втором примере React вызывает функцию при инициализации состояния. Запись `useState(createInitialItems())` вычисляла бы аргумент при каждом рендере. Инициализатор должен быть чистым: в Strict Mode React может вызвать его дважды при разработке.
