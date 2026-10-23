import { Router } from 'express';

import { mintAccessToken, verifyAccessToken, readBearerToken } from '../access/token.js';
import { env } from '../env.js';

export const accessRouter = Router();

type UnlockBody = {
  code?: unknown;
};

accessRouter.post('/access/unlock', (req, res) => {
  if (!env.accessCode) {
    res.status(503).json({
      error: 'access_not_configured',
      message: 'ACCESS_CODE is not set on this server.',
    });
    return;
  }

  const body = req.body as UnlockBody;
  const code = typeof body.code === 'string' ? body.code.trim() : '';
  if (!code || code !== env.accessCode) {
    res.status(401).json({ error: 'invalid_code' });
    return;
  }

  res.json({
    token: mintAccessToken(env.accessCode),
    demo: false,
  });
});

accessRouter.get('/access', (req, res) => {
  const configured = Boolean(env.accessCode);
  const token = readBearerToken(req.header('authorization') ?? undefined);
  const unlocked = !configured || verifyAccessToken(env.accessCode, token);
  res.json({
    configured,
    demo: !unlocked,
  });
});
