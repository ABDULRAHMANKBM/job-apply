import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { listJobs } from '@/lib/jobs';

export async function GET(req: NextRequest) {
  const denied = requireAdmin(req); if (denied) return denied;
  const sp = req.nextUrl.searchParams;
  const limit = Number(sp.get('limit') || 100);
  const q = sp.get('q') || undefined;
  const dateFrom = sp.get('dateFrom') || undefined;
  const dateTo = sp.get('dateTo') || undefined;
  const sort = (sp.get('sort') || 'published_desc') as any;
  return Response.json(await listJobs({ limit, q, dateFrom, dateTo, sort }));
}
