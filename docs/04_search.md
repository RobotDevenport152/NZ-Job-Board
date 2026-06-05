# Prompt 04 — Visa-Aware Job Search & Filter

## Pre-condition

Prompts 00–03 complete. Jobs and profiles exist in DB.

---

## Objective

Build the `GET /api/v1/jobs/search` endpoint — the feature that directly resolves
Research Gaps 1 and 3. When a logged-in candidate calls this endpoint,
the server automatically injects their visa status as a default filter.
They see only compatible roles unless they explicitly opt out.

This endpoint will be the subject of the k6 load test (p95 ≤ 300ms at 50 VUs).

---

## Query Parameters

| Param | Type | Description |
|-------|------|-------------|
| `keyword` | string | Searches `title`, `company`, `description` (text index) |
| `location` | string | Partial match, case-insensitive |
| `visaFilter` | VisaEligibility enum | Override automatic visa filter |
| `showAll` | boolean | If `true`, disables visa filter entirely (for testing) |
| `experienceLevel` | enum | graduate, junior, mid, senior |
| `remote` | boolean | Filter remote-friendly roles |
| `salaryMin` | number | Minimum salaryMax ≥ this value |
| `page` | number | Default 1 |
| `limit` | number | Default 20, max 50 |

---

## Automatic Visa Filter Logic

```
if (user is authenticated AND user is a candidate AND showAll !== true):
  fetch candidate's visaStatus from profile
  compute compatible visaEligibility values using eligibilityService
  inject as default filter (can be overridden by explicit visaFilter param)
else:
  no visa filter applied (public / employer browsing)
```

Compatibility mapping for the filter injection:
- `CITIZEN` / `PERMANENT_RESIDENT` → eligible for all 4 job types
- `WORK_VISA_OPEN` → eligible for `WORK_VISA`, `SPONSORSHIP`, `OPEN`
- `WORK_VISA_EMPLOYER_SPECIFIC` → eligible for `SPONSORSHIP`, `OPEN`
- `STUDENT_VISA` → eligible for `OPEN` only
- `VISITOR_VISA` → eligible for `OPEN` only

Add a helper: `getCompatibleVisaRequirements(status: CandidateVisaStatus): VisaEligibility[]`
in `eligibility.service.ts`. Write tests for this too.

---

## Implementation

### `server/src/services/search.service.ts`

```typescript
interface SearchParams {
  keyword?: string;
  location?: string;
  visaFilter?: VisaEligibility[];   // already resolved — array of compatible values
  experienceLevel?: string;
  remote?: boolean;
  salaryMin?: number;
  page: number;
  limit: number;
}

interface SearchResult {
  jobs: IJob[];
  total: number;
  page: number;
  totalPages: number;
}

async function searchJobs(params: SearchParams): Promise<SearchResult>
```

Build the Mongoose query dynamically:
- Start with `{ status: 'active' }` as base filter
- Add `visaEligibility: { $in: params.visaFilter }` if filter provided
- Add `location: { $regex: params.location, $options: 'i' }` if provided
- Add text search if `keyword` provided (requires text index)
- Add `remote: true` if requested
- Add `salaryMax: { $gte: params.salaryMin }` if provided
- Paginate with `.skip((page-1)*limit).limit(limit)`
- Sort: `{ createdAt: -1 }` (newest first)

### MongoDB Indexes to add to Job schema

```typescript
// Text index for keyword search
JobSchema.index({ title: 'text', company: 'text', description: 'text' });

// Compound index for filtered search (matches the query pattern)
JobSchema.index({ status: 1, visaEligibility: 1, location: 1 });
JobSchema.index({ status: 1, visaEligibility: 1, experienceLevel: 1 });
JobSchema.index({ status: 1, visaEligibility: 1, remote: 1 });
```

### `server/src/routes/search.routes.ts`

```
GET /api/v1/jobs/search   → optionalAuth → searchController
```

