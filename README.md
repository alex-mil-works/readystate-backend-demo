# readystate-backend-demo

Private content API + curriculum authoring for ReadyState. **No database.**

Sibling frontend: [`../readystate-frontend-demo`](../readystate-frontend-demo).

## Quick start

```bash
yarn install
cp .env.example .env
yarn content:compile   # .courses → artifacts/
yarn dev               # http://localhost:3001
```

Production-style: `yarn start` (compiles first via `prestart`). Deploy: [`.github/DEPLOY.md`](.github/DEPLOY.md) (CI → Vercel, same as FE).

## API

| Endpoint | Body |
| --- | --- |
| `GET /v1/health` | `{ ok, artifacts }` — `503` if not compiled |
| `GET /v1/disciplines` | `{ roles }` |
| `GET /v1/courses/:roleId/:stackId` | `{ course }` — demo slice or full (see Access) |
| `POST /v1/access/unlock` | `{ code }` → `{ token }` (HMAC bearer for full curriculum) |

### Access

Without unlock, `GET /v1/courses/...` returns the **first playable stage** only (course-level pools dropped). With a valid bearer from `ACCESS_CODE` (Settings unlock on FE), the full course is returned. Locally, if `ACCESS_CODE` is unset, the API serves the **full** curriculum; production deploy requires the secret.

## Content

| Path | Role |
| --- | --- |
| `.courses/` | Source of truth (YAML/MD) — **committed** |
| `artifacts/` | Compiled JSON — gitignored; regenerate with `yarn content:compile` |

In `single_choice.options` and `predict_output.choices`, put the correct answer first and mark it with `correct: true`. In `multi_select`, put every correct option in one leading block (at least two) and add at least one distractor. `ordering.answerIds` is a permutation of the item ids. `select_order.answerIds` is a strict subset. `fix_code.accepted` lists allowed strings; the player does not execute them. Give each option a unique ID and keep that ID with its text when reordering. The player shuffles options for display, so questions and explanations should refer to answers by their content.

```bash
yarn content:compile
yarn test:run
yarn typecheck
```

Recompile after editing YAML or lesson Markdown. The development server reads the generated artifacts. After compiling React content, copy `artifacts/frontend/react/course.json` into the frontend as `__tests__/fixtures/courses/frontend-react.json`. Format that fixture with the frontend's Prettier and run `yarn check` there.

### Editing practice and review cards

- Keep the lesson ID and activity ID stable when correcting an existing task. The compiler checks pool references against all lessons in the stack, including bridges between stages. A card without `reinforces` stays out of review.
- In `fix_code`, show context in `code` and give the learner a single editable fragment in `starter`. Use an empty starter for a free response. Keep unrelated setup, error handling and markup outside the edit when possible.
- Use `check: exact` (default) for literal answers. Use `check: code_fragment` for small snippets with limited formatting tolerance. Specify required names or APIs in the question and include common valid alternatives in `accepted`. Put the solution learners should see first. Use `hint` for a clue after the first miss and `explain` for the final reasoning.
- The frontend checks authored answers against its real grading and submission rules. A starter that already matches a solution makes that task impossible to submit.

### React Frontend (current)

- Required map authored across S01–S08. U01 combines equality and defaults in `L003-js-equality-and-defaults`. Optional U39 / U41 are outside the current map.
- Pools: unit / stage / course activities; review eligibility = every `reinforces` lesson completed.
- React lessons include practical examples, constructed answers, one inline Recall and a final Speak. The React compiler tests check lesson length, choice mix, individual pool coverage and cross-lesson references.
- Compile counts drift with authoring — see `yarn content:compile` output (do not hard-code in docs).

### Other stacks

- QA Automation Java: S01 authored; later stages are empty skeletons.
- Angular, Vue, QA Python, QA TypeScript: listed in the catalog, not authored.

## Env

| Variable | Meaning |
| --- | --- |
| `PORT` | default `3001` |
| `CORS_ORIGIN` | Allowed browser origins (comma-separated) |
| `ACCESS_CODE` | Unlock code for full curriculum (unset locally = full course; deploy workflow requires it in prod) |
| `COURSES_DIR` | optional override (default `.courses`) |

## Worklog

| When | What |
| --- | --- |
| 2026-10 | Content API + compiler; React S02–S08 required map in `.courses/` |
| 2026-10 | Demo first-stage slice + `ACCESS_CODE` unlock; Vercel CI deploy |
| 2026-11 | Content honesty: U16–U17 Speak/options; L058/L060/L093 deepen; bridges; S05 `reinforces` |
| 2026-12 | Correct-first choices + compiler checks; React wording polish (titles/Speak/insights)   |
| Next | Further roll-out only from practice; Flask/Express after FE STATUS gate |
