# Wireframes Department and Job Screens
<img width="1825" height="914" alt="Wireframe Jobs" src="https://github.com/user-attachments/assets/63ca058c-29b2-416a-b91d-cdf7a000bc3f" />
<img width="1825" height="914" alt="Wireframe Department" src="https://github.com/user-attachments/assets/c34dc04d-09c6-4fb3-954e-a13b688ba517" />
<img width="681" height="493" alt="Screenshot 2026-12-01 235850" src="https://github.com/user-attachments/assets/1e9760fa-9637-4501-bc5d-7a47413a1064" />
<img width="686" height="486" alt="Screenshot 2026-12-01 235901" src="https://github.com/user-attachments/assets/ce4233e3-df73-443a-b7cd-228788bfe301" />
<img width="570" height="622" alt="Screenshot 2026-12-01 235816" src="https://github.com/user-attachments/assets/27d24175-794a-467f-97db-eea4dd416ac6" />

# Description
This document outlines the wireframe design and UI structure for task **[S3-UIX-01]**. It establishes the Jobs and Departments screens inside the Human Resources module, including the data tables, status filters, search, row-level actions, and the Add Job, Edit Job, Add Department and Edit Department dialogs for the Hope, Inc. ERP system.

**File & Assets**
- **UI Blueprint & Repository:** https://www.figma.com/design/O1EsT9in4dEaMgsvskkPuj/SOFT-ENGR-GRP?node-id=0-1&t=iR3IiLJhCXCr15Ke-1
- **Main View Panels:** Header & Top Bar, Navigation Sidebar, HR Module Tabs, Jobs List, Departments List, Add Job Dialog, Edit Job Dialog, Add Department Dialog, Edit Department Dialog, Delete and Restore Confirmations.

**Screen Components and User Flow**
1. **Header & Navigation**
- **Header & Top Bar:** Displays system branding (Hope, Inc. ERP), current screen title (Human Resources), logged-in user profile badge (Superadmin), and a logout action icon.
- **Navigation Sidebar:** Persistent menu featuring links to Dashboard, Customers, Products, Human Resources, Sales, and Reports, plus an ADMINISTRATIONS section containing User Management. The Human Resources link corresponds to the active screen.
- **HR Module Tabs:** Segmented control with Employees, Jobs and Departments. The selected tab is outlined.
- **Sub-Header:** Title "Human Resources" and description subtext: "Team operations, talent management, and payroll."

2. **Jobs List**
- **Section Title:** "Jobs".
- **Status Filter Tabs:** Toggle between Active (3), Inactive (1), and All (4) jobs, with record counts shown per tab.
- **Search Bar:** "Search jobs..." input for quickly finding a job record.
- **Header Action:** + Add Job button for creating a new job record.
- **Job Data Table:** Displays columns for JOB NO (e.g., J0001–J0004), DESCRIPTION (e.g., Software Engineer, Sales Manager, HR Specialist, Accountant), STATUS (Active, Inactive), STAMP (CREATED, EDITED or DELETED with user and date and time), and row-level ACTIONS.
- **Row-Level Actions:** Active rows show Edit and Delete buttons. Inactive rows are highlighted and show only a Restore button.

3. **Departments List**
- **Section Title:** "Departments".
- **Status Filter Tabs:** Toggle between Active (3), Inactive (1), and All (4) departments, with record counts shown per tab.
- **Search Bar:** "Search departments..." input.
- **Header Action:** + Add Departments button for creating a new department record.
- **Department Data Table:** Displays columns for DEPT NO (e.g., D0001–D0004), DESCRIPTION (e.g., Engineering, Sales, Human Resources, Finance), STATUS, STAMP, and row-level ACTIONS.
- **Row-Level Actions:** Active rows show Edit and Delete buttons. Inactive rows are highlighted and show only a Restore button.

4. **Filter States**
- Separate frames show the Jobs and Departments lists under the All, Inactive and Active tabs.

5. **Add Job / Edit Job Dialogs**
- **Header:** Title "Add Job" (subtext "To add job details, fill out the following.") or "Edit Job" (subtext "To edit job details, fill out the following."), with a close (X) icon.
- **Fields:** Job Code (placeholder "e.g. J0001"), Job Description ("Enter job description").
- **Action:** Save (Add) or Update Job (Edit).

6. **Add Department / Edit Department Dialogs**
- **Header:** Title "Add Department" (subtext "To add department details, fill out the following.") or "Edit Department" (subtext "To edit department details, fill out the following."), with a close (X) icon.
- **Fields:** Department Code (placeholder "e.g. D0001"), Department Description ("Enter department description").
- **Action:** Save (Add) or Update Department (Edit).

7. **Delete and Restore Confirmations**
- **Delete job? / Delete department?:** Shows the record code and name (e.g., "J0001 · Software Engineer will be marked Inactive. You can restore it later.") with Cancel and Delete buttons.
- **Restore job? / Restore department?:** Shows the record (e.g., "D0004 · Finance will become Active again.") with Cancel and Restore buttons.

**Developer Handoff Notes**
- **Flow:** Human Resources → Jobs tab or Departments tab → list. + Add Job / + Add Departments opens the Add dialog; Edit opens the Edit dialog pre-filled; Delete and Restore open their confirmation dialogs.
- **Components:** `HRModuleTabs`, `JobTable`, `DepartmentTable`, `StatusFilterTabs`, `SearchInput`, `JobFormDialog` (add and edit), `DepartmentFormDialog` (add and edit), `ConfirmDialog` (delete and restore), reusable table row action buttons.
- **Display Formats:** Codes use a letter prefix and 4 digits (J0001, D0001). Stamps shown as `CREATED|EDITED|DELETED user, date and time`.
- **Status Behavior:** Delete is a soft delete: the record becomes Inactive and the stamp changes to DELETED. Restore sets it back to Active. Active/Inactive/All tabs filter by status and update counts.