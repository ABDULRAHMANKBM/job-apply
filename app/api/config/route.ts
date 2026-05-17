import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getConfig, updateConfig } from '@/lib/config';
import { requireAdmin } from '@/lib/auth';
import { providerRegistry } from '@/lib/providerRegistry';

const providerSchemaShape = Object.fromEntries(providerRegistry.map(p => [p.name, z.boolean().default(false)]));

const schema = z.object({
  keywords: z.array(z.string()).default([]),
  excluded_keywords: z.array(z.string()).default([]),
  locations: z.array(z.string()).default([]),
  min_salary: z.coerce.number().min(0).default(0),
  auto_apply_enabled: z.boolean().default(false),
  telegram_enabled: z.boolean().default(true),
  remote_only: z.boolean().default(true),
  max_jobs_per_run: z.coerce.number().min(1).max(100).default(25),
  allow_paid_providers: z.boolean().default(false),
  providers: z.object(providerSchemaShape),
  indeed_countries: z.array(z.string()).default(['fr', 'ae', 'qa']),
  adzuna_country: z.string().default('fr'),
  greenhouse_company_slugs: z.array(z.string()).default([]),
  lever_company_slugs: z.array(z.string()).default([])
});

export async function GET(req: NextRequest) {
  const denied = requireAdmin(req); if (denied) return denied;
  return Response.json(await getConfig());
}

export async function PUT(req: NextRequest) {
  const denied = requireAdmin(req); if (denied) return denied;
  const body = await req.json();
  const config = schema.parse(body);
  const updated = await updateConfig(config);
  return Response.json(updated);
}
