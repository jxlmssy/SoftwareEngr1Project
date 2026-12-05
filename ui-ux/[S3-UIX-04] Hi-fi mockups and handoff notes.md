# Hi-fi Mockups and Handoff Notes
<img width="2260" height="914" alt="EMPLOYEES Human Resources" src="https://github.com/user-attachments/assets/7f4f2eb0-a72a-4f75-8fcd-722a604093c6" />
<img width="1825" height="914" alt="JOB Human Resources" src="https://github.com/user-attachments/assets/63559372-cb28-4e9a-b289-934d47a06b08" />
<img width="1825" height="914" alt="DEPARTMENT Human Resources" src="https://github.com/user-attachments/assets/072f2591-5128-433b-a6d5-dae815130479" />
<img width="681" height="493" alt="Screenshot 2026-12-01 235850" src="https://github.com/user-attachments/assets/baef5a50-083b-43e8-8b2b-d72137a840ee" />
<img width="686" height="486" alt="Screenshot 2026-12-01 235901" src="https://github.com/user-attachments/assets/f6170df5-9a3d-47e5-b905-1207ad445dea" />
<img width="570" height="622" alt="Screenshot 2026-12-01 235816" src="https://github.com/user-attachments/assets/a996b46b-e5a1-44c3-8f31-ac97361a76a2" />
<img width="4516" height="2175" alt="selections" src="https://github.com/user-attachments/assets/9d0ad513-979d-4d62-aed6-ad6b218a7bd3" />

# Description
This document presents the high-fidelity mockups and developer handoff notes for task **[S3-UIX-04]**. It turns the S3-UIX-01, S3-UIX-02 and S3-UIX-03 wireframes into the final dark-theme UI for the Human Resources module (Employees, Jobs, Departments and Job History) of the Hope, Inc. ERP system.

**File & Assets**
- **UI Blueprint & Repository:** https://www.figma.com/design/O1EsT9in4dEaMgsvskkPuj/SOFT-ENGR-GRP?node-id=0-1&t=iR3IiLJhCXCr15Ke-1
- **Main View Panels:** Employees, Jobs and Departments lists (hi-fi), Filter States, Add/Edit Employee, Add/Edit Job, Add/Edit Department, Job History, Add/Edit Job History, Delete and Restore Confirmations.

**Screen Components and User Flow**
1. **Layout**
- **Header & Top Bar:** Dark bar with round "H" logo, Hope, Inc. ERP, screen title Human Resources, Superadmin pill badge and logout icon.
- **Navigation Sidebar:** Dark menu items with icons and chevrons. Active item (Human Resources) has a lighter filled background.
- **HR Module Tabs:** Employees, Jobs, Departments segmented control; the active tab has a filled highlight.

2. **List Screens (Employees, Jobs, Departments)**
- Filter tabs with counts, search input and a blue primary + Add button aligned to the right of the section title.
- Tables on a dark card with pill-shaped column headers.
- **Status Badges:** Green "Active" pill, red "Inactive" pill.
- **Inactive Rows:** Dark red row highlight with only a Restore button.
- **Row Buttons:** Small dark buttons — History (employees only), Edit (with pencil icon), Delete.

3. **Filter States**
- One frame per tab (All, Inactive, Active) for each of the three lists.

4. **Dialogs**
- White cards with title, gray subtext, close (X) icon, light-gray inputs and a full-width dark-blue primary button.
- Add/Edit Employee (2-column form), Add/Edit Job, Add/Edit Department, Add/Edit Job History.
- **Job History:** Table of effective date, job, department, salary, status and stamp with + Add History button and empty state.

5. **Confirmations**
- Delete dialogs: Cancel (outlined) and Delete (red filled). Restore dialogs: Cancel (outlined) and Restore (blue filled).
- Messages name the record, e.g., "E0001 · Katniss Everdeen will be marked Inactive. You can restore it later."

**Design Tokens (approximate — confirm exact values in Figma)**
| Token | Use | Approx. value |
|---|---|---|
| Background | Page | very dark navy `#0B0E17` |
| Surface | Sidebar, table card | dark navy `#151A2B` |
| Primary | + Add buttons, Save/Update, Restore | royal blue `#1A1F9C` |
| Success | Active badge | green `#1E5E2E` bg / light green text |
| Danger | Inactive badge, Delete button | red `#B3121B` |
| Inactive row | Row highlight | dark red `#3D1A22` |
| Dialog surface | Modals | white `#FFFFFF` |
| Input | Form fields | light gray `#EEEEF0` |
| Text | Primary / muted | white / gray |

**Developer Handoff Notes**
- **Flow:** Human Resources → tab (Employees / Jobs / Departments) → list → Add / Edit / Delete / Restore. Employees → History → Job History → Add / Edit / Delete history.
- **Components:** `AppHeader`, `Sidebar`, `HRModuleTabs`, `StatusFilterTabs`, `SearchInput`, `DataTable`, `StatusBadge`, `RowActions`, `EmployeeFormDialog`, `JobFormDialog`, `DepartmentFormDialog`, `JobHistoryDialog`, `JobHistoryFormDialog`, `ConfirmDialog` (variant: delete | restore).
- **Styling:** Build with Tailwind using the tokens above as theme colors. Reuse the same table, badge and dialog components across all HR tabs and the Products screens.
- **Display Formats:** Table dates YYYY-MM-DD. Salary in ₱ with thousands separator and 2 decimals. Stamps shown as `CREATED|EDITED|DELETED user, date and time`.
- **Status Behavior:** Delete is a soft delete (Inactive + DELETED stamp); Restore sets Active. Counts on filter tabs update after each action.
- **States to build:** loading, empty ("No job history."), filtered results, and no search matches.