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
