# Sprint 4 Planning Notes and Board

**Task ID:** S4-SM-01

**Owner:** Jixell Massey Ogbinar (Scrum Master)

**Sprint:** 4 (Sales, Reports and Audit; final sprint)

**Recorded on:** [date]

**Planning meeting held:** [date]

**Attendees:** Chadwick Aaron Dela Cruz, Joanne Coree Corpus, Alexa Jane De Lima, Jasmine Mae Ferrer, Jixell Massey Ogbinar

**Sprint dates:** [start date] to [end date] (10 working days). Final demo: [date]. Course end date: [date]

## 1. Sprint Goal
Deliver the last two modules and finish the project: sales entry with line items that use
the price valid on the sale date, payments and balances, seven reports with Print / Save as
PDF, and an audit log viewer for the superadmin. Then run the end-to-end and full regression
tests, sign off, and prepare the release and the final demo.

## 2. Scope: 30 Planned Tasks

All 30 issues (#201 to #230) were created from the Sprint task template and are on the
Sprint 4 board.

| Role | Tasks | Work |
| --- | --- | --- |
| Developer | 8 | Sales list and New Sale header; sale line items with price as of the sale date; record payment; reports part 1 (Product Master List, Active Employees, All Employees, Employee Job History); reports part 2 (Top Customers, Top Products, Top Sales); balance view; sales soft delete and restore with rights; audit log viewer |
| DB Admin | 6 | Sales totals and line amounts query; payment balance view; report queries; audit log query with filters; delete rules for sales; final DB review, rebuild, backup and docs |
| Tester | 6 | Sales and price-as-of-date test cases; payment and balance tests; tests for all seven reports; end-to-end test; full regression; final test sign-off report |
| UI/UX Designer | 5 | Sales entry wireframes; payment and balance wireframes; report screens and audit viewer design; hi-fi mockups and handoff; final UI consistency and usability pass |
| Scrum Master | 5 | Planning notes and board; mid-sprint check; release checklist and demo script; final peer evaluations; final review, retrospective and project report |

### Due days

| Day | Date | Due |
| --- | --- | --- |
| 1 | [date] | SM-01 |
| 2 | [date] | DBA-01, UIX-01 |
| 3 | [date] | DEV-01, UIX-02 |
| 4 | [date] | DBA-02, UIX-03 |
| 5 | [date] | DEV-02, DBA-03, TST-01, UIX-04, SM-02 |
| 6 | [date] | DEV-03, DEV-04, DBA-04 |
| 7 | [date] | DEV-05, DEV-06, DBA-05, TST-02 |
| 8 | [date] | DEV-07, TST-03, TST-04, SM-03 |
| 9 | [date] | DEV-08, DBA-06, TST-05, TST-06, UIX-05, SM-04 |
| 10 | [date] | SM-05 |

## 3. Dependencies and Order of Work
1. **DB queries are already done.** All six S4 DB tasks merged on Dec 8, before the sprint
   started, so the Developer is not waiting on the database this time.
2. **Designer to Developer:** the sales, payment and report wireframes and hi-fi mockups
   (UIX-01 to UIX-04) are the build reference for DEV-01 to DEV-08. They should be handed off
   by day 3.
3. **Sales header before line items:** DEV-01 comes before DEV-02, and DEV-02 before DEV-03
   (payments) and DEV-06 (balances).
4. **Reports need data:** DEV-05 (Top Sales, Top Customers, Top Products) needs real sales
   from DEV-01 to DEV-03.
5. **Audit viewer needs correct audit rows:** DEV-08 depends on the audit log recording the
   real user (risk R4 in `docs/sprint-3-velocity-risk-register.md`).
6. **Testing closes the project:** TST-04 (end to end) and TST-05 (full regression) need
   every feature merged, and TST-06 (sign-off) comes last.
7. **Release and demo:** SM-03 (release checklist and demo script) needs the features
   merged and the live site deployed.

