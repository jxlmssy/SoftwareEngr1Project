# Sprint 1 Review and Retrospective

**Task ID:** S1-SM-05

**Owner:** Jixell Massey Ogbinar (Scrum Master)

**Sprint:** 1 (planned weeks 1-2; work continued into early November)

**Date held:** November 08, 2026

**Attendees:** Chadwick Dela Cruz, Alexa Jane De Lima, Joanne Coree Corpus, Jasmine Mae Ferrer, Jixell Massey Ogbinar (Scrum Master)

## Part A: Sprint Review

### 1. Sprint Goal
Deliver authentication and user management for the HOPE, Inc. ERP: register, login and
logout, password reset, user management, approval and rights.

### 2. Planned vs Merged

| Role | Planned | Merged |
| --- | --- | --- |
| Developer | 8 | 8 |
| DB Admin | 6 | 6 |
| Tester | 6 | 6 |
| UI/UX Designer | 5 | 5 |
| Scrum Master | 5 | 5 (including this)| 
| **Team total** | **30** | **30** |

Reference point: the repo showed evidence for 26 of 30 tasks as of Nov 6. Use the sheet's
Merged count as the final number.

### 3. What Was Delivered
- Repository setup: branch protection, PR and issue templates, team agreement, module sprint map
- Backend scaffold with Supabase connection
- Register (new users pending), login and logout with sessions, reset password
- User Management, superadmin approval, per-action rights dialog
- Database migrations for users, roles, rights and password reset
- Design system, wireframes, hi-fi mockups and a usability review
- Test plan and test cases for authentication, User Management and permissions

### 4. Demo
Show in this order:
1. Register a new user and see "pending approval"
2. Log in as a superadmin, approve the user
3. Assign rights with the rights dialog
4. Log in as the new user, then log out

### 5. Not Finished and Why
N/A

## Part B: Retrospective

### 6. What Went Well
- All changes now go through PRs after branch protection was turned on

### 7. What Did Not Go Well
- Commits were made directly to `main` early on and had to be reverted (PR #48)
- Issues were created before the issue template existed, so they lack its structure


### 8. What We Learned
- Became familiar with Github
- Proper use of Terminal

### 9. Actions for Sprint 2

| Action | Owner | Due |
| --- | --- | --- |
| Update the sheet and board the same day a PR merges | Everyone | Every PR |
| Name branches and PRs with the Task ID (for example `feature/S2-DEV-01-customer-list`) | Everyone | Sprint 2 |
| Create issues from the template before starting work | Jixell | Sprint 2 day 1 |
| Review PRs within 24 hours | Everyone | Ongoing |
| Run and record test results while features are built, not at the end | Alexa | Ongoing |


### 10. Velocity
Sprint 1 merged 30 of 30 tasks. Use this number as the starting estimate for Sprint 2.