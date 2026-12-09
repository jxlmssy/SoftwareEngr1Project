# Sprint 3 Mid-Sprint Check and Impediment Log

**Task ID:** S3-SM-03

**Owner:** Jixell Massey Ogbinar (Scrum Master)

**Sprint:** 3 (Human Resources module)

**Checked on:** December 8, 2026 (day 6), against the board and `main`

**Check meeting held:** Dec 08, 2026

**Attendees:** Chadwick Dela Cruz, Joanne Coree Corpus, Alexa Jane De Lima, Jasmine Mae Ferrer, Jixell Massey Ogbinar

## 1. Purpose
A short check on how Sprint 3 is going: what is done, what is next, and what is blocking
the team. It also follows up the carryover list in `docs/sprint-2-carryover.md`.

## 2. Progress Against the 30 Sprint 3 Tasks
Based on closed issues and merged PRs as of Dec 8. Each owner should confirm their own row.

| Role | Planned | Evidence | Still open |
| --- | --- | --- | --- |
| Developer | 8 | DEV-01 departments (#262), DEV-02 jobs (#263), DEV-03 employee list (#288), DEV-04 employee create/edit (#289), DEV-05 soft delete/restore (#290), DEV-06 job history (#291) | DEV-07 profile with job timeline, DEV-08 View Job History right |
| DB Admin | 6 | DBA-01 to DBA-06 (#274 to #279) | None |
| Tester | 6 | TST-01 department and job cases (#260), TST-02 employee cases (#264), TST-03 job history (#266), TST-04 salary and HR permissions (#267), TST-05 Sprint 1-2 regression (#268), TST-06 bug reports (#269) | Results are mostly "Not Run" |
| UI/UX Designer | 5 | UIX-01 to UIX-05 (#244, #249, #250, #252, #253), usability review revised after the screens were built (#286) | None |
| Scrum Master | 5 | None yet | SM-01 to SM-05 (written Dec 8) |
| **Team** | **30** | **23 closed** | **7** |

### On time or late (by due day)

| Role | Early or on time | Late |
| --- | --- | --- |
| Developer | DEV-05, DEV-06 | DEV-01 (due day 2, done Dec 6), DEV-02 (due day 3, done day 5), DEV-03 (due day 4, done day 6), DEV-04 (due day 5, done day 6) |
| DB Admin | DBA-04, DBA-05, DBA-06 | DBA-01 (due day 2), DBA-02 (due day 4), DBA-03 (due day 5): all done day 6 |
| Tester | All six documents | None (but results are not recorded) |
| UI/UX Designer | All five, done on day 2 | None |
| Scrum Master | None | SM-01, SM-02, SM-03 (due days 1, 3, 5) |

## 3. What Each Member Reported
| Member | Done since last check | Next | Blockers |
| --- | --- | --- | --- |
| Jixell (SM) | Sprint 2 docs (SM-03 to SM-05) | S3-SM-01 to SM-05 |  |
| Jasmine (DEV) | Sprint 2 carryover, DEV-01 to DEV-06 | DEV-07, DEV-08 |  |
| Chadwick (DBA) | DBA-01 to DBA-06, and S4-DBA-01 to 06 early | Support DEV-07 and Sprint 4 |  |
| Alexa (TST) | Sprint 2 actual results, TST-01 to TST-06 documents | Record HR test results |  |
| Joanne (UIX) | UIX-01 to UIX-05, revised usability review | Review DEV-07 against the mockups |  |

## 4. Impediment Log
| # | Blocker | Who is affected | Owner | Status | Action taken |
| --- | --- | --- | --- | --- | --- |
| 1 | DEV-07 and DEV-08 not started or only partly done; the server already checks the View Job History right on the job history route, but there is no profile or timeline screen | Whole team, Tester | Jasmine | Open | Build DEV-07 first, then finish DEV-08 for salary |
| 2 | Blocking DB tasks merged late again (DBA-01 due day 2, merged day 6) | Developer | Chadwick | Resolved | All six S3 DBA tasks merged Dec 8; S4 DBA tasks already done |
| 3 | HR test cases are written but almost all are "Not Run" (department/job 12, employee 14, job history 6, HR permission 15) | Tester, whole team | Alexa | Open | Run them now that DEV-01 to DEV-06 are merged |
| 4 | Most merges came in two days (Dec 7: 6 tasks, Dec 8: 10 tasks); nothing closed Dec 3 to 5 | Whole team | Jixell | Open | Open a PR as soon as each task is done |
| 5 | The first usability review (Dec 2) was done before the HR screens were built | UIX | Joanne | Resolved | Revised after the screens were built (#286) |
| 6 | Developer PRs are titled `Feature/human resource` without a Task ID | SM, reviewers | Jasmine | Open | Put `[S3-DEV-00]` in PR titles |
| 7 | Branches still not named with Task IDs; "branch update" PRs continue | Whole team | Everyone | Open | See `docs/sprint-2-carryover.md` items 4 and 5 |
| 8 | `.env.example` missing, `docs/docs/S1-DBA-04.md` duplicate, `docs/sprint-1-review.md` empty | Setup, course review | Jasmine, Chadwick, Jixell | Open | Priorities 3 to 5 in `docs/sprint-2-carryover.md` |
| 9 | Course end date and Sprint 4 dates are still not set | Whole team | Jixell | Open | Confirm with the instructor |
| 10 | Scrum Master documents were late (SM-01 due day 1) | SM | Jixell | Resolved | SM-01 to SM-03 written Dec 8 |
| 11 | [Blocker raised at the meeting] |  |  | | s |

## 5. Risks to Sprint 3
- **DEV-07 depends on DEV-06**, which only merged on Dec 8, leaving two days before DEV-07
  is due (Dec 10).
- **DEV-08 changes what users can see**, so it needs the HR permission tests (TST-04)
  re-run after it merges.
- **Without recorded results**, the sprint review cannot show the HR module as tested.

## 6. Decisions and Actions
| Action | Owner | Due |
| --- | --- | --- |
| Open the DEV-07 PR (employee profile with job timeline) | Jasmine | Dec 10 |
| Open the DEV-08 PR (hide job history and salary without the right) | Jasmine | Dec 11 |
| Record results for the department/job, employee and job history cases | Alexa | Dec 10 |
| Re-run the HR permission cases after DEV-08 merges | Alexa | Dec 11 |
| Check DEV-07 against the job timeline design | Joanne | Dec 11 |
| Merge the Sprint 1 review and confirm the course end date | Jixell | Dec 9 |
| Update the sprint sheet with Merged status and PR links | Each member | Same day as each merge |

## 7. Next Check
Sprint 3 review and retrospective (S3-SM-05): Dec 09, 2026
