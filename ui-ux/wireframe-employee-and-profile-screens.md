# Wireframes Employee and Profile Screens
<img width="2260" height="914" alt="Wireframe Employee" src="https://github.com/user-attachments/assets/3736996e-6a97-4e5e-95c3-b6e11500ce27" />
<img width="681" height="493" alt="Screenshot 2026-12-01 235850" src="https://github.com/user-attachments/assets/04a8165c-4dcf-4ea7-aaf0-726e7ada388e" />
<img width="686" height="486" alt="Screenshot 2026-12-01 235901" src="https://github.com/user-attachments/assets/c594b2e7-ff7b-4fac-ae4e-e0e08b08327f" />
<img width="570" height="622" alt="Screenshot 2026-12-01 235816" src="https://github.com/user-attachments/assets/b33817f2-ae12-4b5b-9b04-4d577f15284d" />

# Description
This document outlines the wireframe design and UI structure for task **[S3-UIX-02]**. It establishes the Employees screen inside the Human Resources module, including the employee data table, status filters, search, row-level actions, the Add Employee and Edit Employee dialogs, and the user profile area in the top bar for the Hope, Inc. ERP system.

**File & Assets**
- **UI Blueprint & Repository:** https://www.figma.com/design/O1EsT9in4dEaMgsvskkPuj/SOFT-ENGR-GRP?node-id=0-1&t=iR3IiLJhCXCr15Ke-1
- **Main View Panels:** Header & Top Bar (profile badge), Navigation Sidebar, HR Module Tabs, Employees List, Add Employee Dialog, Edit Employee Dialog, Delete and Restore Confirmations.

**Screen Components and User Flow**
1. **Header & Navigation**
- **Header & Top Bar:** Displays system branding (Hope, Inc. ERP), current screen title (Human Resources), logged-in user profile badge (Superadmin) and a logout action icon.
- **Navigation Sidebar:** Persistent menu featuring links to Dashboard, Customers, Products, Human Resources, Sales, and Reports, plus an ADMINISTRATIONS section containing User Management.
- **HR Module Tabs:** Employees, Jobs and Departments. Employees is the selected tab.
- **Sub-Header:** Title "Human Resources" and description subtext: "Team operations, talent management, and payroll."

2. **Employees List**
- **Section Title:** "Employees".
- **Status Filter Tabs:** Toggle between Active (6), Inactive (2), and All (8) employees, with record counts shown per tab.
- **Search Bar:** "Search employee..." input.
- **Header Action:** + Add Employee button.
- **Employee Data Table:** Displays columns for EMP NO (e.g., E0001–E0008), LAST NAME, FIRST NAME, GENDER (F, M), BIRTH DATE, HIRE DATE, SEPARATION DATE (blank line when none), STATUS (Active, Inactive), STAMP, and row-level ACTIONS.
- **Row-Level Actions:** Active rows show History, Edit and Delete buttons. Inactive rows (e.g., E0006 Cruz, E0007 Reyes, which have a separation date) are highlighted and show only a Restore button.
- **History Button:** Opens the employee's Job History (covered in S3-UIX-03).

3. **Filter States**
- Separate frames show the Employees list under the All, Inactive and Active tabs.

4. **Add Employee Dialog**
- **Header:** Title "Add Employee" with subtext "To add employee, fill out the following." and a close (X) icon.
- **Fields (2-column layout):** Employee Number (placeholder "e.g. E0001"), Gender (dropdown, e.g. Female), First Name, Last Name, Birth Date (date picker), Hire Date (date picker), Separation Date (optional, date picker).
- **Action:** Save Employee button.

5. **Edit Employee Dialog**
- **Header:** Title "Edit Employee" with subtext "To edit employee's details, fill out the following." and a close (X) icon.
- **Fields:** Same as Add Employee, pre-filled with the selected record.
- **Action:** Update button.

6. **Delete and Restore Confirmations**
- **Delete employee?:** "E0001 · Katniss Everdeen will be marked Inactive. You can restore it later." with Cancel and Delete buttons.
- **Restore employee?:** "E0006 · John Cruz will become Active again." with Cancel and Restore buttons.

**Developer Handoff Notes**
- **Flow:** Human Resources → Employees tab → list. + Add Employee opens Add Employee; Edit opens Edit Employee pre-filled; History opens Job History; Delete and Restore open their confirmation dialogs.
- **Components:** `HRModuleTabs`, `EmployeeTable`, `StatusFilterTabs`, `SearchInput`, `EmployeeFormDialog` (add and edit), `ConfirmDialog`, `UserProfileBadge`, reusable table row action buttons.
- **Display Formats:** Dates in the table shown as YYYY-MM-DD. Gender shown as F or M. Empty separation date shown as a dash/line. Stamps shown as `CREATED|EDITED|DELETED user, date and time`.
- **Validation:** Employee Number, names, gender, birth date and hire date are required. Separation Date is optional and should not be earlier than Hire Date.
- **Status Behavior:** Delete is a soft delete (record becomes Inactive, stamp becomes DELETED). Restore sets it back to Active.
- **Profile:** The Superadmin badge shows the logged-in user's role/name; the logout icon signs the user out.