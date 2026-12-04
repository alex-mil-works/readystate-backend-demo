---
id: i01
kind: insight
title: "Ссылка на узел DOM"
minutes: 3
---

# Ссылка на узел DOM

`useRef` возвращает объект, который сохраняется между рендерами. Изменение его поля `current` не вызывает обновления интерфейса.
```jsx
const inputRef = useRef(null);
return <>
  <input ref={inputRef} />
  <button onClick={() => inputRef.current?.focus()}>К полю</button>
</>;
```
React присваивает узел полю `current` после обновления DOM и сбрасывает ссылку при удалении узла. Обработчик кнопки получает уже созданное поле.
