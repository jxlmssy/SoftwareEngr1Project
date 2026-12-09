# Sprint 4 Mid-Sprint Check and Impediment Log

**Task ID:** S4-SM-02

**Owner:** Jixell Massey Ogbinar (Scrum Master)

**Sprint:** 4 (Sales, Reports and Audit; final sprint)

**Checked on:** Dec 9, 2026 (day 5), against the board and `main`

**Check meeting held:** Dec 9, 2026 (group chat)

**Attendees:** Chadwick Aaron Dela Cruz, Joanne Coree Corpus, Alexa Jane De Lima, Jasmine Mae Ferrer, Jixell Massey Ogbinar

> Prepared from the board and the merged PRs at the end of Dec 9.

## 1. Purpose
A short check on how the final sprint is going: what is done, what is next, and what is
blocking the team. Anything not on track by now puts the final demo at risk.

## 2. Progress Against the 30 Sprint 4 Tasks

| Role | Planned | Evidence | Still open |
| --- | --- | --- | --- |
| Developer | 8 | DEV-01 #305 and #323, DEV-02 #320, DEV-03 #343, DEV-04 #326, DEV-05 #327, DEV-06 #334, DEV-07 #340, DEV-08 #342 | None |
| DB Admin | 6 | DBA-01 to DBA-06 (#280 to #285, merged Dec 8) | None |
| Tester | 6 | TST-01 #328, TST-02 #329, TST-03 #330, TST-04 #332, TST-05 #338, TST-06 #335 | None (results still "Not Run", see impediment 5) |
| UI/UX Designer | 5 | UIX-01 #307 and #308, UIX-02 #312, UIX-03 #316, UIX-04 #318, UIX-05 #319 (date stamp fixes #336, #341) | None |
| Scrum Master | 5 | SM-01 planning notes (#309, #310) | SM-02 (this document) to SM-05 |
| **Team** | **30** | **26 closed** (all on Dec 8 and 9) | **4** (SM-02 to SM-05) |

### On track by day 5?
By day 5 these should be merged: DEV-01, DEV-02, DBA-01 to DBA-03, TST-01, UIX-01 to UIX-04,
SM-01, SM-02.

| Task | Due | Status |
| --- | --- | --- |
| S4-DEV-01 Sales list and New Sale header | Day 3 | Done (#305, #323) |
| S4-DEV-02 Line items with price as of sale date | Day 5 | Done (#320) |
| S4-TST-01 Sales and price-as-of-date test cases | Day 5 | Done (#328) |
| S4-UIX-01 Sales entry wireframes | Day 2 | Done (#307, #308) |
| S4-UIX-02 Payment and balance wireframes | Day 3 | Done (#312) |
| S4-UIX-03 Report screens and audit viewer design | Day 4 | Done (#316) |
| S4-UIX-04 Hi-fi mockups and handoff | Day 5 | Done (#318) |
| S4-DBA-01 to DBA-03 | Days 2 to 5 | Done early (Dec 8) |
| S4-SM-01 Planning notes | Day 1 | Done (#309, #310) |

Everything due by day 5 is done. The tasks due on days 6 to 9 (DEV-03 to DEV-08, TST-02 to
TST-06, UIX-05) were also merged on Dec 9, ahead of their due days.

## 3. What Each Member Reported
| Member | Done since last check | Next | Blockers |
| --- | --- | --- | --- |
| Jixell (SM) | Sprint 3 docs, Sprint 1 review (#304), S4-SM-01 (#309, #310), added every PR with a Task ID to its Sprint board | Release checklist, demo script, peer evaluations, final report | Demo date not confirmed yet |
| Jasmine (DEV) | S3-DEV-07, S3-DEV-08, S4-DEV-01 to DEV-08 | Fix bugs found in testing; help with the audit user fix | None |
| Chadwick (DBA) | S4-DBA-01 to DBA-06 | Audit user check (R4), migration run order, demo data and backup | None |
| Alexa (TST) | S3 test results (#311, #313, #321 to #325), S4-TST-01 to TST-06 | Run the 60 Sprint 4 test cases and record results | Needs the final build on the live site to test |
| Joanne (UIX) | S3-UIX revisions (#306), S4-UIX-01 to UIX-05 | Check the built screens on phone and laptop against the mockups | None |

## 4. Impediment Log
| # | Blocker | Who is affected | Owner | Status | Action taken |
| --- | --- | --- | --- | --- | --- |
| 1 | 7 Developer tasks left in the final sprint, for one Developer | Whole team, Tester | Jasmine, Jixell | Closed | All 8 DEV tasks merged on Dec 9 |
| 2 | Audit log may record the database login instead of the real user: `server.js` never sets `app.username`, which the audit trigger reads | DEV-08 audit viewer, demo | Chadwick, Jasmine | Open | Check one recent `audit_log` row; if wrong, set the username before audit-tracked writes |
| 3 | No confirmed final demo date or course end date | Whole team | Jixell | Open | Confirm with the instructor |
| 4 | Sales mockups not handed off yet, while DEV-01 is already built | Developer, UIX | Joanne | Closed | UIX-01 to UIX-04 handed off on Dec 9 (#307 to #318) |
| 5 | Test cases written but not run: Sprint 4 sign-off (#335) lists all 60 cases as "Not Run" | Tester, sign-off, release | Alexa | Open | Run the cases on the live site and record Pass or Fail before the demo |
| 6 | `.env.example` still missing; `docs/docs/S1-DBA-04.md` duplicate still on `main` | Setup, release | Jasmine, Chadwick | Open | Fix before the release (see `docs/release-checklist-and-demo-script.md`) |
| 7 | README is out of date: Sprint 1 features only, migrations 001 to 003 only, no deployment notes | Graders, new users | Jixell | Open | Update as part of the release checklist |
| 8 | Migration files after 003 have no `.sql` extension or run order | Anyone rebuilding the DB | Chadwick | Open | Rename in run order, or list the order in the README |
| 9 | Developer PR titles do not carry Task IDs (for example `Feature/sales`) | SM, reviewers | Jasmine | Open | Use `[S4-DEV-00] name` in PR titles; the SM adds PRs to boards until then |
| 10 | Most of the sprint was merged in two days (Dec 8 and 9) | Tester, burndown | Whole team | Open | Leave time for testing before the demo; no new features after the release checklist starts |

## 5. Risks to Sprint 4
- **Testing has not started.** All features are merged, but none of the 60 Sprint 4 test cases
  has a recorded result, so bugs may show up late.
- **The audit viewer may show the wrong user** (impediment 2), which is visible in the demo.
- **The live site must be redeployed and checked** after the last merge, before the demo.

## 6. Decisions and Actions
| Action | Owner | Due |
| --- | --- | --- |
| Run the Sprint 4 test cases and record results | Alexa | Dec 11, 2026 |
| Check and fix the audit user (impediment 2) | Chadwick, Jasmine | Dec 11, 2026 |
| Fix bugs found in testing | Jasmine | Dec 12, 2026 |
| Add `.env.example`, delete the duplicate doc, list the migration run order | Jasmine, Chadwick | Dec 11, 2026 |
| Confirm the demo date; start the release checklist | Jixell | Dec 10, 2026 |
| Update the sprint sheet with Merged status and PR links | Each member | Same day as each merge |

## 7. Next Check
Final review and retrospective (S4-SM-05): Dec 10, 2026
