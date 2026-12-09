# Wireframes Employee and Profile Screens
<img width="2260" height="914" alt="Wireframe Employees" src="https://github.com/user-attachments/assets/34d5939f-29e6-45a9-8e2e-dc088f73073b" />
<img width="602" height="695" alt="Employee Profile" src="https://github.com/user-attachments/assets/5ee9bf2a-938c-4b16-a019-2ad0f45ed261" />
<img width="627" height="256" alt="Screenshot 2026-12-07 224043" src="https://github.com/user-attachments/assets/1ddbb228-fec4-4ee1-996a-c273a16437c2" />

# Description
This document outlines the wireframe design and UI structure for task **[S3-UIX-02]**. It establishes the Employees screen inside the Human Resources module, including the employee data table, status filters, search, row-level actions, the Add Employee and Edit Employee dialogs, the delete and restore confirmations, the Employee Profile dialog, and the user profile area in the top bar for the Hope, Inc. ERP system.
 
**File & Assets**
- **UI Blueprint & Repository:** https://www.figma.com/design/O1EsT9in4dEaMgsvskkPuj/SOFT-ENGR-GRP?node-id=0-1&t=iR3IiLJhCXCr15Ke-1
- **Main View Panels:** Header & Top Bar (profile badge), Navigation Sidebar, HR Module Tabs, Employees List, Add Employee Dialog, Edit Employee Dialog, Delete and Restore Confirmations, Employee Profile Dialog.
 
**Screen Components and User Flow**
1. **Header & Navigation**
- **Header & Top Bar:** Displays system branding (Hope, Inc. ERP), current screen title (Human Resources), logged-in user profile badge (Superadmin) and a logout action icon.
- **Navigation Sidebar:** Persistent menu featuring links to Dashboard, Customers, Products, Human Resources, Sales, and Reports, plus an ADMINISTRATIONS section containing User Management. The Human Resources link corresponds to the active screen.
- **HR Module Tabs:** Employees, Jobs and Departments. Employees is the selected tab.
- **Sub-Header:** Title "Human Resources" and description subtext: "Team operations, talent management, and payroll."
 
2. **Employees List**
- **Section Title:** "Employees".
- **Status Filter Tabs:** Toggle between Active (6), Inactive (2), and All (8) employees, with record counts shown per tab.
- **Search Bar:** "Search employees..." input.
- **Header Action:** + Add Employee button.
- **Employee Data Table:** Displays columns for EMP NO (e.g., E0001–E0008), LAST NAME, FIRST NAME, GENDER (F, M), BIRTH DATE, HIRE DATE, SEP DATE (separation date, a blank line when none), STATUS (Active, Inactive), STAMP, and row-level ACTIONS.
- **Row-Level Actions:** Active rows show History, Edit and Delete buttons. Inactive rows (E0006 Cruz and E0007 Reyes, which have a separation date) are highlighted and show only a Restore button.
- **History Button:** Opens the employee's Job History (covered in S3-UIX-03).
- **Employee Profile:** Clicking an employee number opens the Employee Profile dialog (see section 6) with available personal details, current employment, and a newest-first job timeline. The timeline and salary are shown only to users with View Job History permission; Edit Profile is shown only to users with Edit Employee permission.
 
3. **Add Employee Dialog**
- **Header:** Title "Add Employee" with subtext "To add employee, fill out the following." and a close (X) icon.
- **Fields (2-column layout):** Employee Number (placeholder "e.g. E0001"), Gender (dropdown, e.g. Female), First Name, Last Name, Birth Date (date picker), Hire Date (date picker), Separation Date (optional, date picker).
- **Action:** Save Employee button.
 
4. **Edit Employee Dialog**
- **Header:** Title "Edit Employee" with subtext "To edit employee's details, fill out the following." and a close (X) icon.
- **Fields:** Same as Add Employee, pre-filled with the selected record.
- **Action:** Update Employee button.
 
5. **Delete and Restore Confirmations**
- **Delete employee?:** "E0001 · Katniss Everdeen will be marked Inactive. You can restore it later." with Cancel and Delete buttons.
- **Restore employee?:** "E0006 · John Cruz will become Active again." with Cancel and Restore buttons.
 
6. **Employee Profile Dialog**
- **Trigger:** Clicking an employee number (e.g., E0001) in the Employees table.
- **Header:** Title "Employee Profile" with subtext "This is a Employee Profile with Job Timeline." and a close (X) icon.
- **Profile Summary:** Avatar placeholder icon, employee full name (e.g., Katniss Everdeen), "Employee No." with the employee number (e.g., E0001), and a status badge ("Active Employee").
- **Header Action:** Edit Profile button (with pencil icon), top right of the summary. Shown only to users with Edit Employee permission.
- **Personal Information:** Two-column Field / Information table with Email (katniss.everdeen@gmail.com), Contact (09198765432) and Hire Date (July 10, 2020).
- **Current Employment:** Two-column table with Job Position (Software Engineer) and Department (Engineering).
- **Job Timeline:** Numbered, newest-first list connected by a vertical line. Each entry shows the job title, start date and Salary. The current position carries a "Current" badge (1 · Software Engineer · July 10, 2020 · Salary: ₱45,000). Older entries follow (2 · Software Engineer · January 25, 2018 · Salary: ₱30,000), and the first entry carries the note "Initial Employment". Shown only to users with View Job History permission.
 
**Developer Handoff Notes**
- **Flow:** Human Resources → Employees tab → list. + Add Employee opens Add Employee; Edit opens Edit Employee pre-filled; History opens Job History; Delete and Restore open their confirmation dialogs; clicking an employee number opens the Employee Profile dialog, whose Edit Profile button opens Edit Employee.
- **Components:** `HRModuleTabs`, `EmployeeTable`, `StatusFilterTabs`, `SearchInput`, `EmployeeFormDialog` (add and edit), `ConfirmDialog`, `UserProfileBadge`, `EmployeeProfileDialog`, `JobTimeline`, reusable table row action buttons.
- **Display Formats:** Dates in the table shown as YYYY-MM-DD. In the Employee Profile dialog, dates shown as Month D, YYYY (e.g., July 10, 2020) and salary shown with the peso sign and thousands separator (e.g., ₱45,000). Gender shown as F or M. Empty separation date shown as a dash/line. Stamps shown as `CREATED|EDITED|DELETED user, date and time`.
- **Validation:** Employee Number, names, gender, birth date and hire date are required. Separation Date is optional and should not be earlier than Hire Date.
- **Status Behavior:** Delete is a soft delete (record becomes Inactive, stamp becomes DELETED). Restore sets it back to Active. The profile badge reflects the status (e.g., "Active Employee").
- **Permissions (Employee Profile):** The Job Timeline and salary require View Job History permission; Edit Profile requires Edit Employee permission. Users without these still see personal information and current employment.
- **Profile:** The Superadmin badge shows the logged-in user's role/name; the logout icon signs the user out.