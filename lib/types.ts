export type ProviderName =
  | 'remotive'
  | 'arbeitnow'
  | 'remoteok'
  | 'themuse'
  | 'weworkremotely'
  | 'adzuna'
  | 'jooble'
  | 'jsearch'
  | 'serpapi_google_jobs'
  | 'indeed_manual'
  | 'linkedin_manual'
  | 'hellowork_manual'
  | 'greenhouse_boards'
  | 'lever_boards';

export type ProviderMode = 'api' | 'rss' | 'manual_link' | 'paid_api';

export type ProviderInfo = {
  name: ProviderName;
  label: string;
  mode: ProviderMode;
  paid: boolean;
  needs_key: boolean;
  reliability: 'high' | 'medium' | 'manual';
  note: string;
};

export type AppConfig = {
  id?: number;
  keywords: string[];
  excluded_keywords: string[];
  locations: string[];
  min_salary: number;
  auto_apply_enabled: boolean;
  telegram_enabled: boolean;
  remote_only: boolean;
  max_jobs_per_run: number;
  allow_paid_providers: boolean;
  providers: Record<ProviderName, boolean>;
  indeed_countries: string[];
  adzuna_country: string;
  greenhouse_company_slugs: string[];
  lever_company_slugs: string[];
};

export type Job = {
  id?: string;
  source: ProviderName | string;
  source_external_id?: string | null;
  title: string;
  company?: string | null;
  location?: string | null;
  url: string;
  description?: string | null;
  salary_min?: number | null;
  salary_max?: number | null;
  currency?: string | null;
  remote: boolean;
  published_at?: string | null;
  score?: number;
  matched_keywords?: string[];
  status?: 'discovered' | 'notified' | 'ready_to_apply' | 'applied' | 'failed' | 'ignored' | 'search_link';
  proof_url?: string | null;
  proof_note?: string | null;
  raw?: unknown;
  created_at?: string;
};

export type SearchInput = {
  query?: string;
  location?: string;
  notify?: boolean;
};

export type SearchResult = {
  inserted: number;
  duplicates: number;
  notified: number;
  applied: number;
  jobs: Job[];
};
