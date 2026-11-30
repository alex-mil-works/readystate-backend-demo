---
id: i03
kind: insight
title: "getBy vs findBy и флаки"
minutes: 3
---

# getBy vs findBy и флаки

`getBy*` бросает сразу, если узла нет. После `await user.click` статус «Сохранено» часто появляется асинхронно (микротаска, fake timer, промис). Синхронный `getByText('Сохранено')` падает «то так, то эдак» — классический флаки.

```tsx
await user.click(screen.getByRole('button', { name: 'Сохранить' }));
expect(await screen.findByText('Сохранено')).toBeInTheDocument();
```

`findBy*` = `getBy` + ожидание. `queryBy*` — когда узла **не** должно быть. Не лечат флаки `setTimeout` в тесте «на удачу» и `waitFor` без понятного условия.

Коротко: _синхронный getBy на асинхронный UI — причина флака; findBy ждёт появление_.
