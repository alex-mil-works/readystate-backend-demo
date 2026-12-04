---
id: i02
kind: insight
title: "Как отменить запрос"
minutes: 3
---

# Как отменить запрос

Передайте сигнал в запрос до его запуска. В этом примере пользователь может отменить загрузку, пока ответ или его тело ещё читаются:
```js
const controller = new AbortController();
const loading = fetch(url, { signal: controller.signal })
  .then(response => {
    if (!response.ok) throw new Error('HTTP ' + response.status);
    return response.json();
  });
cancelButton.onclick = () => controller.abort();
try {
  showData(await loading);
} catch (error) {
  if (!controller.signal.aborted) showError(error);
}
```
Для `abort()` без аргумента обычная причина отмены — `AbortError`. Уже завершённый промис не меняет своего результата. Сигнал остаётся отменённым, поэтому следующему запросу понадобится новый контроллер.
