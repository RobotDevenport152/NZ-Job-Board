# Prompt 02 — Eligibility Service + Job Posting CRUD

## Pre-condition

Prompt 01 is complete. Auth middleware is working.

---

## Objective

1. Build the `eligibility.service.ts` — the pure function at the heart of the research
2. Build the Job Posting CRUD module (employer-facing)

The eligibility service is the most important unit of code in this project.
It must be fully typed, fully tested, and have zero business logic leakage into routes.

---

## Part A — Eligibility Service

### `server/src/types/visa.ts`

Define all enums here. Import everywhere else — never re-define:

```typescript
export enum VisaEligibility {
  NZ_CITIZEN_PR = 'NZ_CITIZEN_PR',
  WORK_VISA     = 'WORK_VISA',
  SPONSORSHIP   = 'SPONSORSHIP',
  OPEN          = 'OPEN',
}

export enum CandidateVisaStatus {
  CITIZEN                      = 'CITIZEN',
  PERMANENT_RESIDENT           = 'PERMANENT_RESIDENT',
  WORK_VISA_OPEN               = 'WORK_VISA_OPEN',
  WORK_VISA_EMPLOYER_SPECIFIC  = 'WORK_VISA_EMPLOYER_SPECIFIC',
  STUDENT_VISA                 = 'STUDENT_VISA',
  VISITOR_VISA                 = 'VISITOR_VISA',
}

export interface EligibilityResult {
  eligible: boolean;
  reason: string | null;  // null when eligible, human-readable string when not
}
```

### `server/src/services/eligibility.service.ts`

A single pure function — no database calls, no side effects:

```typescript
export function checkEligibility(
  jobRequirement: VisaEligibility,
  candidateStatus: CandidateVisaStatus
): EligibilityResult
```

Implement using the matrix in CLAUDE.md.
Return `{ eligible: true, reason: null }` or
`{ eligible: false, reason: "This role requires NZ Citizenship or PR. Your current status is Work Visa (Open)." }`

The `reason` string must be human-readable — it appears directly in the UI.
Format: `"This role requires [job requirement description]. Your current visa status ([candidate status]) does not meet this requirement."`

### `server/src/services/eligibility.service.test.ts`

Test EVERY cell in the matrix — 30 test cases minimum (6 candidate statuses × 5 job requirements).
Use `describe` blocks per job requirement type.

```typescript
describe('checkEligibility — NZ_CITIZEN_PR jobs', () => {
  it('CITIZEN can apply', () => {
    const result = checkEligibility(VisaEligibility.NZ_CITIZEN_PR, CandidateVisaStatus.CITIZEN);
    expect(result.eligible).toBe(true);
    expect(result.reason).toBeNull();
  });
  it('WORK_VISA_OPEN cannot apply — returns human-readable reason', () => {
    const result = checkEligibility(VisaEligibility.NZ_CITIZEN_PR, CandidateVisaStatus.WORK_VISA_OPEN);
    expect(result.eligible).toBe(false);
    expect(result.reason).toMatch(/NZ Citizenship or Permanent Residency/);
  });
  // ... all 6 candidate statuses
});
```

Coverage target: **100% lines and branches** for this file.

---

## Part B — Job Posting CRUD

### `server/src/models/Job.ts`

```typescript
export interface IJob {
  _id: string;
  title: string;
  description: string;
  company: string;
  location: string;
  salaryMin?: number;
  salaryMax?: number;
  remote: boolean;
  skills: string[];
  experienceLevel: 'graduate' | 'junior' | 'mid' | 'senior';
  visaEligibility: VisaEligibility;  // required, enum
  employerId: Types.ObjectId;        // ref: 'User'
  status: 'active' | 'closed';
  createdAt: Date;
  updatedAt: Date;
}
```

Add compound index: `{ visaEligibility: 1, location: 1, status: 1 }` — used by search.

### `server/src/validators/job.validator.ts`

Zod schema for create + update:
- `title`: string, min 3, max 120
- `description`: string, min 20, max 5000
- `company`: string, min 2, max 100
- `location`: string, min 2, max 100
- `salaryMin` / `salaryMax`: optional positive numbers; if both present, max ≥ min
- `remote`: boolean, default false
- `skills`: array of strings, max 20 items
- `experienceLevel`: enum
- `visaEligibility`: **required** — VisaEligibility enum

### `server/src/services/job.service.ts`

- `createJob(data, employerId)` → created job document
- `getJobById(jobId)` → job or null
- `updateJob(jobId, data, employerId)` → updated job or null; throw 403 if employerId mismatch
- `deleteJob(jobId, employerId)` → soft delete (set `status: 'closed'`); throw 403 if mismatch
- `getEmployerJobs(employerId)` → array of jobs for this employer

### `server/src/controllers/job.controller.ts` + `routes/job.routes.ts`

```
POST   /api/v1/jobs              authenticate + requireRole('employer') → createJob
GET    /api/v1/jobs/:id          public                                  → getJobById
PUT    /api/v1/jobs/:id          authenticate + requireRole('employer') → updateJob
DELETE /api/v1/jobs/:id          authenticate + requireRole('employer') → deleteJob
GET    /api/v1/jobs/mine         authenticate + requireRole('employer') → getEmployerJobs
```

Add `requireRole` middleware to `server/src/middleware/requireRole.ts`:
```typescript
export const requireRole = (role: 'candidate' | 'employer') =>
  (req: Request, res: Response, next: NextFunction) => {
    if (req.user?.role !== role) {
      return res.status(403).json({ success: false, error: 'Forbidden: wrong role' });
    }
    next();
  };
```

### Tests

`server/src/routes/job.routes.test.ts`:
- Employer can create a job with valid body → 201
- Employer receives 422 for missing `visaEligibility` field
- Employer can update their own job → 200
- Employer cannot update another employer's job → 403
- Candidate cannot create a job → 403
- Unauthenticated request cannot create a job → 401
- Public can fetch a job by ID → 200
- Fetching a non-existent job → 404

---

## Verification

```bash
# Create employer
EMPLOYER_TOKEN=$(curl -s -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"employer@test.com","password":"password123","role":"employer"}' \
  | jq -r '.data.token')

# Post a job
curl -X POST http://localhost:5000/api/v1/jobs \
  -H "Authorization: Bearer $EMPLOYER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Graduate Software Developer",
    "description": "We are looking for a passionate graduate developer to join our team and work on modern web applications.",
    "company": "Datacom",
    "location": "Auckland",
    "remote": true,
    "skills": ["React", "Node.js"],
    "experienceLevel": "graduate",
    "visaEligibility": "WORK_VISA",
    "salaryMin": 65000,
    "salaryMax": 80000
  }'
# Expected: 201 with job document including visaEligibility: "WORK_VISA"

# Run tests
cd server && npm test -- --coverage
# eligibility.service.test.ts must show 100% branch coverage
```

Commit: `feat(jobs): eligibility service + job posting CRUD`
