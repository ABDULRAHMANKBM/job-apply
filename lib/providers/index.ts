import type { AppConfig, Job, ProviderName } from '../types';
import { paidProviders } from '../providerRegistry';
import { searchRemotive } from './remotive';
import { searchArbeitnow } from './arbeitnow';
import { searchAdzuna } from './adzuna';
import { searchJooble } from './jooble';
import { searchRemoteOk } from './remoteok';
import { searchTheMuse } from './themuse';
import { searchWeWorkRemotely } from './weworkremotely';
import { searchJSearch } from './jsearch';
import { searchSerpApiGoogleJobs } from './serpapiGoogleJobs';
import { indeedManualLinks, linkedinManualLinks, helloworkManualLinks } from './manualLinks';
import { searchGreenhouseBoards } from './greenhouse';
import { searchLeverBoards } from './lever';

function enabled(config: AppConfig, name: ProviderName) {
  if (!config.providers[name]) return false;
  if (!config.allow_paid_providers && paidProviders.includes(name)) return false;
  return true;
}

export async function searchProviders(query: string, location: string, config: AppConfig): Promise<{ jobs: Job[]; errors: string[] }> {
  const jobs: Job[] = [];
  const errors: string[] = [];
  const tasks: Array<Promise<Job[]>> = [];

  if (enabled(config, 'remotive')) tasks.push(searchRemotive(query));
  if (enabled(config, 'arbeitnow')) tasks.push(searchArbeitnow(query));
  if (enabled(config, 'remoteok')) tasks.push(searchRemoteOk(query));
  if (enabled(config, 'themuse')) tasks.push(searchTheMuse(query, location));
  if (enabled(config, 'weworkremotely')) tasks.push(searchWeWorkRemotely(query));
  if (enabled(config, 'adzuna')) tasks.push(searchAdzuna(query, location, config.adzuna_country));
  if (enabled(config, 'jooble')) tasks.push(searchJooble(query, location));
  if (enabled(config, 'jsearch')) tasks.push(searchJSearch(query, location));
  if (enabled(config, 'serpapi_google_jobs')) tasks.push(searchSerpApiGoogleJobs(query, location));
  if (enabled(config, 'greenhouse_boards')) tasks.push(searchGreenhouseBoards(query, config.greenhouse_company_slugs || []));
  if (enabled(config, 'lever_boards')) tasks.push(searchLeverBoards(query, config.lever_company_slugs || []));

  if (enabled(config, 'indeed_manual')) jobs.push(...indeedManualLinks(query, location, config));
  if (enabled(config, 'linkedin_manual')) jobs.push(...linkedinManualLinks(query, location));
  if (enabled(config, 'hellowork_manual')) jobs.push(...helloworkManualLinks(query, location));

  const settled = await Promise.allSettled(tasks);
  for (const item of settled) {
    if (item.status === 'fulfilled') jobs.push(...item.value);
    else errors.push(item.reason?.message || String(item.reason));
  }
  return { jobs, errors };
}
