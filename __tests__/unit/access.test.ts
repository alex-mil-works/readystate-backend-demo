import { describe, expect, it } from 'vitest';

import { toDemoCourse } from '../../src/access/demo-course.js';
import { mintAccessToken, verifyAccessToken } from '../../src/access/token.js';
import type { CourseContentBundle } from '../../src/content/types.js';

describe('access token', () => {
  it('mints a stable token and verifies it', () => {
    const token = mintAccessToken('secret-code');
    expect(token).toHaveLength(64);
    expect(verifyAccessToken('secret-code', token)).toBe(true);
    expect(verifyAccessToken('other', token)).toBe(false);
    expect(verifyAccessToken('secret-code', 'nope')).toBe(false);
  });
});

describe('toDemoCourse', () => {
  it('keeps only the first playable stage', () => {
    const course = {
      courseId: 'frontend/react',
      title: 'React',
      titleEn: 'React',
      description: '',
      status: 'preview',
      statusLabel: 'Preview',
      stages: [
        {
          stageId: 'S01',
          title: 'One',
          titleEn: 'One',
          units: [
            {
              unitId: 'U01',
              stageId: 'S01',
              title: 'U',
              titleEn: 'U',
              lessons: [],
              pools: { unit: [] },
            },
          ],
          pools: { stage: [{ id: 'r1' }] },
        },
        {
          stageId: 'S02',
          title: 'Two',
          titleEn: 'Two',
          units: [
            {
              unitId: 'U02',
              stageId: 'S02',
              title: 'U2',
              titleEn: 'U2',
              lessons: [],
              pools: { unit: [] },
            },
          ],
          pools: { stage: [] },
        },
      ],
      pools: { course: [{ id: 'c1' }] },
    } as unknown as CourseContentBundle;

    const demo = toDemoCourse(course);
    expect(demo.stages).toHaveLength(1);
    expect(demo.stages[0]?.stageId).toBe('S01');
    expect(demo.pools.course).toEqual([]);
  });
});
