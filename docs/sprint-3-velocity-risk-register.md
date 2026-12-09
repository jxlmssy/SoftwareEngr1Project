# Sprint 3 Velocity and Sprint 4 Risk Register

**Task ID:** S3-SM-04

**Owner:** Jixell Massey Ogbinar (Scrum Master)

**Sprint:** 3 (Human Resources module)

**Data as of:** December 8, 2026 (day 6), from closed board issues and merges to `main`

## 1. How This Is Measured
- **Unit:** one task (one issue on the board). Every task counts as 1.
- **Done:** the issue is closed after its PR is merged to `main`.
- **Date:** the day the issue was closed (Philippine time).
- **Sprint 3 dates:** December 1 to December 14, 2026, worked out from the "day 1" to
  "day 10" due days on the board. Update this if the real dates differ.

## 2. Velocity

### By sprint

| Sprint | Module | Planned | Done | Velocity |
| --- | --- | --- | --- | --- |
| Sprint 1 | Authentication and user management | 30 | 30 | 30 |
| Sprint 2 | Customer and product | 30 | 30 | 30 (7 Developer tasks finished Nov 29-30, after the Sprint 2 review) |
| Sprint 3 (so far) | Human Resources | 30 | 23 | 23 as of Dec 8 (28 once SM-01 to SM-05 merge) |

> The Sprint 2 review recorded 23 of 30. The board shows all 30 closed by Nov 30, so the
> final Sprint 2 velocity is 30. See `docs/sprint-2-carryover.md`.

### By role

| Role | Sprint 1 | Sprint 2 | Sprint 3 planned | Sprint 3 done | Sprint 3 open |
| --- | --- | --- | --- | --- | --- |
| Developer | 8 of 8 | 8 of 8 | 8 | 6 | 2 |
| DB Admin | 6 of 6 | 6 of 6 | 6 | 6 (plus all 6 Sprint 4 DB tasks early) | 0 |
| Tester | 6 of 6 | 6 of 6 | 6 | 6 | 0 |
| UI/UX Designer | 5 of 5 | 5 of 5 | 5 | 5 | 0 |
| Scrum Master | 5 of 5 | 5 of 5 | 5 | 0 | 5 |
| **Team** | **30** | **30** | **30** | **23** | **7** |

The team has finished every planned task in each sprint so far, but late in the sprint. The
Developer finished 6 of 8 HR tasks by day 6, a big improvement on Sprint 2, where the
mid-sprint check found 1 of 8 merged.

## 3. Sprint 3 Burndown

