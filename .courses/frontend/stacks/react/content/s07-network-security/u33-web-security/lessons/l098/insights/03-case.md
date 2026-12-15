---
id: i03
kind: insight
title: "Источник и сайт (origin vs site)"
minutes: 2
---

# Источник и сайт (origin vs site)

`https://app.example.com` и `https://api.example.com` могут быть одним сайтом, но у них разные источники из-за имени хоста. Для чтения ответа через браузерный fetch нужны подходящие заголовки CORS.

Для межсайтовых cookie дополнительно действуют SameSite и ограничения браузера. Режим `credentials: 'include'` сам по себе не гарантирует отправку cookie. Права пользователя проверяет API.
