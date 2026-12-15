# QA Automation — authoring layout

**Role:** `qa-automation` · **Stacks:** `java` | `python` | `typescript`

## Structure

```text
qa-automation/
  discipline.yaml       # role + stack list
  skeleton.yaml         # S01–S09 stage titles (form of the map)
  stacks/
    java/
      course.yaml       # stack meta + stage folder list
      content/
        s01-lang-foundations/
          u-lang-core/          # L001–L002
          u-lang-structures/    # L003–L004
          u-lang-oop/           # L005–L009
          u-lang-errors/        # L010–L011
          u-lang-collections/   # L012–L013
          u-lang-modern/        # L014–L015
          u-lang-io/            # L016–L017
```

## Compile

From repo root:

```bash
yarn content:compile
```

Output: `artifacts/qa-automation/java/course.json`

## Rules

- **Stages** come from `skeleton.yaml`; empty stages render as «Скоро».
- **Units** are slot groups under stack `content/`; **2–6 lessons** per unit (min group rhythm + UI grid cap).
- **Lessons** use ids like `L001-java-syntax-primitives`; stable Dexie keys are `contentUid` in compiled JSON.
- Lesson URLs: `/courses/qa-automation/java/lessons/L001-java-syntax-primitives`
- Course map URL: `/courses/qa-automation/java`
- **S01 (Java) complete:** 7 units, 17 lessons (L001–L017), ~125 in-lesson activities; unit pools on all units + stage bridge pool.
- Compile also syncs role/stack catalog → `artifacts/disciplines.json`.
- Unit, stage and course pools feed review. A card becomes eligible once every lesson in its non-empty `reinforces` list is complete.
- **YAML quote-lint:** bare `null` / `~` / `{}` fail compile early with file:line — quote or fill real content.
- **Choice authoring:** sole `correct: true` first in `single_choice` / `predict_output`. `multi_select` uses a leading correct block. `ordering` and `select_order` use `answerIds`. `fix_code` lists `accepted`. The player shuffles for display.
- This tree is the source of truth (committed on the private backend). Compile with `yarn content:compile` → `artifacts/`.

Legacy flat `qa-java-automation/` layout is removed (Phase 2 migration, 2026-08).
