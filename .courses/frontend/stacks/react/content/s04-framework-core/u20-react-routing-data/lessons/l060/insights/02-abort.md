---
id: i02
kind: insight
title: "Отмена предыдущего запроса"
minutes: 3
---

# Отмена предыдущего запроса

Если после перехода с урока A на B ответ A придёт последним, он может заменить данные B. При смене `id` снимите предыдущую подписку на результат и передайте сигнал отмены в `fetch`. Здесь `loadLesson` проверяет `response.ok` и возвращает проверенные данные.
```jsx
useEffect(() => {
  const controller = new AbortController();
  const { signal } = controller;
  setResult({ status: 'pending', id });
  loadLesson(id, signal).then(
    lesson => { if (!signal.aborted) setResult({ status: 'ready', id, lesson }); },
    error => { if (!signal.aborted) setResult({ status: 'error', id, error }); }
  );
  return () => controller.abort();
}, [id]);
```
При рендере проверяйте и `result.id`: сразу после смены адреса эффект ещё мог не запуститься. Пока результат относится к предыдущему уроку, показывайте загрузку.
