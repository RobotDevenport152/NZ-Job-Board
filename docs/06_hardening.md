# Prompt 06 — Hardening & Evaluation Readiness

## Pre-condition

Prompts 00–05 complete. Full stack running end-to-end.

---

## Objective

Bring the project to a state where it can be submitted for academic evaluation.
No new features — this prompt is entirely about quality gates, test coverage,
and making sure every evaluation criterion in the PPT Slide 10 can be demonstrated.

---

## Task 1 — Coverage Audit

Run the full test suite and identify any file below 70%:

```bash
cd server && npm test -- --coverage --coverageReporters=text
```

For any service or controller file below 70% line coverage, add the missing tests.
Priority order:
1. `eligibility.service.ts` — must be 100% branch (non-negotiable)
2. `application.service.ts` — must cover the gate logic thoroughly
3. `auth.service.ts`
4. `job.service.ts`
5. `search.service.ts`
6. Route-level integration tests

Do not pad coverage with trivial tests. Every test must assert meaningful behaviour.

---

## Task 2 — ESLint Zero-Error Sweep

```bash
cd server && npm run lint
cd ../client && npx eslint src --ext .ts,.tsx
```

Fix every error. Common issues to look for:
- `@typescript-eslint/no-explicit-any` violations
- Unused imports
- Missing return types on exported functions
- `no-floating-promises` — any async call without await or `.catch()`

After fixing, both linters must report 0 errors and 0 warnings.

---

## Task 3 — TypeScript Strict Audit

```bash
cd server && npx tsc --noEmit
cd ../client && npx tsc --noEmit
```

Fix every type error. Zero errors required before submission.

---

## Task 4 — Global Error Handler

Ensure `server/src/middleware/errorHandler.ts` catches all unhandled errors:

```typescript
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Mongoose validation errors
  if (err.name === 'ValidationError') {
    return res.status(422).json({ success: false, error: err.message });
  }
  // Mongoose duplicate key
  if ((err as any).code === 11000) {
    return res.status(409).json({ success: false, error: 'Duplicate entry' });
  }
  // JWT errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, error: 'Invalid or expired token' });
  }
  // Default
  console.error(err);
  return res.status(500).json({ success: false, error: 'Internal server error' });
};
```

This must be the LAST middleware registered in `index.ts`.
All controllers must use `next(err)` pattern — no `try/catch` returning raw 500s.

---

## Task 5 — Rate Limiting

Add `express-rate-limit` to protect auth endpoints:

```bash
cd server && npm install express-rate-limit
```

Apply to auth routes only (not search — search needs to handle k6 load):
```typescript
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,                   // 20 attempts per IP
  message: { success: false, error: 'Too many requests, try again later' },
});

router.post('/register', authLimiter, ...);
router.post('/login', authLimiter, ...);
```

---

## Task 6 — k6 Full Load Test

Make sure MongoDB has ≥100 seed jobs before running.

```bash
k6 run server/k6/search.load.test.js
```

Expected output:
```
✓ status is 200
✓ has jobs array
✓ response time < 300ms

http_req_duration: p(95) < 300ms  ✓
http_req_failed:   rate < 1%      ✓
```

If p95 exceeds 300ms, run `EXPLAIN` on the search query:

```javascript
// In MongoDB shell or Compass
db.jobs.find({ status: 'active', visaEligibility: { $in: ['WORK_VISA', 'SPONSORSHIP', 'OPEN'] } })
       .explain('executionStats')
```

The plan must show `IXSCAN` not `COLLSCAN`. If it shows `COLLSCAN`, the indexes
from Prompt 04 were not created — add them and retry.

---

## Task 7 — Lighthouse CI

```bash
cd client && npm run build
npx serve dist -p 5173 &
npx lighthouse http://localhost:5173/jobs --output json --output-path lighthouse.json
cat lighthouse.json | jq '{
  performance: .categories.performance.score,
  accessibility: .categories.accessibility.score,
  bestPractices: .categories["best-practices"].score
}'
```

All three scores must be ≥ 0.80 (Lighthouse outputs 0–1).

Common fixes if below 80:
- Performance: add `loading="lazy"` to images, ensure Vite splits chunks properly
- Accessibility: all form inputs need `<label>`, all buttons need accessible names,
  colour contrast must meet WCAG AA (Tailwind's `text-gray-500` on white passes)
- Best practices: no console errors in production build

---

## Task 8 — Docker Production Build

```bash
# Build production image
docker build --target production -t nz-job-board-server ./server

# Verify image size is reasonable (<200MB)
docker images nz-job-board-server

# Test production image boots
docker run --rm -e MONGODB_URI=mongodb://localhost:27017/test \
  -e JWT_SECRET=test -e PORT=5000 \
  -p 5000:5000 nz-job-board-server &
sleep 3
curl http://localhost:5000/api/v1/health
# Expected: { "ok": true }
```

---

## Task 9 — README

Create `README.md` at monorepo root with:
- Project description (one paragraph referencing the research purpose)
- Quick start (5 commands to get running with Docker)
- Architecture overview (reference `docs/ARCHITECTURE.md`)
- Evaluation commands:
  - `npm test` (in server/)
  - `k6 run server/k6/search.load.test.js`
  - `npx lighthouse http://localhost:5173/jobs`
- Environment variables table
- API endpoint reference (link to `docs/API_SPEC.md`)

---

## Final Checklist

Before declaring the project complete, verify EVERY item:

**Code quality:**
- [ ] `cd server && npm test -- --coverage` → overall ≥70%, eligibility.service = 100%
- [ ] `cd server && npm run lint` → 0 errors
- [ ] `cd server && npx tsc --noEmit` → 0 errors
- [ ] `cd client && npx tsc --noEmit` → 0 errors

**Functionality:**
- [ ] `docker compose up` brings up all three services cleanly
- [ ] `GET /api/v1/health` returns 200
- [ ] Candidate can register, create profile, search jobs, apply to compatible, be blocked from incompatible
- [ ] Employer can register, post job with visaEligibility, view applicants
- [ ] Visa auto-filter injects correct compatible statuses for logged-in candidates

**Performance:**
- [ ] k6: p95 ≤ 300ms at 50 VUs
- [ ] Lighthouse: performance ≥ 80, accessibility ≥ 80, best practices ≥ 80

**Evidence for research:**
- [ ] `eligibility.service.test.ts` has tests for all 30 matrix cells
- [ ] `application.service.test.ts` proves 403 is returned for ineligible applications
- [ ] `application.service.test.ts` proves Application document is NOT created when blocked

Commit: `chore(hardening): coverage audit, linting, rate limiting, final quality gates`
