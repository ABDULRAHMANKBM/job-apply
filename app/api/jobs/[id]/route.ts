import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getJobById } from '@/lib/jobs';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = requireAdmin(req); if (denied) return denied;
  const { id } = await params;
  return Response.json(await getJobById(id));
}
