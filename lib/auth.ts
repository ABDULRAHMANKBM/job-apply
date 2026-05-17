import { NextRequest } from 'next/server';
import { env } from './env';

export const ADMIN_SESSION_COOKIE = 'jobpilot_admin_session';

function bearer(req: NextRequest) {
  const auth = req.headers.get('authorization') || '';
  return auth.toLowerCase().startsWith('bearer ') ? auth.slice(7).trim() : '';
}

export function hasAdminSession(req: NextRequest) {
  const session = req.cookies.get(ADMIN_SESSION_COOKIE)?.value || '';
  return Boolean(session && session === env.adminToken());
}

export function requireAdmin(req: NextRequest) {
  const bearerToken = bearer(req);
  const cookieToken = req.cookies.get(ADMIN_SESSION_COOKIE)?.value || '';

  if (bearerToken === env.adminToken() || cookieToken === env.adminToken()) {
    return null;
  }

  return Response.json({ error: 'Unauthorized admin request' }, { status: 401 });
}

export function requireCron(req: NextRequest) {
  if (bearer(req) !== env.cronSecret()) {
    return Response.json({ error: 'Unauthorized cron request' }, { status: 401 });
  }
  return null;
}
