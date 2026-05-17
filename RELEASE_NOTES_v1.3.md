# JobPilot AI v1.3 - Website Job Results + Details

## Added

- Search page now shows all saved jobs from the database, not only the jobs inserted during the latest search.
- After every live search, the page refreshes the DB list automatically.
- Duplicate live matches are now returned from the existing database record, so you can still see them in the website list.
- Every job card has:
  - View details
  - Open provider
  - Open proof, if available
- Added a full job details page at `/jobs/[id]`.
- Added filters on the Search page:
  - Search by title, company, source, or location
  - Published from date
  - Published to date
  - Sort by publish date, saved date, or score
- Added `/api/jobs` query params:
  - `q`
  - `dateFrom`
  - `dateTo`
  - `sort`
  - `limit`
- Added `/api/jobs/[id]` endpoint.

## Notes

The database still prevents duplicate rows using unique constraints on `(source, source_external_id)` and `url`. This is intentional. Duplicate matches from live providers are shown by fetching their already-saved database row instead of inserting a second copy.
