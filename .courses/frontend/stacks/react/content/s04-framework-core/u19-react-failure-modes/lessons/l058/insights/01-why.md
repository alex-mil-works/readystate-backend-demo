---
id: i01
kind: insight
title: "Что измеряет Profiler"
minutes: 3
---

# Что измеряет Profiler

Оберните интересующую часть интерфейса в `Profiler`. При фиксации обновления (commit) React вызовет `onRender`. Так можно сравнить несколько обновлений одного и того же списка.

```jsx
function log(id, phase, actualDuration, baseDuration) {
  console.log(id, phase, actualDuration, baseDuration);
}

<Profiler id="Rows" onRender={log}>
  <Rows items={items} />
</Profiler>
```

- `actualDuration` — время рендера поддерева для текущего обновления в миллисекундах.
- `baseDuration` — оценка стоимости рендера всего поддерева без оптимизаций. React использует последние измерения отдельных компонентов.

Если значения равны 8 и 80 мс, текущий рендер дешевле этой оценки. По двум числам нельзя установить причину разницы или узнать, через сколько миллисекунд браузер показал кадр.
