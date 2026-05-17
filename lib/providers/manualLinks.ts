import type { AppConfig, Job } from '../types';

const indeedDomains: Record<string, string> = {
  fr: 'fr.indeed.com', ae: 'ae.indeed.com', qa: 'qa.indeed.com', sa: 'sa.indeed.com',
  de: 'de.indeed.com', gb: 'uk.indeed.com', uk: 'uk.indeed.com', us: 'www.indeed.com',
  ca: 'ca.indeed.com', nl: 'nl.indeed.com', es: 'es.indeed.com', it: 'it.indeed.com'
};

export function indeedManualLinks(query: string, location: string, config: AppConfig): Job[] {
  return (config.indeed_countries || ['fr']).map(country => {
    const domain = indeedDomains[country.toLowerCase()] || `${country.toLowerCase()}.indeed.com`;
    const url = new URL(`https://${domain}/jobs`);
    url.searchParams.set('q', query);
    if (location && !/remote/i.test(location)) url.searchParams.set('l', location);
    return manualJob('indeed_manual', `Indeed ${country.toUpperCase()} search: ${query}`, country.toUpperCase(), url.toString(), 'Indeed has no public job-search API. Open this real-time search link and apply manually.');
  });
}

export function linkedinManualLinks(query: string, location: string): Job[] {
  const url = new URL('https://www.linkedin.com/jobs/search/');
  url.searchParams.set('keywords', query);
  if (location) url.searchParams.set('location', location);
  return [manualJob('linkedin_manual', `LinkedIn Jobs search: ${query}`, location || 'Global', url.toString(), 'LinkedIn job-search data is not available through a public API. Open this link and apply manually.')];
}

export function helloworkManualLinks(query: string, location: string): Job[] {
  const base = location && !/remote/i.test(location) ? `https://www.hellowork.com/fr-fr/emploi/recherche.html` : 'https://www.hellowork.com/fr-fr/emploi/recherche.html';
  const url = new URL(base);
  url.searchParams.set('k', query);
  if (location && !/remote/i.test(location)) url.searchParams.set('l', location);
  return [manualJob('hellowork_manual', `HelloWork France search: ${query}`, location || 'France', url.toString(), 'HelloWork search link for manual application. No public job-search API is included.')];
}

function manualJob(source: string, title: string, location: string, url: string, description: string): Job {
  return {
    source,
    source_external_id: url,
    title,
    company: 'Manual search provider',
    location,
    url,
    description,
    salary_min: null,
    salary_max: null,
    currency: null,
    remote: /remote/i.test(location),
    published_at: new Date().toISOString(),
    status: 'search_link',
    raw: { manual: true }
  };
}
