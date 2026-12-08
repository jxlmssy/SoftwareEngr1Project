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

## Part B: Retrospective

### 6. What Went Well
- All Sprint 2 carryover was finished before Sprint 3 started
- The UI/UX Designer handed off every design on day 2, ahead of the Developer
- The Developer finished 6 of 8 tasks by day 6, compared with 1 of 8 at the Sprint 2
  mid-sprint check
- The DB Admin finished the Sprint 3 tasks and all six Sprint 4 DB tasks
- Tester and DB Admin PRs used Task IDs in their titles
- The usability review was redone once the screens were built (#286)
-

### 7. What Did Not Go Well
- Blocking DB tasks merged late again: DBA-01 was due day 2 and merged day 6
- Work was merged in bursts: nothing from Dec 3 to Dec 5, then 16 tasks on Dec 7 and 8
- Test cases were written but not run, so the HR module was not verified during the sprint
- The first usability review happened before there were screens to review
- Branch names, "branch update" PRs and Developer PR titles still do not follow the
  agreed Task-ID rules
- The Scrum Master documents were written late (SM-01 was due day 1)
- Clean-up items from Sprint 1 are still open: `.env.example`, the duplicate DBA document,
  and the empty `docs/sprint-1-review.md`


### 8. What We Learned
- Handing off designs early lets the Developer move quickly
- Writing test cases is not the same as testing. Results need to be recorded as features
  merge
- Clean-up items that stay "small" for three sprints need an owner and a date

### 9. Actions for Sprint 4

| Action | Owner | Due |
| --- | --- | --- |
| Finish or carry over DEV-07 and DEV-08 at the top of the Sprint 4 backlog | Jasmine, Jixell | Sprint 4 day 1 |
| Write Sprint 4 planning notes on day 1, with confirmed dates | Jixell | Sprint 4 day 1 |
| Confirm the course end date and the final demo date | Jixell | Sprint 4 planning |
| Hand off sales and report mockups by day 3 | Joanne | Sprint 4 day 3 |
| Record Pass, Fail or Blocked within a day of each merge | Alexa | Ongoing |
| Check the audit log records the real user (risk R4) | Chadwick, Jasmine | Sprint 4 day 2 |
| Replace the shared Supabase secret key and redeploy | Jixell | Sprint 4 day 2 |
| Add `.env.example`, delete `docs/docs/S1-DBA-04.md`, fill in `docs/sprint-1-review.md` | Jasmine, Chadwick, Jixell | Sprint 4 day 1 |
| Use `feature/S4-XXX-00-name` branches and `[S4-XXX-00]` PR titles | Everyone | Every branch |
| Update branches with `git pull origin main`, not a PR | Everyone | Ongoing |

### 10. Velocity
Sprint 1: 30 of 30. Sprint 2: 30 of 30 (including carryover). Sprint 3: [28] of 30. Sprint 4
has 30 tasks with the 6 DB tasks already done, so 24 remain. The Developer's 8 tasks are the
critical path; see the Sprint 4 risk register.
