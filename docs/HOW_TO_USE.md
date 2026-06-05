# How to Use These Prompts with Claude CLI

## Setup

```bash
# Install Claude CLI (if not already installed)
npm install -g @anthropic-ai/claude-code

# Clone or create your project directory
mkdir nz-job-board && cd nz-job-board

# Copy CLAUDE.md into the project root (REQUIRED — Claude reads this on every start)
cp /path/to/prompts/CLAUDE.md ./CLAUDE.md

# Start Claude CLI
claude
```

---

## Execution Order

Run one prompt at a time. Do not move to the next until verification passes.

```
00_scaffold.md    → 01_auth.md → 02_jobs.md → 03_applications.md
                                               ↓
                              05_frontend.md ← 04_search.md
                                               ↓
                                         06_hardening.md
```

---

## How to Feed a Prompt to Claude CLI

**Option A — Paste directly:**
```
> Read prompts/00_scaffold.md and execute every step in order.
  Verify each step before proceeding to the next.
  Do not stop until the verification section passes.
```

**Option B — File reference:**
```
> Execute the task defined in prompts/00_scaffold.md
```

**Option C — With additional context:**
```
> Read CLAUDE.md (which you should already have in context), then
  execute prompts/02_jobs.md. The eligibility service is the most
  critical file — ensure 100% branch coverage before moving on.
```

---

## Mid-Session Recovery

If Claude CLI stops mid-task or you need to resume:

```
> We were implementing the auth module. Here is what's done:
  - User model created ✓
  - Zod validators created ✓
  - JWT middleware created ✓
  Still need: auth.service.ts, auth.controller.ts, routes, tests.
  Resume from auth.service.ts.
```

---

## When Claude Gets Stuck

If Claude generates code that doesn't compile or tests fail, use:

```
> The TypeScript compiler reports this error:
  [paste exact error]
  Do not change the architecture. Fix only the type error.
```

```
> This test is failing:
  [paste test output]
  The test is correct — the implementation is wrong. Fix the implementation.
```

```
> ESLint reports these errors:
  [paste errors]
  Fix all of them. Do not disable ESLint rules.
```

---

## Key Constraints to Reinforce

If Claude starts drifting (adding libraries, changing architecture), remind it:

```
> Stop. Re-read CLAUDE.md. The tech stack is fixed.
  Do not add [library name]. Implement this using [correct approach].
```

---

## Useful One-Shot Commands

```
# After each prompt, run this to verify health
> Run the verification section from the prompt we just completed.
  Show me the curl output and test coverage report.

# To check you can explain your own code (defend against interview questions)
> Walk me through how checkEligibility works.
  Explain what happens when a WORK_VISA_OPEN candidate applies to a NZ_CITIZEN_PR job,
  step by step from the HTTP request to the 403 response.

# To generate seed data
> Run the seed script and confirm 50 jobs with varied visaEligibility values are in the DB.
  Print a count breakdown by visaEligibility type.

# To run all quality gates at once
> Run the final checklist from prompts/06_hardening.md.
  For any item that fails, fix it immediately and re-run.
```

---

## Estimated Time Per Prompt

| Prompt | Complexity | Estimated Claude CLI time |
|--------|-----------|--------------------------|
| 00 Scaffold | Low | 15–20 min |
| 01 Auth | Medium | 25–35 min |
| 02 Jobs + Eligibility | High | 40–60 min |
| 03 Applications | High | 40–60 min |
| 04 Search | Medium | 30–40 min |
| 05 Frontend | High | 60–90 min |
| 06 Hardening | Medium | 30–45 min |
| **Total** | | **~4–5 hours** |

---

## The One Thing Claude CLI Must Not Do

The eligibility gate (returning 403 for ineligible applications) is the entire
research hypothesis in code. If Claude ever generates code that returns 200 for
an ineligible application, or skips the `checkEligibility` call, reject it immediately:

```
> This is wrong. An ineligible application must return 403 with the reason string.
  The Application document must NOT be saved to the database.
  Re-read the eligibility service contract in CLAUDE.md and fix the implementation.
```
