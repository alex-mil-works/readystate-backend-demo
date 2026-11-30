import { Router } from 'express';

import { toDemoCourse } from '../access/demo-course.js';
import { readBearerToken, verifyAccessToken } from '../access/token.js';
import { readCourseBundle, readDisciplines } from '../content/artifacts.js';
import { env } from '../env.js';

/** Course JSON changes only on deploy/compile — safe to cache briefly in the browser. */
const CONTENT_CACHE_CONTROL = 'public, max-age=60, stale-while-revalidate=3600';

export const contentRouter = Router();

function requestIsUnlocked(authorization: string | undefined): boolean {
  if (!env.accessCode) return true;
  return verifyAccessToken(env.accessCode, readBearerToken(authorization));
}

contentRouter.get('/disciplines', async (_req, res, next) => {
  try {
    const roles = await readDisciplines();
    res.setHeader('Cache-Control', CONTENT_CACHE_CONTROL);
    res.json({ roles });
  } catch (error) {
    next(error);
  }
});

contentRouter.get('/courses/:roleId/:stackId', async (req, res, next) => {
  try {
    const roleId = req.params.roleId;
    const stackId = req.params.stackId;
    if (!roleId || !stackId) {
      res.status(400).json({ error: 'invalid_params' });
      return;
    }

    const full = await readCourseBundle(roleId, stackId);
    if (!full) {
      res.status(404).json({ error: 'course_not_found', roleId, stackId });
      return;
    }

    const unlocked = requestIsUnlocked(req.header('authorization') ?? undefined);
    const course = unlocked ? full : toDemoCourse(full);

    res.setHeader('Cache-Control', unlocked ? CONTENT_CACHE_CONTROL : 'private, no-store');
    res.json({ course, demo: !unlocked });
  } catch (error) {
    next(error);
  }
});
