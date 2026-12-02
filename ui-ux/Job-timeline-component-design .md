# Job Timeline Component Design
<img width="1825" height="914" alt="JOB Human Resources" src="https://github.com/user-attachments/assets/d9d833e8-e157-4000-9c8c-f988e3e33879" />
<img width="577" height="662" alt="image" src="https://github.com/user-attachments/assets/67f52ba5-b21d-4dde-bc9e-0f1cacbd0536" />
<img width="412" height="657" alt="image" src="https://github.com/user-attachments/assets/ca7c95ac-849e-4e1c-b291-72cec7b507a5" />

# Description
This document outlines the design and UI structure for task **[S3-UIX-03]**. The job timeline is the **Job History** component: it shows an employee's job, department and salary changes over time, ordered by effective date, with Add, Edit and Delete for each entry in the Hope, Inc. ERP system.

**File & Assets**
- **UI Blueprint & Repository:** https://www.figma.com/design/O1EsT9in4dEaMgsvskkPuj/SOFT-ENGR-GRP?node-id=0-1&t=iR3IiLJhCXCr15Ke-1
- **Main View Panels:** Job History Dialog, Job History Selection (filter states and empty state), Add Job History Dialog, Edit Job History Dialog, Job History Delete Confirmation.

**Screen Components and User Flow**
1. **Job History Dialog**
- **Entry Point:** Opened with the History button on an employee row in the Employees list.
- **Header:** Title "Job History" with the employee name and number as subtext (e.g., "Katniss Everdeen · E0001") and a close (X) icon.
- **Status Filter Tabs:** Active, Inactive and All, with record counts.
- **Header Action:** + Add History button.
- **Timeline Table:** Displays columns for EFFECTIVE DATE (e.g., 2026-08-05, 2026-03-01), JOB (e.g., J0001 – Software Engineer), DEPARTMENT (e.g., D0001 – Engineering), SALARY (e.g., ₱120,500.00, ₱90,500.00), STATUS (Active), STAMP (CREATED or EDITED with user, date and time), and row-level ACTION.
- **Row-Level Actions:** Edit and Delete buttons per entry.
- **Order:** Newest effective date on top, so the first row is the employee's current job and salary.

2. **Job History Selection (States)**
- Separate frames show the table under the All, Inactive and Active tabs.
- **Empty State:** The table shows the message "No job history."

3. **Add Job History Dialog**
- **Header:** Title "Add Job History" with subtext "To add job history details, fill out the following." and a close (X) icon.
- **Fields:** Employee Number (e.g. E0001), Effective Date (date picker), Salary (number input, 00,000.00), Job (dropdown, e.g. "J0001 - Software Engineer"), Department (dropdown, e.g. "D0001 - Engineering").
- **Action:** Save button.

4. **Edit Job History Dialog**
- **Header:** Title "Edit Job History" with a close (X) icon.
- **Fields:** Same as Add Job History, pre-filled with the selected entry.
- **Action:** Update button.

5. **Job History Delete Confirmation**
- **Delete job history?:** "This will be marked Inactive. You can restore it later." with Cancel and Delete buttons.

**Developer Handoff Notes**
- **Flow:** Employees list → History button → Job History dialog → + Add History / Edit / Delete.
- **Components:** `JobHistoryDialog`, `JobHistoryTable`, `StatusFilterTabs`, `JobHistoryFormDialog` (add and edit), `ConfirmDialog`.
- **Data:** Job and Department dropdowns load only Active jobs and departments from S3-UIX-01. Employee Number is pre-filled from the selected employee.
- **Display Formats:** Salary in ₱ with thousands separator and 2 decimals. Effective dates shown as YYYY-MM-DD. Dropdown options shown as `CODE - Description`. Stamps shown as `CREATED|EDITED|DELETED user, date and time`.
- **Sorting:** Sort entries by effective date, newest first.
- **Validation:** All fields are required. Salary must be greater than 0. Effective Date should not be earlier than the employee's Hire Date.