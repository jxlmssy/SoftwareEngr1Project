# Re-Prioritized Sprint 2 Carryover

**Task ID:** S3-SM-02

**Owner:** Jixell Massey Ogbinar (Scrum Master)

**Sprint:** 3

**Checked on:** December 8, 2026, against the board and `main`

## 1. Purpose
List what was left over from Sprint 2, check what has been finished since, and put the rest
in priority order for Sprint 3. Sources: `docs/sprint-2-review.md` (section 9),
`docs/sprint-2-midcheck.md` (impediment log) and the Sprint 2 issues on the board.

## 2. Sprint 2 Tasks Carried Over

When the Sprint 2 review was written (Nov 28), 7 Developer tasks were not merged. All of them
were finished before Sprint 3 day 1.

| Task | Merged | PR | Status |
| --- | --- | --- | --- |
| S2-DEV-02 Customer create and edit form | Nov 29 | #231 | Done |
| S2-DEV-03 Customer soft delete and restore | Nov 29 | #233 | Done |
| S2-DEV-04 Product list with search and filter | Nov 29 | #234 | Done |
| S2-DEV-05 Product create and edit form | Nov 30 | #235 | Done |
| S2-DEV-06 Product soft delete and restore | Nov 30 | #237 | Done |
| S2-DEV-07 Price history with effective date | Nov 30 | #239 | Done |
| S2-DEV-08 Current-price display on product page | Nov 30 | #240 | Done |

PR #232 also fixed how rights are loaded at login.

**Sprint 2 final count: 30 of 30 tasks closed on the board.** The Sprint 2 review recorded 23
because it was written before these merged. Use 30 as the Sprint 2 velocity.

Sprint 2 test results were also recorded after the sprint: S2-TST-01 to S2-TST-06 actual
results were added between Dec 1 and Dec 2 (PRs #242 to #257).

## 3. Process and Clean-Up Items Still Open

| # | Item | From | Status on Dec 8 | Evidence |
| --- | --- | --- | --- | --- |
| 1 | Add `.env.example` with variable names only | Sprint 1 retro | Not done | No `.env.example` on `main` |
| 2 | Delete `docs/docs/S1-DBA-04.md` | Sprint 1 retro | Not done | File still on `main` |
| 3 | `docs/sprint-1-review.md` is empty on `main` | Sprint 2 mid-check | Not done | File is 0 bytes on `main` |
| 4 | Name branches with the Task ID | Sprint 1 and 2 retro | Not done | Branches are still `feature/HumanResource`, `test/testing`, `new/ui-ux`, `setup/initial-project-structure` |
| 5 | Update branches with `git pull origin main`, not a PR from `main` | Sprint 2 retro | Not done | 9 PRs since Nov 28 titled "branch update", "update", "branch" or "fetch" (#236, #241, #247, #254, #255, #258, #259, #273, #284) |
| 6 | Rename migration files in run order with `.sql` | Sprint 2 mid-check | Not done | `S3-DBA-01` to `S4-DBA-06` still have no extension or number |
| 7 | Merge tasks that block other roles by day 2 | Sprint 2 retro | Not done | S3-DBA-01 was due day 2 and merged day 6 (Dec 8) |
| 8 | Run tests within a day of each feature merge | Sprint 2 retro | Partly done | Sprint 2 results recorded Dec 1-2; Sprint 3 HR cases are still "Not Run" |
| 9 | Plan Developer load in smaller tasks | Sprint 2 retro | Done | HR Developer work came in smaller PRs (#261 to #263, #287 to #291) |
| 10 | Confirm the course end date and Sprint 3 and 4 dates | Sprint 2 retro | Not done | No dates recorded in the repo |
| 11 | Missing `rights-modal.js` referenced from `index.html` | Found Nov 28 | Done | Reference removed from `index.html` |
| 12 | Put PR titles in the `[S3-XXX-00]` form | Sprint 2 retro | Partly done | Tester and DB Admin PRs use Task IDs; Developer PRs are titled `Feature/human resource` |

## 4. Priority Order for the Rest of Sprint 3

Highest first. Items 1 to 3 affect the sprint goal or the course review; the rest are quick
clean-ups.

| Priority | Item | Why now | Owner | Due |
| --- | --- | --- | --- | --- |
| 1 | Record HR test results (item 8) | The HR module cannot be called done without them | Alexa | Day 9 (Dec 11) |
| 2 | Confirm the course end date (item 10) | Sprint 4 is the largest sprint and needs a real end date | Jixell | Day 7 (Dec 9) |
| 3 | Fill in and merge `docs/sprint-1-review.md` (item 3) | It is a course deliverable and is empty on `main` | Jixell | Day 7 (Dec 9) |
| 4 | Add `.env.example` (item 1) | Needed by anyone setting up the project, including Vercel | Jasmine | Day 8 (Dec 10) |
| 5 | Delete the duplicate DBA document (item 2) | One-line PR | Chadwick | Day 8 (Dec 10) |
| 6 | Rename migrations in run order (item 6) | Needed before the final DB review in Sprint 4 | Chadwick | Sprint 4 day 1 |
| 7 | Task-ID branch names and PR titles (items 4, 12) | Start with the next branch each person creates | Everyone | Ongoing |
| 8 | Stop "branch update" PRs (item 5) | Use `git pull origin main` locally | Everyone | Ongoing |
| 9 | Blocking tasks by day 2 (item 7) | Apply in Sprint 4 planning | Jixell, Chadwick | Sprint 4 day 2 |

## 5. Summary
No Sprint 2 feature work is left. What remains is process and clean-up work. The most
important items are the HR test results, the course end date, and the empty Sprint 1 review.
