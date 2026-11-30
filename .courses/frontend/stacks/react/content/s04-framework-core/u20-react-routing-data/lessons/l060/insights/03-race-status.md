---
id: i03
kind: insight
title: "Abort A ≠ ошибка B"
minutes: 3
---

# Abort A ≠ ошибка B

Пользователь открыл урок A, затем быстро B. Cleanup абортит A. Ответ B может прийти с реальной ошибкой сети или 500.

В `catch` смотрят `signal.aborted` / `error.name === 'AbortError'`. Отмену A **не** пишут в `status: 'error'` для экрана B — иначе мигает ложный отказ, хотя B ещё грузится или уже упал по другой причине.

```jsx
.catch((err) => {
  if (ctrl.signal.aborted) return;
  setStatus('error');
  setError(err);
});
```

Пока живой запрос B идёт, UI снова `pending` (не чужие данные A и не abort A). Ошибку показывают только от актуального signal.

Коротко: _отмена прошлого запроса молчит; ошибка текущего — отдельный экран_.
