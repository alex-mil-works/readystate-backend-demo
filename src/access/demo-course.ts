import type { CourseContentBundle } from '../content/types.js';

/**
 * Public demo slice: first playable stage only (or first stage if all empty).
 * Drops course-level pools so later-unit recalls do not leak.
 */
export function toDemoCourse(course: CourseContentBundle): CourseContentBundle {
  const playable = course.stages.find((stage) => !stage.empty && stage.units.length > 0);
  const first = playable ?? course.stages[0];
  if (!first) {
    return {
      ...course,
      stages: [],
      pools: { course: [] },
    };
  }

  return {
    ...course,
    stages: [
      {
        ...first,
        pools: { stage: first.pools.stage },
      },
    ],
    pools: { course: [] },
  };
}
