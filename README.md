# HOPE, Inc. ERP

Group project for **Software Engineering 1**. A web-based ERP system with secure
sign-in, user management, per-action rights, and six modules: Customers, Products, Human
Resources, Sales, Reports and Audit. Each user sees only the modules and actions they are
allowed to use.

**Live site:** https://tiramisuerp.vercel.app

## Features

### Authentication and user management (Sprint 1)
- Register (new accounts wait for approval), with email confirmation
- Login and logout with sessions; set a password on first login; reset a forgotten password
- User Management: add, edit, approve, block and unblock users
- Per-action rights by module (view, add, edit, delete), assigned through a rights dialog
- Main page that shows each user only the modules they have rights to

### Customers and Products (Sprint 2)
- Customer and product lists with search and filters
- Create and edit, soft delete and restore (restore needs the right)
- Price history with effective dates, and the current price of each product

### Human Resources (Sprint 3)
- Departments and jobs
- Employees with search, soft delete and separation date
- Job history (promotions and transfers) and an employee profile with a job timeline
- Salary is shown only to users with the View Job History right

### Sales (Sprint 4)
- Sales list with search, and a New Sale header with an auto-numbered transaction
- Line items whose unit price is taken from the price valid on the sale date
- Record payments against a transaction; balances per transaction and per customer
- Sales soft delete and restore with rights

### Reports and Audit (Sprint 4)
- Seven reports: Product Master List, Active Employees, All Employees, Employee Job History,
  Top Customers, Top Products and Top Sales (date range and Top N)
- Print / Save as PDF on every report
- Audit log viewer for the superadmin, with filters

The site works on phones, tablets and laptops.

## Tech Stack
- **Backend:** Node.js and Express
- **Database and auth:** Supabase (PostgreSQL)
- **Frontend:** HTML, CSS and JavaScript, served by the backend
- **Hosting:** Vercel (static frontend, Express API as a serverless function)

## Project Structure
```
backend/       Express server and API (server.js)
api/           Vercel entry point; loads the Express app from backend/
ui-ux/         Frontend pages, styles and design documents
supabase/      Database migrations and DB scripts (see "Set up the database")
docs/          Test plan, test cases, team agreement and sprint reports
.github/       PR and issue templates
package.json   Root package used by `npm start` and by Vercel
vercel.json    Vercel settings: serves ui-ux/ and sends /api/* to the Express app
```

