import { supabaseAdmin } from './supabase/server';
import type { AppConfig } from './types';
import { providerDefaults } from './providerRegistry';

export const defaultConfig: AppConfig = {
  keywords: ['react', 'typescript', 'node.js', 'full stack'],
  excluded_keywords: ['senior staff', 'principal', 'unpaid', 'internship only'],
  locations: ['remote', 'france', 'united arab emirates', 'qatar'],
  min_salary: 0,
  auto_apply_enabled: false,
  telegram_enabled: true,
  remote_only: true,
  max_jobs_per_run: 40,
  allow_paid_providers: false,
  providers: providerDefaults,
  indeed_countries: ['fr', 'ae', 'qa', 'sa', 'de', 'gb', 'us'],
  adzuna_country: 'fr',
  greenhouse_company_slugs: [],
  lever_company_slugs: []
};

export async function getConfig(): Promise<AppConfig> {
  const db = supabaseAdmin();
  const { data, error } = await db.from('app_config').select('*').eq('id', 1).single();
  if (error || !data) return defaultConfig;
  return {
    ...defaultConfig,
    ...data,
    providers: { ...defaultConfig.providers, ...(data.providers || {}) },
    indeed_countries: data.indeed_countries || defaultConfig.indeed_countries,
    greenhouse_company_slugs: data.greenhouse_company_slugs || [],
    lever_company_slugs: data.lever_company_slugs || []
  };
}

export async function updateConfig(config: AppConfig) {
  const db = supabaseAdmin();
  const payload = { ...config, id: 1 };
  const { data, error } = await db.from('app_config').upsert(payload).select('*').single();
  if (error) throw error;
  return data;
}
