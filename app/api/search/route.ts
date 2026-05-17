import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { runJobDiscovery } from '@/lib/jobs';

const schema = z.object({
  query: z.string().optional(),
  location: z.string().optional(),
  notify: z.boolean().optional()
});

export async function POST(req: NextRequest) {
  const denied = requireAdmin(req); if (denied) return denied;
  const input = schema.parse(await req.json());
  const result = await runJobDiscovery(input);
  return Response.json(result);
}
