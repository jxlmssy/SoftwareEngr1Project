# Sprint 3 Planning Notes and Board

**Task ID:** S3-SM-01

**Owner:** Jixell Massey Ogbinar (Scrum Master)

**Sprint:** 3 (Human Resources module)

**Recorded on:** December 8, 2026

**Planning meeting held:** December 7, 2026

**Attendees:** Chadwick Dela Cruz, Joanne Coree Corpus, Alexa Jane De Lima, Jasmine Mae Ferrer, Jixell Massey Ogbinar

**Sprint dates:** December 1 to December 14, 2026 (10 working days). Course end date: [ ]

> These notes were written after Sprint 3 had already started. The sprint dates are worked
> out from the "day 1" to "day 10" due days on the board issues; confirm them. The status
> snapshot comes from the board and from what is merged to `main` as of Dec 8, 2026.

## 1. Sprint Goal
Deliver the Human Resources module: departments and jobs (list and CRUD), employees (list
with search and filter, create and edit, soft delete and restore with a separation date),
job history for promotions and transfers with effective dates, an employee profile with a
job timeline, and the **View Job History** right that hides job history and salary from
users who do not have it.

## 2. Scope: 30 Planned Tasks

All 30 issues (#171 to #200) were created from the Sprint task template on Nov 28 and are on
the project board.

| Role | Tasks | Work |
| --- | --- | --- |
| Developer | 8 | Department list and CRUD; job list and CRUD; employee list with search and filter; employee create/edit; employee soft delete/restore and separation date; job history add/edit/delete; employee profile with job timeline; View Job History right for job history and salary |
| DB Admin | 6 | Employee current job and department view; job history validation (no duplicate effective dates); link `app_user.empno` to employee; child-record delete checks; HR demo data; indexes and backup/restore script |
| Tester | 6 | Department and job test cases; employee test cases; job history tests; salary visibility and HR per-right tests; Sprint 1-2 regression; bug reports and fix verification |
| UI/UX Designer | 5 | Department and job wireframes; employee and profile wireframes; job timeline component; hi-fi mockups and handoff; usability review |
| Scrum Master | 5 | Planning notes and board; re-prioritize Sprint 2 carryover; mid-sprint check; velocity and Sprint 4 risk register; review and retrospective |

### Due days

| Day | Date | Due |
| --- | --- | --- |
| 1 | Dec 1 | SM-01 |
| 2 | Dec 2 | DEV-01, DBA-01, UIX-01 |
| 3 | Dec 3 | DEV-02, TST-01, UIX-02, SM-02 |
| 4 | Dec 4 | DEV-03, DBA-02, UIX-03 |
| 5 | Dec 7 | DEV-04, DBA-03, TST-02, UIX-04, SM-03 |
| 6 | Dec 8 | DEV-05, DBA-04 |
| 7 | Dec 9 | DEV-06, DBA-05, TST-03 |
| 8 | Dec 10 | DEV-07, TST-04, SM-04 |
| 9 | Dec 10 | DEV-08, DBA-06, TST-05, TST-06, UIX-05 |
| 10 | Dec 10 | SM-05 |

## 3. Dependencies and Order of Work
1. **DB Admin first:** S3-DBA-01 (current job and department view) and S3-DBA-03 (link
   `app_user.empno` to employee) unblock the employee list and profile (DEV-03, DEV-07).
2. **Designer to Developer:** the wireframes, the job timeline design and the hi-fi
   mockups (UIX-01 to UIX-04) are the build reference for DEV-01 to DEV-07.
3. **Departments and jobs before employees:** DEV-01 and DEV-02 come before DEV-04,
   because an employee needs a department and a job.
4. **Job history before the profile:** DEV-06 and S3-DBA-02 come before DEV-07 (job
   timeline) and DEV-08 (View Job History right).
5. **Tester follows Developer:** test cases can be written from the mockups, but results
   need merged features (TST-02 to TST-04).
6. **Usability review last:** S3-UIX-05 needs built screens.

