# Prompt 03 — Candidate Profile + Application Submission

## Pre-condition

Prompt 02 is complete. Eligibility service has 100% branch coverage.

---

## Objective

1. Candidate Profile CRUD — visa status as a structured enum field
2. Application submission with the eligibility gate — the core UX research artefact

The application submission flow is the single most important user-facing feature.
When a candidate tries to apply, the server calls `checkEligibility` first.
An ineligible application must return `403` with a human-readable reason.
This is what the user testing will measure. Do not cut corners here.

---

## Part A — Candidate Profile

### `server/src/models/CandidateProfile.ts`

```typescript
export interface ICandidateProfile {
  _id: string;
  userId: Types.ObjectId;          // ref: 'User', unique — one profile per user
  visaStatus: CandidateVisaStatus; // required enum
  visaExpiryDate?: Date;           // optional; required for non-citizen statuses
  skills: string[];
  experienceYears: number;
  experience: Array<{
    title: string;
    company: string;
    startDate: Date;
    endDate?: Date;
    current: boolean;
    description?: string;
  }>;
  education: Array<{
    institution: string;
    degree: string;
    field: string;
    graduationYear: number;
  }>;
  headline?: string;               // e.g. "Graduate Full-Stack Developer"
  createdAt: Date;
  updatedAt: Date;
}
```

Index: `{ userId: 1 }` unique.

### `server/src/validators/profile.validator.ts`

Key validations:
- `visaStatus`: required, CandidateVisaStatus enum
- `visaExpiryDate`: if provided, must be a future date (`.refine(d => d > new Date(), ...)`)
- `experienceYears`: non-negative integer
- `skills`: max 30 items, each string max 50 chars

### `server/src/services/profile.service.ts`

- `upsertProfile(userId, data)` → creates or updates the candidate's profile
- `getProfileByUserId(userId)` → profile or null
- `getProfileById(profileId)` → profile or null

### Routes

```
POST   /api/v1/profiles          authenticate + requireRole('candidate') → upsertProfile
GET    /api/v1/profiles/me       authenticate + requireRole('candidate') → getMyProfile
GET    /api/v1/profiles/:id      authenticate (any role)                 → getProfileById
```

---

## Part B — Application Submission

### `server/src/models/Application.ts`

```typescript
export interface IApplication {
  _id: string;
  jobId: Types.ObjectId;           // ref: 'Job'
  candidateId: Types.ObjectId;     // ref: 'User'
  status: 'pending' | 'reviewed' | 'shortlisted' | 'rejected';
  eligibilityCheckPassed: boolean; // audit field — always stored
  coverNote?: string;
  appliedAt: Date;
  updatedAt: Date;
}
```

Compound index: `{ jobId: 1, candidateId: 1 }` unique — prevents duplicate applications.

### `server/src/services/application.service.ts`

```typescript
async function submitApplication(
  jobId: string,
  candidateUserId: string,
  coverNote?: string
): Promise<IApplication>
```

This function must:
1. Fetch the job by `jobId` — throw `404` if not found or `status: 'closed'`
2. Fetch the candidate's profile by `candidateUserId` — throw `400` if no profile exists
   (candidate must complete profile before applying)
3. Call `checkEligibility(job.visaEligibility, profile.visaStatus)`
4. If `!eligible`: throw a typed error `EligibilityError` with the reason string
   — **do not create an Application document** — nothing is saved
5. If eligible: check for existing application (duplicate) → throw `409` if found
6. Create and return the Application document with `eligibilityCheckPassed: true`

```typescript
export class EligibilityError extends Error {
  constructor(public reason: string) {
    super(reason);
    this.name = 'EligibilityError';
  }
}
```

### `server/src/controllers/application.controller.ts`

`submitApplicationController`:
- Catches `EligibilityError` → returns `403 { success: false, error: err.reason }`
- Catches duplicate (409) → returns `409 { success: false, error: "Already applied" }`
- Success → `201 { success: true, data: application }`

### Routes

```
POST  /api/v1/applications             authenticate + requireRole('candidate') → submitApplication
GET   /api/v1/applications/mine        authenticate + requireRole('candidate') → getCandidateApplications
GET   /api/v1/applications/job/:jobId  authenticate + requireRole('employer')  → getJobApplications
```

### Tests

`server/src/services/application.service.test.ts`:

Critical test cases (all required — these are your RQ1 evidence):

```typescript
describe('submitApplication — eligibility gate', () => {
  it('allows application when candidate visa matches job requirement', async () => { ... });
  it('blocks application when visa is insufficient — returns EligibilityError', async () => {
    // set up: job requires NZ_CITIZEN_PR, candidate has WORK_VISA_OPEN
    await expect(submitApplication(jobId, candidateId))
      .rejects
      .toThrow(EligibilityError);
  });
  it('stores eligibilityCheckPassed: true on successful application', async () => { ... });
  it('does NOT create Application document when eligibility fails', async () => {
    // count docs before and after — must be equal
  });
  it('returns 409 on duplicate application', async () => { ... });
  it('returns 404 when job does not exist', async () => { ... });
  it('returns 400 when candidate has no profile', async () => { ... });
});
```

Route-level test (Supertest):
- Candidate with matching visa → `POST /applications` → 201
- Candidate with mismatched visa → `POST /applications` → 403 with reason in body
- Unauthenticated → 401
- Employer trying to apply → 403

---

## Verification

```bash
# Setup
CANDIDATE_TOKEN=$(curl -s -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"candidate@test.com","password":"password123","role":"candidate"}' \
  | jq -r '.data.token')

# Create profile with WORK_VISA_OPEN
curl -X POST http://localhost:5000/api/v1/profiles \
  -H "Authorization: Bearer $CANDIDATE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "visaStatus": "WORK_VISA_OPEN",
    "visaExpiryDate": "2027-01-01",
    "skills": ["React", "TypeScript"],
    "experienceYears": 1
  }'

# Fetch job IDs (use one with WORK_VISA and one with NZ_CITIZEN_PR)
JOB_COMPATIBLE_ID="<id of WORK_VISA job>"
JOB_BLOCKED_ID="<id of NZ_CITIZEN_PR job>"

# Compatible apply — should succeed
curl -X POST http://localhost:5000/api/v1/applications \
  -H "Authorization: Bearer $CANDIDATE_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"jobId\": \"$JOB_COMPATIBLE_ID\"}"
# Expected: 201

# Incompatible apply — must be blocked
curl -X POST http://localhost:5000/api/v1/applications \
  -H "Authorization: Bearer $CANDIDATE_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"jobId\": \"$JOB_BLOCKED_ID\"}"
# Expected: 403 { "success": false, "error": "This role requires NZ Citizenship or PR..." }

cd server && npm test -- --coverage
```

Commit: `feat(applications): candidate profile + apply gate with eligibility enforcement`
