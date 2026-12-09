# Final Review, Retrospective and Project Report

**Task ID:** S4-SM-05

**Owner:** Jixell Massey Ogbinar (Scrum Master)

**Project:** HOPE, Inc. ERP, Software Engineering 1

**Sprint:** 4 (final sprint)

**Date held:** Dec 10, 2026

**Attendees:** Chadwick Aaron Dela Cruz, Joanne Coree Corpus, Alexa Jane De Lima, Jasmine Mae Ferrer, Jixell Massey Ogbinar

**Live site:** https://tiramisuerp.vercel.app

> Filled in from the repo, the boards and the live site as of Dec 10. Add the instructor's
> feedback to section 4 after the demo.

## Part A: Sprint 4 Review

### 1. Sprint Goal
Deliver sales entry with line items priced as of the sale date, payments and balances, seven
reports with Print / Save as PDF, and an audit log viewer; then test, sign off, release and
demo the finished system.

### 2. Planned vs Done

| Role | Planned | Done |
| --- | --- | --- |
| Developer | 8 | 8 |
| DB Admin | 6 | 6 |
| Tester | 6 | 6 |
| UI/UX Designer | 5 | 5 |
| Scrum Master | 5 | 5 (SM-02 to SM-04 merged Dec 10, #344 to #349; SM-05 is this report) |
| **Team total** | **30** | **30** |

26 of the 30 tasks were closed on Dec 8 and 9: all 6 DB tasks on Dec 8, and every Developer,
Tester and UI/UX task on Dec 9.

### 3. What Was Delivered
- Sales list with search and New Sale header with auto-numbered transactions (DEV-01, #305, #323)
- Sale line items with the unit price taken from the price valid on the sale date (DEV-02, #320)
- Record a payment against a transaction (DEV-03, #343) and balances per transaction and
  customer (DEV-06, #334)
- Seven reports with Print / Save as PDF: Product Master List, Active Employees, All
  Employees, Employee Job History (DEV-04, #326) and Top Customers, Top Products, Top Sales
  with a date range (DEV-05, #327)
- Sales soft delete and restore with rights (DEV-07, #340)
- Audit log viewer for the superadmin (DEV-08, #342)
- Database: sales totals, payment balance view, report queries, audit log filters, delete
  rules, and a final DB review (DBA-01 to DBA-06, #280 to #285)
- Designs: sales entry and line item wireframes, payment and balance screens, report screens,
  hi-fi mockups with handoff notes, and a final consistency and usability pass (UIX-01 to
  UIX-05, #307, #308, #312, #316, #318, #319)
- Tests: sales and price-as-of-date, payment and balance, all seven reports, end-to-end, full
  regression across Sprints 1 to 4, and the final sign-off report (TST-01 to TST-06, #328 to
  #338): 60 Sprint 4 test cases written
- Planning notes, mid-sprint check, release checklist and demo script, peer evaluations
  (SM-01 to SM-04)

### 4. Final Demo
Planned for Dec 12, 2026 (to confirm), following the script in
`docs/release-checklist-and-demo-script.md`.
Feedback from the instructor: to be added after the demo.

### 5. Not Finished and Why

All 30 tasks are closed. These pieces of work inside them are not finished:

| Item | Status | Why |
| --- | --- | --- |
| Running the 60 Sprint 4 test cases (TST-01 to TST-05) | All "Not Run"; sign-off (#335) is Pending | Features were merged on Dec 9, the same day the test documents were written |
| Audit user check (R4) | Open | Not checked yet against a real `audit_log` row |
| Release clean-up (`.env.example`, duplicate doc, migration order, README) | Open | Left for the release checklist |

## Part B: Sprint 4 Retrospective

### 6. What Went Well
- The DB Admin finished all six Sprint 4 database tasks before the sprint started
- Sprint 3 closed with all 30 tasks, so nothing carried over into Sprint 4
- All 30 Sprint 4 tasks were closed, so every sprint in the project finished at 30 of 30
- The UI/UX designs for sales, payments and reports were handed off before the matching
  features were merged
- The live site was kept up to date with `main` and works on phones and laptops
- Every PR with a Task ID is on its Sprint board

### 7. What Did Not Go Well
- Almost the whole sprint was merged in two days (Dec 8 and 9), so the burndown stayed flat
  and then dropped all at once
- Test cases were written, but none of them were run before the review
- The audit user issue (R4) was raised in Sprint 3 and is still open
- Developer PR titles still did not carry Task IDs (for example `Feature/sales`), so the SM had
  to match PRs to boards by hand

### 8. What We Learned
- Testing needs its own time slot after features merge; writing the test cases is only half
  the task
- A known risk needs an owner and a due date, or it carries from sprint to sprint
- Finishing blocking work early (DB tasks, designs) made the last sprint much smoother

## Part C: Project Report

### 9. Project Summary
HOPE, Inc. ERP is a web-based ERP system built over four sprints by a team of five. It has
secure sign-in with approval, user management with per-action rights, and six modules:
Customers, Products (with price history), Human Resources, Sales, Reports and Audit.

- **Tech stack:** Node.js and Express backend, Supabase (PostgreSQL) database and auth, and an
  HTML, CSS and JavaScript frontend. The site works on phones, tablets and laptops.
- **Deployment:** Vercel, at https://tiramisuerp.vercel.app. The frontend is served as static
  files and the Express API runs as a serverless function.
- **Repository:** https://github.com/jxlmssy/SoftwareEngr1Project

### 10. Team

| Role | Member | Main areas |
| --- | --- | --- |
| Scrum Master | Jixell Massey Ogbinar | Sprint planning, boards, impediments, reviews and retrospectives, deployment setup |
| Developer | Jasmine Mae Ferrer | Backend API, frontend screens and business logic for every module |
| DB Admin | Chadwick Aaron Dela Cruz | Schema, migrations, views, constraints, audit triggers, demo data, backups |
| Tester | Alexa Jane De Lima | Test plan, test cases, regression, bug reports and sign-off |
| UI/UX Designer | Joanne Coree Corpus | Design system, wireframes, hi-fi mockups, handoff notes and usability reviews |

### 11. What Each Sprint Delivered

| Sprint | Module(s) | Main features | Tasks done |
| --- | --- | --- | --- |
| 1 | Authentication and user management | Register with approval, login and logout, password reset, user management, per-action rights dialog, main page by rights; repo setup, team agreement, design system | 30 of 30 |
| 2 | Customer and Product | Customer and product lists with search and filter, create and edit, soft delete and restore, price history with effective dates, current price | 30 of 30 (7 Developer tasks finished Nov 29-30, just after the review) |
| 3 | Human Resources | Departments, jobs, employees with search, soft delete and separation date, job history, employee profile with job timeline, View Job History right for salary | 30 of 30 (all closed by Dec 9) |
| 4 | Sales, Reports and Audit | Sales with line items and price as of sale date, payments and balances, seven reports with PDF, audit log viewer | 30 of 30 |
| **Total** | | | **120 of 120** |

Outside the planned tasks, the team also deployed the site to Vercel and made it work on
phones and tablets.

### 12. Velocity and Metrics

| Metric | Sprint 1 | Sprint 2 | Sprint 3 | Sprint 4 | Project |
| --- | --- | --- | --- | --- | --- |
| Tasks planned | 30 | 30 | 30 | 30 | 120 |
| Tasks done | 30 | 30 | 30 | 30 | 120 |
| Developer tasks done | 8 of 8 | 8 of 8 (7 of them in the last two days) | 8 of 8 | 8 of 8 (all on Dec 9) | 32 of 32 |

- **Merged PRs:** 217 by the end of the project (first PR on Oct 4), including the two PRs for this report.
- **Merged PRs per member:** Alexa 51, Joanne 46, Jixell 46, Jasmine 38, Chadwick 36.
- **Every change went through a PR** after branch protection was turned on in Sprint 1.

### 13. Process: How It Changed Over the Project

| Area | Early in the project | By the end |
| --- | --- | --- |
| Main branch | Direct commits had to be reverted (PR #48) | Branch protection; every change through a reviewed PR |
| Issues | Created before the template existed | Every task an issue from the Sprint task template, on a Sprint board |
| Design handoff | Mockups arrived while features were being built | Sprint 3 designs all handed off on day 2 |
| Database | Blocking DB tasks merged late (Sprints 2 and 3) | All Sprint 4 DB tasks done before the sprint started |
| Testing | Test cases written, results often "Not Run" | Sprint 3 results recorded (#311 to #325); Sprint 4 cases written but not yet run |
| Merging | Work merged in bursts on one or two days | Still in bursts: 26 Sprint 4 tasks merged on Dec 8 and 9 |

### 14. Lessons Learned (whole project)
- **Order matters.** Tasks that unblock other roles (DB views, designs) have to merge first.
- **Small, frequent PRs** keep the burndown honest and make problems visible early.
- **Writing test cases is not the same as testing.** Results need to be recorded as features
  merge.
- **Small clean-up items need an owner and a date**, or they stay open for several sprints.
- **Task IDs in PR titles save time.** Without them, PRs have to be matched to issues and
  boards by hand.

### 15. Known Issues and Limitations
| # | Issue | Impact | Status |
| --- | --- | --- | --- |
| 1 | Audit log may record the database login instead of the real user (`app.username` not set by the server) | Audit viewer shows the wrong user | Open |
| 2 | Migration files after 003 have no `.sql` extension or numbered run order | Harder to rebuild the database | Open |
| 3 | Sprint 4 test cases not run; final test sign-off is Pending | Bugs may not be found before the demo | Open |
| 4 | `.env.example` missing; duplicate `docs/docs/S1-DBA-04.md` | Harder setup for a new developer | Open |
| 5 | README lists Sprint 1 features only and has no deployment notes | Graders and new users miss most of the system | Open |

### 16. Future Work
- Fix the audit user so every audit row shows who made the change
- Run the full regression and record results; add automated tests for the API
- Number the migrations and add a one-command database rebuild
- Update the README with all six modules, the migration order and the Vercel setup
- Add dashboards and charts on top of the existing report queries

## Part D: Final Actions

| Action | Owner | Due |
| --- | --- | --- |
| Hand in peer evaluations (S4-SM-04) | Jixell | Dec 12, 2026 |
| Take a final database backup | Chadwick | Dec 12, 2026 (before the demo) |
| Make sure the live site stays up until grading ends | Jixell | Until grades are released |
| Remove demo accounts or reset demo passwords after grading | Jixell | After grades are released |