## Requirements
- [Node.js](https://nodejs.org) (LTS version)
- A Supabase project with the three keys below (ask the Developer for them)

No Docker is needed.

## Setup

### 1. Get the code
```
git clone https://github.com/jxlmssy/SoftwareEngr1Project
cd SoftwareEngr1Project
```

### 2. Install packages
From the project folder:
```
npm install
```

On Windows PowerShell, if `npm` is blocked, use `npm.cmd install` instead.

### 3. Set up the database
Open your Supabase project, go to the **SQL Editor**, and run the files in
`supabase/migrations/` in this order. The files after 003 have no `.sql` extension; open
each one and paste its contents into the SQL Editor.

| Order | File | What it does |
| --- | --- | --- |
| 1 | `001_hope_db.sql` | Base HOPE tables, sample data and the audit trigger |
| 2 | `002_roles_permissions.sql` | Roles, modules, rights and user permissions |
| 3 | `003_password_reset.sql` | Password reset tokens |
| 4 | `S2-DBA-01` | Active customer view |
| 5 | `S2-DBA-03` | Payment term check on customers |
| 6 | `S2-DBA-06` | Customer and product search indexes |
| 7 | `S3-DBA-01` | Employee current job and department view |
| 8 | `S3-DBA-02` | One job history row per employee per effective date |
| 9 | `S3-DBA-03` | Links app users to employees |
| 10 | `S3-DBA-06` | HR search indexes |
| 11 | `S4-DBA-01` | Sales totals and line amounts view |
| 12 | `S4-DBA-02` | Payment balance view |

**Optional demo data:** `S2-DBA-05` (customers and products) and `S3-DBA-05` (departments,
jobs and employees).

**Do not run these on a database you want to keep.** They are queries and test scripts used
to check the database, and some of them soft-delete sample records:

| File | What it is |
| --- | --- |
| `S2-DBA-02` | Query: current price of a product |
| `S2-DBA-04` | Test: soft-deletes customer `C0001` and product `AK0002` |
| `S3-DBA-04` | Test: soft-deletes employee `00001`, department `IT` and job `PR2` |
| `S4-DBA-03` | Report queries |
| `S4-DBA-04` | Audit log queries |
| `S4-DBA-05` | Test: checks delete rules and soft-deletes sale `TR000001` |
| `S4-DBA-06` | Final DB review notes |

### 4. Add your environment file
Copy `backend/.env.example` to `backend/.env` (for example `cp backend/.env.example backend/.env`), then fill in your values:
```
SUPABASE_URL=your-supabase-project-url
SUPABASE_PUBLISHABLE_KEY=your-publishable-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

**Never commit `.env` or share the service role key.** It is already listed in `.gitignore`.

### 5. Enable email confirmation
In the Supabase Dashboard, enable email confirmations under **Authentication → Providers → Email**
and set the application URL under **Authentication → URL Configuration**. Supabase uses these
settings to send and redirect the sign-up confirmation link.

### 6. Run the app
From the project folder:
```
npm start
```
Open **http://localhost:3000** in your browser. You can check the database connection at
http://localhost:3000/api/test. Press **Ctrl+C** in the terminal to stop the server.

## Deploying to Vercel
The live site deploys automatically from `main`. To set it up on a new Vercel project:

1. In Vercel, choose **Add New → Project** and import this repository.
2. Keep **Root Directory** as the project folder (`./`) and set **Framework Preset** to
   **Other**. `vercel.json` already sets the output folder and the API route.
3. Under **Environment Variables**, add `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` and
   `SUPABASE_SERVICE_ROLE_KEY`. Type the values without spaces or quotes.
4. Click **Deploy**. When it shows **Ready**, open `<your-site>/api/test` to check the
   database connection.
5. In Supabase, add the Vercel URL under **Authentication → URL Configuration**, so
   confirmation and reset emails link to the live site.

## Running in GitHub Codespaces
1. Add the three keys above as Codespaces secrets in your GitHub settings.
2. Create a codespace on `main`, then run `npm install` and `npm start`.
3. Open port 3000 from the **Ports** tab.

## Troubleshooting
| Problem | Fix |
| --- | --- |
| `fatal: not a git repository` | Open the terminal inside the `SoftwareEngr1Project` folder |
| `npm` is not recognized | Install Node.js, then restart VS Code |
| PowerShell blocks `npm` | Use `npm.cmd`, or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| `Cannot find module` | Run `npm install` in the project folder |
| Connection or table errors | Check the `.env` values and that all migrations in step 3 ran in order |
| Vercel site loads but data does not | Check the three environment variables in Vercel, then redeploy |
| Sign-up or reset email links go to localhost | Add the live URL in Supabase **Authentication → URL Configuration** |

## How We Work
- Never commit directly to `main`. Create a branch named with the Task ID, for example
  `feature/S2-DEV-01-customer-list`, then open a pull request.
- Every PR uses the PR template, includes the Task ID, and needs one review before merging.
- Each task has an issue created from the Sprint task template, on its Sprint project board.
- Details are in `docs/team-agreement.md`.

## Team
| Role | Member |
| --- | --- |
| Scrum Master | Jixell Massey Ogbinar |
| Developer | Jasmine Mae Ferrer |
| DB Admin | Chadwick Aaron Dela Cruz |
| Tester | Alexa Jane De Lima |
| UI/UX Designer | Joanne Coree Corpus |

## Documentation
- Team agreement: `docs/team-agreement.md`
- Module and sprint plan: `docs/module-sprint-map.md`
- Sprint planning, mid-sprint checks, reviews and retrospectives: `docs/sprint-*.md`
- Test plan, test cases and the final test sign-off: `docs/test-plan.md`,
  `docs/sprint-1-4-full-regression-test-cases.md` and `docs/sprint-4-final-test-sign-off-report.md`
- Release checklist and demo script: `docs/release-checklist-and-demo-script.md`
- Final review and project report: `docs/final-review-and-project-report.md`
- Design system and mockups: `ui-ux/`
