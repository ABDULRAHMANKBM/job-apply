import { NextRequest } from 'next/server';
import { env } from './env';

function bearer(req: NextRequest) {
  const auth = req.headers.get('authorization') || '';
  return auth.toLowerCase().startsWith('bearer ') ? auth.slice(7).trim() : '';
}

export function requireAdmin(req: NextRequest) {
  if (bearer(req) !== env.adminToken()) {
    return Response.json({ error: 'Unauthorized admin request' }, { status: 401 });
  }
  return null;
}

export function requireCron(req: NextRequest) {
  if (bearer(req) !== env.cronSecret()) {
    return Response.json({ error: 'Unauthorized cron request' }, { status: 401 });
  }
  return null;
}
