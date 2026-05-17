import { NextRequest } from 'next/server';
import { requireCron } from '@/lib/auth';
import { runJobDiscovery } from '@/lib/jobs';

export async function GET(req: NextRequest) {
  const denied = requireCron(req); if (denied) return denied;
  const result = await runJobDiscovery({ notify: true });
  return Response.json(result);
}