`optionalAuth` middleware: like `authenticate` but does NOT return 401 if no token —
it just doesn't set `req.user`. Create this in middleware folder.

### `server/src/controllers/search.controller.ts`

- Parse + validate query params (use Zod with `.optional()` fields)
- If authenticated candidate: call `getCompatibleVisaRequirements` to build visa filter
- Call `searchJobs` service
- Return `200 { success: true, data: { jobs, total, page, totalPages, visaFilterApplied: boolean } }`

The `visaFilterApplied` field tells the frontend whether results were automatically filtered —
needed for the "Showing X roles matching your visa status" UI message.

---

## Tests

`server/src/services/search.service.test.ts`:
- Returns only active jobs
- Filters by visa eligibility correctly
- Keyword search matches title and company
- Location filter is case-insensitive
- Pagination works: page 2 returns different results
- Returns empty array (not error) when no results

`server/src/services/eligibility.service.test.ts` (additions):
- `getCompatibleVisaRequirements(CITIZEN)` returns all 4 visa types
- `getCompatibleVisaRequirements(WORK_VISA_OPEN)` returns `[WORK_VISA, SPONSORSHIP, OPEN]`
- `getCompatibleVisaRequirements(VISITOR_VISA)` returns `[OPEN]` only

---

## k6 Load Test Script

Create `server/k6/search.load.test.js`:

```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 50,
  duration: '60s',
  thresholds: {
    http_req_duration: ['p(95)<300'],   // p95 must be under 300ms
    http_req_failed: ['rate<0.01'],      // <1% errors
  },
};

export default function () {
  const params = [
    '/api/v1/jobs/search',
    '/api/v1/jobs/search?location=Auckland',
    '/api/v1/jobs/search?visaFilter=WORK_VISA&location=Auckland',
    '/api/v1/jobs/search?keyword=developer&page=1',
  ];

  const url = `http://localhost:5000${params[Math.floor(Math.random() * params.length)]}`;
  const res = http.get(url);

  check(res, {
    'status is 200': (r) => r.status === 200,
    'has jobs array': (r) => JSON.parse(r.body).data.jobs !== undefined,
    'response time < 300ms': (r) => r.timings.duration < 300,
  });

  sleep(0.1);
}
```

---

## Seed Data Script

Create `server/src/scripts/seed.ts` to populate the DB with realistic test data:
- 5 employers
- 50 jobs with varied visaEligibility, location, skills, salary
- Distribution: ~10 NZ_CITIZEN_PR, ~15 WORK_VISA, ~10 SPONSORSHIP, ~15 OPEN
- Locations: Auckland, Wellington, Christchurch, Remote

```bash
cd server && npx ts-node src/scripts/seed.ts
```

---

## Verification

```bash
# Seed the database
cd server && npx ts-node src/scripts/seed.ts

# Public search (no auth) — no visa filter
curl "http://localhost:5000/api/v1/jobs/search?location=Auckland"
# Expected: 200, visaFilterApplied: false, mix of visa types

# Authenticated candidate with WORK_VISA_OPEN — auto-filtered
CANDIDATE_TOKEN="<token>"
curl "http://localhost:5000/api/v1/jobs/search?location=Auckland" \
  -H "Authorization: Bearer $CANDIDATE_TOKEN"
# Expected: 200, visaFilterApplied: true, ONLY WORK_VISA + SPONSORSHIP + OPEN jobs

# Verify no NZ_CITIZEN_PR jobs in result
curl "http://localhost:5000/api/v1/jobs/search" \
  -H "Authorization: Bearer $CANDIDATE_TOKEN" \
  | jq '.data.jobs[].visaEligibility' | grep NZ_CITIZEN_PR
# Expected: NO OUTPUT (none should appear)

# Run k6 load test (requires k6 installed)
k6 run server/k6/search.load.test.js
# Expected: p95 < 300ms

cd server && npm test -- --coverage
```

Commit: `feat(search): visa-aware job search with auto-filter injection and load test`
