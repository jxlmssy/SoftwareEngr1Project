# Release Checklist and Demo Script

**Task ID:** S4-SM-03

**Owner:** Jixell Massey Ogbinar (Scrum Master)

**Sprint:** 4 (final sprint)

**Release version:** v1.0

**Live site:** https://tiramisuerp.vercel.app

**Demo date:** Dec 12, 2026 (to confirm with the instructor)

**Status as of Dec 10, 2026:** 7 of 27 items done. Items marked [x] were checked against `main`
and the live site on Dec 10.

## Part A: Release Checklist

Tick each item before the demo. Each item has an owner who confirms it.

### 1. Code

| # | Item | Owner | Done |
| --- | --- | --- | --- |
| 1 | All 30 Sprint 4 issues closed, or the remaining ones agreed and listed in the final report | Jixell | [ ] |
| 2 | No open PRs left on `main` except ones agreed to leave out | Jixell | [x] |
| 3 | Every merged PR is on its Sprint project board | Jixell | [ ] |
| 4 | No secrets in the repo: `.env` is not committed and no keys appear in code or docs | Jasmine | [x] |
| 5 | Add `.env.example` with the three variable names only (no values) | Jasmine | [ ] |
| 6 | Delete the duplicate `docs/docs/S1-DBA-04.md` | Chadwick | [ ] |
| 7 | The browser console shows no errors on the main pages (landing, dashboard, each module) | Jasmine | [ ] |

### 2. Database

| # | Item | Owner | Done |
| --- | --- | --- | --- |
| 8 | The database can be rebuilt from `supabase/migrations/` on an empty Supabase project, in a written run order | Chadwick | [ ] |
| 9 | Migration files after 003 renamed in run order with `.sql`, or their order listed in the README | Chadwick | [ ] |
| 10 | Demo data loaded: customers, products with price history, departments, jobs, employees, sales and payments | Chadwick | [ ] |
| 11 | The audit log records the real user, not the database login (check one recent `audit_log` row) | Chadwick, Jasmine | [ ] |
| 12 | A backup of the live database is taken just before the demo | Chadwick | [ ] |

### 3. Testing

| # | Item | Owner | Done |
| --- | --- | --- | --- |
| 13 | End-to-end test (S4-TST-04) passed: register, approve, assign rights, login, sell, pay, run reports | Alexa | [ ] |
| 14 | Full regression across all modules (S4-TST-05) run, with Pass, Fail or Blocked recorded for every case | Alexa | [ ] |
| 15 | No open High-severity bugs; any known issues listed in the final report | Alexa | [ ] |
| 16 | Final test sign-off report (S4-TST-06) merged | Alexa | [x] (#335; sign-off itself is still Pending until tests are run) |
| 17 | The site checked on a phone and a laptop (Chrome and Edge), including Print / Save as PDF on one report | Joanne | [ ] |

### 4. Deployment (Vercel)

| # | Item | Owner | Done |
| --- | --- | --- | --- |
| 18 | A new Supabase secret key created for the release, set in Vercel and `.env`, and the old one deleted | Jixell | [ ] |
| 19 | Vercel environment variables set: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (no spaces, no quotes) | Jixell | [ ] |
| 20 | Latest `main` deployed, and the deployment shows Ready | Jixell | [x] |
| 21 | `https://tiramisuerp.vercel.app/api/test` responds, and the login page loads | Jixell | [x] |
| 22 | Supabase **Authentication → URL Configuration** has the live URL, so sign-up and reset emails link to it | Jixell | [ ] |
| 23 | Smoke test on the live site: log in as each demo account and open each module | Alexa | [ ] |

### 5. Documentation

| # | Item | Owner | Done |
| --- | --- | --- | --- |
| 24 | README updated: features for all six modules, full migration run order, Vercel deployment steps, and the live URL | Jixell, Jasmine | [ ] |
| 25 | README team table includes all five members | Jixell | [x] |
| 26 | Final review, retrospective and project report (S4-SM-05) merged | Jixell | [ ] |
| 27 | Peer evaluations collected (S4-SM-04) | Jixell | [x] |

### 6. Demo accounts
Prepare these on the live site before the demo. **Share the passwords only in the team chat,
never in the repo.**

| Account | Role | Used for |
| --- | --- | --- |
| [superadmin username] | Superadmin | Approving users, assigning rights, audit log viewer |
| [admin username] | Admin | User management |
| [sales user username] | User with Sales and Reports rights | Sales, payments, reports |
| [limited user username] | User with Customer view only | Showing that rights hide modules and actions |
| A new email address | (registered live) | The register and approve flow |

## Part B: Demo Script

**Length:** about 15 minutes, plus questions. **Where:** the live site at https://tiramisuerp.vercel.app.
**Backup:** the same flow on `localhost:3000` if the live site is down, and screenshots of
each step in the team shared folder [add link].

| # | Time | Presenter | What to show | What to say |
| --- | --- | --- | --- | --- |
| 1 | 1 min | Jixell (SM) | Landing page on a laptop, then on a phone | Introduce HOPE, Inc. ERP, the team, and how we worked: 4 sprints, 30 tasks each, every change through a reviewed PR |
| 2 | 2 min | Alexa (TST) | Register a new account; show it waits for approval; log in as superadmin and approve it | Sign-up, approval and email confirmation |
| 3 | 1 min | Jasmine (DEV) | Open the Rights dialog and give the new user Customer and Sales rights; log in as the new user and show only those modules | Per-action rights by module |
| 4 | 2 min | Jasmine (DEV) | Customers: search, filter, add, edit, soft delete and restore. Products: add a new price with an effective date and show the current price | Customer and product modules, price history |
| 5 | 2 min | Joanne (UIX) | HR: departments, jobs, an employee profile with the job timeline; log in as a user without View Job History and show salary is hidden | HR module and salary visibility |
| 6 | 3 min | Jasmine (DEV) | New Sale: pick a customer and salesperson, add line items and show the unit price fills in from the price valid on the sale date; record a payment; show the balance | Sales, payments and balances |
| 7 | 2 min | Alexa (TST) | Run Top Customers for a date range with Top N; Print / Save as PDF one report | Reports and PDF export |
| 8 | 1 min | Chadwick (DBA) | Log in as superadmin and open the audit log viewer; filter to show the sale and the rights change made earlier in the demo | Audit trail |
| 9 | 1 min | Jixell (SM) | Final numbers: tasks done per sprint and merged PRs; what we would do next | Close and take questions |

### Before the demo
- [ ] Run through the whole script once on the live site, the day before.
- [ ] Clear old demo sales or note their transaction numbers.
- [ ] Log out of every account and close extra tabs.
- [ ] Have the backup (localhost and screenshots) open in another window.
- [ ] Charge laptops and the phone; check the projector or screen share.

### If something fails during the demo
- **The live site does not load:** switch to `localhost:3000` (the presenter runs `npm start`
  in `backend` beforehand).
- **A step errors:** say what should happen, show the screenshot, and move to the next step.
- **Email does not arrive:** approve the account directly as superadmin and continue.
