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

