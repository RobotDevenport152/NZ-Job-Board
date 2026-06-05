# Prompt 05 — React Frontend

## Pre-condition

Prompts 00–04 complete. All API endpoints are working and tested.

---

## Objective

Build the complete React SPA. This is the UI that will be used in the usability study
with >50 participants. Every interaction — especially the visa badge and apply gate —
must be clear, accessible, and provide explicit feedback.

---

## Architecture

### Routing (`client/src/App.tsx`)

```
/                     → redirect to /jobs
/login                → LoginPage
/register             → RegisterPage
/jobs                 → JobSearchPage   (public)
/jobs/:id             → JobDetailPage   (public)
/dashboard            → redirect by role:
                         candidate → /candidate/dashboard
                         employer  → /employer/dashboard
/candidate/dashboard  → CandidateDashboardPage  (candidate only)
/candidate/profile    → ProfileEditPage          (candidate only)
/candidate/applications → ApplicationHistoryPage (candidate only)
/employer/dashboard   → EmployerDashboardPage    (employer only)
/employer/jobs/new    → JobPostingFormPage        (employer only)
/employer/jobs/:id/edit → JobEditPage            (employer only)
```

Use `react-router-dom` v6 `<Routes>` and `<Route>`. Create a `<ProtectedRoute>` component
that checks auth and role, redirects to `/login` if unauthenticated.

### State management

Use React Context + `useReducer` for auth state — no Zustand or Redux needed at this scale.

`client/src/context/AuthContext.tsx`:
- Stores `{ token, user: { userId, role } | null }`
- Reads token from `localStorage` on mount
- Provides `login(token)`, `logout()` functions
- Axios interceptor reads from this context to inject `Authorization` header

---

## Components to Build

### `VisaBadge` — most important UI component

```tsx
interface VisaBadgeProps {
  status: 'compatible' | 'blocked' | 'sponsorship' | 'open';
  jobRequirement: VisaEligibility;
}
```

Renders a pill badge:
- `compatible`: green, shield-check icon, "Visa compatible"
- `blocked`: red, x-circle icon, "NZ Citizen / PR only" (or accurate requirement text)
- `sponsorship`: amber, info icon, "Sponsorship available"
- `open`: gray, "Open to all"

This badge appears on `JobCard` and `JobDetailPage`.
On `JobDetailPage`, if `blocked`, also show the reason sentence below the badge.

### `JobCard`

Displays job summary in search results:
- Title, company, location, salary range
- `VisaBadge` in top-right corner
- Skills chips
- If `blocked` status: apply `opacity-40` to the whole card
- Click → navigate to `/jobs/:id`

### `ApplyGate`

The core interaction component on `JobDetailPage`:
- If `compatible` or `sponsorship`: green info box + active "Apply now" button
- If `blocked`: red info box with `reason` text + disabled button
  + secondary link "Find sponsorship-eligible roles" (links to search with filter)
- If not logged in: "Login to check your eligibility" button
- After applying: success state — "Application submitted ✓" + disable button

### `JobSearchPage`

Layout: sidebar (filters) + main column (results).

Sidebar filters:
- "Match my visa" checkbox (checked by default when logged in) — maps to auto-filter
- Location dropdown
- Experience level checkboxes
- Remote toggle
- Salary range slider
- Work type chips

Main column:
- Search input (with debounce — 300ms)
- Active filter chips showing current filters with × to remove
- Result count: "X roles match your visa status (Work Visa – Open)" or "X roles found"
- `JobCard` list
- Pagination controls

Use `useSearchParams` from react-router-dom to persist filters in URL.
This allows sharing a filtered URL and browser back/forward to work.

### `JobDetailPage`

Full job description + `ApplyGate` component.
Fetch job by ID on mount. Show loading skeleton while fetching.

### `ProfileEditPage`

Form with:
- `visaStatus` — `<select>` with all 6 enum values and human-readable labels
  e.g. "Work Visa – Open (e.g. Post-Study Work Visa)"
- `visaExpiryDate` — date picker; show when non-citizen status selected
- Skills — tag input (comma-separated or Enter to add)
- Experience entries — add/remove dynamically
- Education entries — add/remove dynamically
- Save with loading/success/error states

### `JobPostingFormPage` (employer)

Form with:
- All job fields
- `visaEligibility` — `<select>` required, with human-readable labels:
  - "NZ Citizens and Permanent Residents only"
  - "Any valid NZ Work Visa accepted"
  - "Employer sponsorship available (AEWV)"
  - "Open — no work visa restrictions"
- Real-time character count for description
- Submit with loading/success states, redirect to employer dashboard on success

---

## API Layer

`client/src/api/` — typed functions wrapping Axios:

```typescript
// client/src/api/jobs.ts
export const searchJobs = (params: SearchParams) =>
  apiClient.get<SearchResponse>('/jobs/search', { params });

export const getJob = (id: string) =>
  apiClient.get<{ job: IJob }>(`/jobs/${id}`);

export const createJob = (data: CreateJobInput) =>
  apiClient.post<{ job: IJob }>('/jobs', data);

// client/src/api/applications.ts
export const applyToJob = (jobId: string, coverNote?: string) =>
  apiClient.post('/applications', { jobId, coverNote });

// etc.
```

Handle `403` responses from `/applications` specifically — parse the `error` field
and display it in the `ApplyGate` as the reason string.

---

## Styling Guidelines (Tailwind)

Color system for visa status (use these exact classes consistently):
```
compatible:  bg-green-50  text-green-700  border-green-200
blocked:     bg-red-50    text-red-700    border-red-200
sponsorship: bg-amber-50  text-amber-700  border-amber-200
open:        bg-gray-50   text-gray-600   border-gray-200
```

Typography:
- Job titles: `text-base font-medium`
- Company/location: `text-sm text-gray-500`
- Salary: `text-sm text-gray-500`
- Section headers: `text-xs font-medium text-gray-400 uppercase tracking-wide`

Blocked job cards: `opacity-40 pointer-events-none` when visa filter is active
(but keep them visible — the research needs users to see they are being filtered)

---

## Verification

```bash
cd client && npm run build
# Must succeed with 0 TypeScript errors

# Start full stack
docker compose up

# Manual smoke test checklist:
# 1. Register as candidate → see candidate dashboard
# 2. Create profile with WORK_VISA_OPEN → save successfully
# 3. Search jobs → see "Showing X roles matching your visa status"
# 4. Click a WORK_VISA compatible job → see green VisaBadge → Apply button active
# 5. Click a NZ_CITIZEN_PR job → see red VisaBadge → Apply button disabled + reason shown
# 6. Apply to compatible job → see success state
# 7. Register as employer → post a job → see it in search results

# Run Lighthouse (requires Chrome)
npx lhci autorun --collect.url=http://localhost:5173/jobs
# Performance, Accessibility, Best Practices scores must all be ≥ 80
```

Commit: `feat(frontend): React SPA with visa-aware search, job cards, and apply gate`