| Date | Day | Closed that day | Tasks | Remaining (end of day) | Ideal |
| --- | --- | --- | --- | --- | --- |
| Dec 1 | 1 | None | 0 | 30 | 27.9 |
| Dec 2 | 2 | UIX-01 to UIX-05 (#244 to #253), TST-01 (#260) | 6 | 24 | 25.7 |
| Dec 3 | 3 | None | 0 | 24 | 23.6 |
| Dec 4 | 4 | None | 0 | 24 | 21.4 |
| Dec 5 | weekend | None | 0 | 24 | 19.3 |
| Dec 6 | weekend | DEV-01 departments (#262) | 1 | 23 | 17.1 |
| Dec 7 | 5 | DEV-02 jobs (#263), TST-02 to TST-06 (#264 to #269) | 6 | 17 | 15.0 |
| Dec 8 | 6 | DBA-01 to DBA-06 (#274 to #279), DEV-03 to DEV-06 (#288 to #291) | 10 | 7 | 12.9 |
| Dec 9 | 7 |  |  |  | 10.7 |
| Dec 10 | 8 |  |  |  | 8.6 |
| Dec 11 | 9 |  |  |  | 6.4 |
| Dec 12 | weekend |  |  |  | 4.3 |
| Dec 13 | weekend |  |  |  | 2.1 |
| Dec 14 | 10 |  |  |  | 0.0 |

```mermaid
xychart-beta
    title "Sprint 3 Burndown (tasks remaining)"
    x-axis ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14"]
    y-axis "Tasks remaining" 0 --> 30
    line [27.9, 25.7, 23.6, 21.4, 19.3, 17.1, 15.0, 12.9, 10.7, 8.6, 6.4, 4.3, 2.1, 0]
    line [30, 24, 24, 24, 24, 23, 17, 7]
```

The x-axis is the date in December. The first line is the ideal pace and the second is
actual. If the chart does not render, use the table above.

**What it shows:** the team was behind the ideal line from Dec 3 to Dec 7, then moved ahead of
it on Dec 8 when 10 tasks closed in one day. The 7 remaining tasks are DEV-07, DEV-08 and the
5 Scrum Master documents.

## 4. Sprint 4 Risk Register

Sprint 4 (Sales, Reports and Audit) has 30 tasks (#201 to #230). All 6 DB Admin tasks are
already done, so 24 remain. Likelihood and impact are High, Medium or Low.

| # | Risk | Likelihood | Impact | Owner | Mitigation |
| --- | --- | --- | --- | --- | --- |
| R1 | **Developer workload.** 8 large tasks (sales entry, line items, payments, two report parts, balance view, sales soft delete, audit viewer) for one Developer, in the last sprint | High | High | Jasmine, Jixell | Start DEV-01 on day 1; split each task into small PRs; others take UI polish or report layouts where they can |
| R2 | **DEV-07 and DEV-08 roll into Sprint 4** and delay the sales work | Medium | Medium | Jasmine | Finish them by Dec 11; if not, they go to the top of Sprint 4 and Report part 1 (Employee Job History) waits for them |
| R3 | **No confirmed course end date**, so Sprint 4 cannot be scheduled backwards from the demo | High | High | Jixell | Confirm with the instructor before Sprint 4 planning |
| R4 | **Audit log may not show the real user.** The database fills `audit_log` and the stamp columns from the `app.username` setting, and `server.js` never sets it, so records likely show the database login instead of the person | Medium | High | Chadwick, Jasmine | Check a recent `audit_log` row; if needed, pass the username from the server before audit-tracked writes (needed for S4-DEV-08) |
| R5 | **Unit price as of the sales date.** Line items must use the price that was valid on the sale date, not today's price | Medium | High | Jasmine, Alexa | Use the S2 price-as-of-date query; TST-01 includes a sale dated before a price change |
| R6 | **Print / Save as PDF on 7 reports** may look different in each browser | Medium | Medium | Joanne, Jasmine | One shared print stylesheet; test in Chrome and Edge |
| R7 | **End-to-end and full regression tests come last** (TST-04, TST-05 due day 8-9) and have little time if features merge late | High | High | Alexa | Write cases in the first days; run each part as soon as its feature merges |
| R8 | **Test results are not being recorded** (Sprint 3 HR cases are still "Not Run") | High | Medium | Alexa | Record Pass, Fail or Blocked within a day of each merge |
| R9 | **DB work finished before the screens exist.** S4 queries and views may need changes once the sales and report screens are built | Medium | Medium | Chadwick | Stay available to adjust views during Sprint 4; final DB review (S4-DBA-06) re-checked at the end |
| R10 | **Deployment.** The live Vercel site needs the Supabase keys set correctly, and the service role key should be replaced since it was shared in a chat | Medium | High | Jixell | Replace the secret key in Supabase, update Vercel and `.env`, redeploy, and test the live site before the demo |
| R11 | **Release and demo prep** (S4-SM-03 release checklist, S4-SM-04 peer evaluations) squeezed into the last days | Medium | Medium | Jixell | Draft the demo script by Sprint 4 day 5 |
| R12 | **Merges bunched on one or two days**, as in Sprints 2 and 3 | High | Medium | Everyone | Open a PR as soon as each task is done; mid-sprint check on day 5 |

### Top three to watch
1. **R1 Developer workload** together with **R3 end date**: the biggest threats to finishing.
2. **R4 audit user**: quick to check now, hard to fix during the demo.
3. **R7 late testing**: the final sign-off (S4-TST-06) depends on it.

## 5. Advice for Sprint 4 Planning
- Plan around the Developer's capacity. Their 8 tasks are the critical path.
- UI/UX should hand off the sales and report mockups by day 3, as they did in Sprint 3.
- Keep the merge-as-you-go rule. The burndown only helps if work reaches `main` when it is
  done.
