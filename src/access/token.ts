import { createHmac, timingSafeEqual } from 'node:crypto';

const TOKEN_PURPOSE = 'readystate-access-v1';

/** Stable token derived from ACCESS_CODE — no server-side session store. */
export function mintAccessToken(accessCode: string): string {
  return createHmac('sha256', accessCode).update(TOKEN_PURPOSE).digest('hex');
}

export function verifyAccessToken(
  accessCode: string | undefined,
  token: string | undefined,
): boolean {
  if (!accessCode || !token) return false;
  const expected = mintAccessToken(accessCode);
  const a = Buffer.from(expected);
  const b = Buffer.from(token);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/** Extract Bearer token from Authorization header. */
export function readBearerToken(header: string | undefined): string | undefined {
  if (!header) return undefined;
  const match = /^Bearer\s+(\S+)$/i.exec(header.trim());
  return match?.[1];
}
