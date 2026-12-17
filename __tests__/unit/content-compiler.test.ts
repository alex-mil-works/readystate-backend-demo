import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Activity, CourseContentBundle } from '../../src/content/types';

import { assertPoolReferences, compileStack } from '../../tools/content-compiler/compile-stack';
import { discoverDisciplines } from '../../tools/content-compiler/load-discipline';
import { loadLesson } from '../../tools/content-compiler/load-lesson';
import { loadPoolDir } from '../../tools/content-compiler/load-pool';
import { loadStage, loadStagePool } from '../../tools/content-compiler/load-stage';
import { loadUnit, unitToLessonContentArray } from '../../tools/content-compiler/load-unit';
import { paths } from '../../tools/content-compiler/paths';

it('reports a broken bridge at its source and allows unlinked cards', () => {
  const ids = new Map([['L001', 'S01/U01'], ['L050', 'S04/U17']]);
  const bridge = { sourcePath: 'bridge.yaml', reinforces: ['L001', 'L050'] };
  expect(() => assertPoolReferences([bridge, { sourcePath: 'draft.yaml' }], ids)).not.toThrow();
  ids.delete('L050');
  expect(() => assertPoolReferences([bridge], ids)).toThrow(/bridge\.yaml.*L050.*reinforces/);
});

const frontendDir = path.join(paths.coursesDir, 'frontend');
const reactStackDir = path.join(frontendDir, 'stacks/react');
const u01Unit = path.join(reactStackDir, 'content/s01-js-core/u01-values-types');
const u02Unit = path.join(reactStackDir, 'content/s01-js-core/u02-objects-arrays-mutation');
const s01Stage = path.join(reactStackDir, 'content/s01-js-core');

const qaDir = path.join(paths.coursesDir, 'qa-automation');
const javaStackDir = path.join(qaDir, 'stacks/java');
const qaCoreUnit = path.join(javaStackDir, 'content/s01-lang-foundations/u-lang-core');
const qaStage = path.join(javaStackDir, 'content/s01-lang-foundations');

const hasFrontendCurriculum = existsSync(path.join(frontendDir, 'discipline.yaml'));
const hasQaCurriculum = existsSync(path.join(qaDir, 'discipline.yaml'));

describe.skipIf(!hasFrontendCurriculum)('content-compiler L001-js-values-model', () => {
  it('loads manifest + insights + activities into LessonContent', async () => {
    const lessonDir = path.join(u01Unit, 'lessons/l001');
    const lesson = await loadLesson(lessonDir, { unitId: 'U01', stageId: 'S01' });

    expect(lesson.id).toBe('L001-js-values-model');
    expect(lesson.insights).toHaveLength(3);
    expect(lesson.activities).toHaveLength(7);
    expect(lesson.insights[0]?.kind).toBe('insight');
    expect(lesson.activities[0]?.kind).toBe('multi_select');
    expect(lesson.insights.map((insight) => insight.id)).toEqual(['i01', 'i02', 'i03']);
    expect(lesson.activities.map((activity) => activity.id)).toEqual([
      'p01',
      'p02',
      'p03',
      'p04',
      'p05',
      'r01',
      'i01',
    ]);
  });
});

