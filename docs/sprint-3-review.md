# Sprint 3 Review and Retrospective

**Task ID:** S3-SM-05

**Owner:** Jixell Massey Ogbinar (Scrum Master)

**Sprint:** 3 (Human Resources module; December 1 to December 14, 2026)

**Date held:** Dec 07, 2026

**Attendees:** Chadwick Dela Cruz, Joanne Coree Corpus, Alexa Jane De Lima, Jasmine Mae Ferrer, Jixell Massey Ogbinar

> Prepared from the board and `main` as of December 8, 2026 (day 6). Update the numbers and
> the [ ] items at the meeting, especially DEV-07 and DEV-08.

## Part A: Sprint Review

### 1. Sprint Goal
Deliver the Human Resources module: departments and jobs, employees with search, filter,
create, edit, soft delete and restore with a separation date, job history for promotions
and transfers with effective dates, an employee profile with a job timeline, and the View
Job History right that hides job history and salary from users who do not have it.

### 2. Planned vs Done

| Role | Planned | Done |
| --- | --- | --- |
| Developer | 8 | 6 [update: DEV-07, DEV-08] |
| DB Admin | 6 | 6 |
| Tester | 6 | 6 |
| UI/UX Designer | 5 | 5 |
| Scrum Master | 5 | 5 (including this) |
| **Team total** | **30** | **28** [update] |

Reference point: 23 of 30 closed on Dec 8, before the Scrum Master documents were merged. Use
the sheet's Merged count as the final number. See `docs/sprint-3-velocity-risk-register.md`.

### 3. What Was Delivered
- Departments: list and CRUD (DEV-01, PR #262)
- Jobs: list and CRUD (DEV-02, PR #263)
- Employees: list with search and filter, create and edit form, soft delete and restore with
  separation date (DEV-03 to DEV-05, PRs #288 to #290)
- Job history: add, edit and delete promotions or transfers with effective date and salary,
  with the View Job History right checked on the server (DEV-06, PR #291)
- Database: employee current job and department view, no duplicate effective dates,
  `app_user` linked to employee, delete checks, HR demo data, indexes and a backup/restore
  script (DBA-01 to DBA-06). The DB Admin also finished all six Sprint 4 DB tasks early.
- Department, job, employee and profile wireframes, a job timeline design, hi-fi mockups and
  a usability review (UIX-01 to UIX-05)
- Test cases for departments and jobs, employees, job history, salary visibility and HR
  permissions, a Sprint 1-2 regression set, and Sprint 3 bug reports (TST-01 to TST-06)
- All Sprint 2 carryover (7 Developer tasks) finished before Sprint 3 day 1
- Sprint 3 planning notes, the carryover list, the mid-sprint check, and velocity with a
  Sprint 4 risk register (SM-01 to SM-04)

### 4. Demo
Show in this order:
1. Log in as a user with HR rights
2. Add a department and a job
3. Add an employee, search for them, and edit them
4. Add a promotion to the employee's job history with a new effective date and salary
5. Soft delete the employee with a separation date, then restore them
6. Log in as a user without the View Job History right and show that job history cannot be
   opened
7. [DEV-07 employee profile with job timeline, if merged]

### 5. Not Finished and Why

| Task | Status | Why |
| --- | --- | --- |
| S3-DEV-07 Employee profile with job timeline | |  |
| S3-DEV-08 View Job History right for job history and salary |  Partly done: server check on the job history route |  |

Seen in the repo: DEV-07 and DEV-08 build on job history (DEV-06), which merged on Dec 8.

Test results are also not finished: almost all HR test cases were still "Not Run" on Dec 8.