describe.skipIf(!hasFrontendCurriculum)('content-compiler frontend react', () => {
  it('loads U01 lessons in unit order', async () => {
    const unit = await loadUnit(u01Unit);
    const lessons = unitToLessonContentArray(unit);

    expect(lessons.map((lesson) => lesson.id)).toEqual([
      'L001-js-values-model',
      'L002-js-typeof-primitives',
      'L003-js-equality-and-defaults',
    ]);
    expect(lessons.reduce((sum, l) => sum + l.activities.length, 0)).toBe(20);
  });

  it('loads U02 lessons in unit order', async () => {
    const unit = await loadUnit(u02Unit);
    const lessons = unitToLessonContentArray(unit);

    expect(lessons.map((lesson) => lesson.id)).toEqual([
      'L005-js-objects-ownership',
      'L006-js-arrays-iteration',
      'L007-js-mutation-copies',
    ]);
    expect(lessons.reduce((sum, l) => sum + l.activities.length, 0)).toBe(20);
  });

  it('indexes unit/stage/course pools', async () => {
    const u01Pool = await loadPoolDir(path.join(u01Unit, 'activities'), {
      scope: 'unit',
      courseId: 'frontend/react',
      stageId: 'S01',
      unitId: 'U01',
    });
    const u02Pool = await loadPoolDir(path.join(u02Unit, 'activities'), {
      scope: 'unit',
      courseId: 'frontend/react',
      stageId: 'S01',
      unitId: 'U02',
    });
    const stage = await loadStage(s01Stage);
    const stagePool = await loadStagePool(stage, 'frontend/react');
    const coursePool = await loadPoolDir(path.join(reactStackDir, 'content/activities'), {
      scope: 'course',
      courseId: 'frontend/react',
    });

    expect(u01Pool).toHaveLength(10);
    expect(u02Pool).toHaveLength(14);
    expect(stagePool).toHaveLength(6);
    expect(coursePool).toEqual([]);
  });

  it('writes discipline stack course.json via compileStack', async () => {
    const result = await compileStack(frontendDir, 'react');

    expect(result.courseId).toBe('frontend/react');
    expect(result.stageCount).toBe(8);
    expect(result.emptyStageCount).toBe(0);
    expect(result.unitCount).toBe(39);
    expect(result.lessonCount).toBe(117);
    expect(result.activityCount).toBeGreaterThanOrEqual(715);
    expect(result.poolCount).toBeGreaterThanOrEqual(434);
    expect(result.outPath).toMatch(/artifacts\/frontend\/react\/course\.json$/);

    // Editorial targets for the authored React course, not compiler limits for other stacks.
    const course: CourseContentBundle = JSON.parse(readFileSync(result.outPath, 'utf8'));
    const ids = new Set(course.stages.flatMap(s => s.units.flatMap(u => u.lessons.map(l => l.id))));
    const checkMix = (cards: Activity[], label: string) => {
      const graded = cards.filter(a => a.kind !== 'interview_phrasing');
      const four = graded.filter(a =>
        (a.kind === 'single_choice' && a.options.length === 4) ||
        (a.kind === 'predict_output' && a.choices.length === 4),
      );
      expect(four.length * 2, label).toBeLessThan(graded.length);
    };
    for (const stage of course.stages) {
      const pool = [...stage.pools.stage, ...stage.units.flatMap(unit => unit.pools.unit)];
      checkMix(pool, stage.stageId);
      for (const kind of ['multi_select', 'ordering', 'select_order', 'fix_code']) {
        expect(pool.some(a => a.kind === kind), stage.stageId + '/' + kind).toBe(true);
      }
      for (const card of pool) {
        expect(card.reinforces?.length, card.id).toBeGreaterThan(0);
        for (const id of card.reinforces ?? []) expect(ids.has(id), card.id + '/' + id).toBe(true);
      }
      for (const unit of stage.units) {
        for (const lesson of unit.lessons) {
          const { id, insights, activities } = lesson;
          const steps = insights.length + activities.length;
          expect(steps, id).toBeGreaterThanOrEqual(9);
          expect(steps, id).toBeLessThanOrEqual(12);
          expect(activities.filter(a => a.phase === 'revision'), id).toHaveLength(1);
          expect(activities.at(-1)?.kind, id).toBe('interview_phrasing');
          expect(activities.some(a => a.kind === 'fix_code'), id).toBe(true);
          checkMix(activities, id);
          const solo = unit.pools.unit.filter(a => a.reinforces?.length === 1 && a.reinforces[0] === id);
          expect(solo.length, id).toBeGreaterThanOrEqual(2);
        }
      }
    }
  });

  it('discovers frontend and qa-automation disciplines', async () => {
    const disciplines = await discoverDisciplines(paths.coursesDir);
    const disciplineIds = disciplines.map((dir) => path.basename(dir)).toSorted();
    expect(disciplineIds).toContain('frontend');
    expect(disciplineIds).toContain('qa-automation');
  });

  it('keeps between two and six lessons per unit', async () => {
    const stage = await loadStage(s01Stage);
    for (const unit of stage.units) {
      expect(unit.lessons.length).toBeGreaterThanOrEqual(2);
      expect(unit.lessons.length).toBeLessThanOrEqual(6);
    }
  });
});

describe.skipIf(!hasQaCurriculum)('content-compiler qa-automation java', () => {
  it('loads L001-java-syntax-primitives', async () => {
    const lessonDir = path.join(qaCoreUnit, 'lessons/l001');
    const lesson = await loadLesson(lessonDir, { unitId: 'U-lang-core', stageId: 'S01' });

    expect(lesson.id).toBe('L001-java-syntax-primitives');
    expect(lesson.insights).toHaveLength(2);
    expect(lesson.activities).toHaveLength(7);
  });

  it('loads seven S01 units with ≥2 lessons each (L001–L017)', async () => {
    const stage = await loadStage(qaStage);
    expect(stage.units).toHaveLength(7);

    for (const unit of stage.units) {
      expect(unit.lessons.length).toBeGreaterThanOrEqual(2);
      expect(unit.lessons.length).toBeLessThanOrEqual(6);
    }

    const allLessons = stage.units.flatMap((unit) => unitToLessonContentArray(unit));
    expect(allLessons.map((lesson) => lesson.id)).toEqual([
      'L001-java-syntax-primitives',
      'L002-java-control-flow',
      'L003-java-arrays',
      'L004-java-methods',
      'L005-java-oop-classes',
      'L006-java-oop-encap',
      'L007-java-oop-inherit',
      'L008-java-oop-poly',
      'L009-java-oop-iface',
      'L010-java-errors-checked',
      'L011-java-errors-twr',
      'L012-java-list-set',
      'L013-java-map',
      'L014-java-generics',
      'L015-java-streams',
      'L016-java-nio',
      'L017-java-jackson',
    ]);
    expect(allLessons.reduce((sum, l) => sum + l.activities.length, 0)).toBe(125);
  });

  it('writes qa-automation/java course.json via compileStack', async () => {
    const result = await compileStack(qaDir, 'java');

    expect(result.courseId).toBe('qa-automation/java');
    expect(result.stageCount).toBe(9);
    expect(result.emptyStageCount).toBe(8);
    expect(result.unitCount).toBe(7);
    expect(result.lessonCount).toBe(17);
    expect(result.activityCount).toBe(125);
    expect(result.poolCount).toBe(19);
    expect(result.outPath).toMatch(/artifacts\/qa-automation\/java\/course\.json$/);
  });
});
