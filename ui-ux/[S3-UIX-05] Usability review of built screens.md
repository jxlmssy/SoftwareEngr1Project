# Usability Review of Built Screens
<img width="2260" height="914" alt="EMPLOYEES Human Resources" src="https://github.com/user-attachments/assets/d4ca8c2d-77d1-49a6-affd-1bcf07a55347" />
<img width="1825" height="914" alt="JOB Human Resources" src="https://github.com/user-attachments/assets/ab214356-da28-4196-995a-c91edaa352cf" />
<img width="1825" height="914" alt="DEPARTMENT Human Resources" src="https://github.com/user-attachments/assets/31a20b6f-c541-4208-a3fb-a73a58ab536b" />
<img width="4516" height="2175" alt="selections" src="https://github.com/user-attachments/assets/ca94f830-ca5f-4410-aa0d-3f88731f04fb" />
<img width="915" height="485" alt="image" src="https://github.com/user-attachments/assets/98d43703-18ac-4a91-ae69-f8c07758412c" />
<img width="578" height="675" alt="image" src="https://github.com/user-attachments/assets/5550962c-2e92-4b9d-ad8f-e6c596e9d7e0" />

# Description
This document records the usability review for task **[S3-UIX-05]**. The Human Resources screens (Employees, Jobs, Departments, Job History and their dialogs) were reviewed against the hi-fi mockups from S3-UIX-04 using common usability heuristics: consistency, clear labels, error prevention, feedback and readability. Each finding has a severity and a recommended fix for the developers.

**File & Assets**
- **UI Blueprint & Repository:** https://www.figma.com/design/O1EsT9in4dEaMgsvskkPuj/SOFT-ENGR-GRP?node-id=0-1&t=iR3IiLJhCXCr15Ke-1
- **Screens Reviewed:** Employees List, Jobs List, Departments List, Filter States (Active / Inactive / All), Add/Edit Employee, Add/Edit Job, Add/Edit Department, Job History, Add/Edit Job History, Delete and Restore Confirmations.

**Severity Scale**
- **High:** Can cause wrong data or confusion; fix before release.
- **Medium:** Slows users down or looks inconsistent; fix this sprint.
- **Low:** Polish.

**Findings**
| # | Screen | Issue | Severity | Recommendation |
|---|---|---|---|---|
| 1 | Add Job History | Employee Number is an empty text box even though the dialog is opened for a specific employee (Katniss Everdeen - E0001). Job and Department are also pre-filled with real values, so a wrong entry can be saved without being noticed. | Medium | Pre-fill Employee Number and make it read-only. Start Job and Department with a "Select…" placeholder. |
| 2 | All lists | Stamps for EDITED/DELETED rows show no user (e.g., "EDITED 10/25/2026, 2:06:00 AM"), while CREATED shows "system". | Medium | Always show `ACTION user, date and time`. |
| 3 | All screens | Date and time formats differ: tables use YYYY-MM-DD, input placeholders use dd/mm/yyyy, filled inputs show mm/dd/yyyy (e.g., 12/19/2023), and stamps use MM/DD/YYYY. Job History stamps also drop the seconds ("06:00 AM"). | Medium | Use one date format (YYYY-MM-DD) across tables, inputs and stamps, and one time format with seconds. |
| 4 | Restore Employee | Restoring an employee who has a separation date keeps that date ("John Cruz will become Active again."). | Medium | Ask whether to clear the separation date, or say so in the confirmation message. |
| 5 | Job History delete confirmation | Message says "This will be marked inactive" without naming the record. Other confirmations name it (e.g., "E0001 · Katniss Everdeen…"). | Medium | Name the entry, e.g., "J0001 · Software Engineer, effective 2026-03-01 will be marked inactive." |
| 6 | Add dialogs | Primary buttons mix "Save" (Job, Department, Job History) and "Save Employee". | Low | Use "Save [Record]" on all Add dialogs: "Save Job", "Save Department", "Save Job History". |
| 7 | Table headers | Pill-shaped headers look like clickable buttons. | Low | If columns are not sortable, use plain header text; if sortable, add sort arrows. |
| 8 | Inactive rows | Red row plus red badge on a dark background lowers text contrast. | Low | Check that row text meets WCAG AA (4.5:1). |
| 9 | Job History | Job and Department text is gray and can look disabled; hint text in dialogs is very small. | Low | Use the normal text color for Active entries and increase the hint text size. |

**What Works Well**
- Same layout, filter tabs, search and actions across Employees, Jobs and Departments, so the screens are easy to learn.
- Labels are consistent: "+ Add Employee / Job / Department", plural search placeholders, "SEP DATE", and "Update Employee / Job / Department / Job History".
- The Job History dropdowns load readable labels ("D0001 - Engineering").
- Soft delete with clear confirmation messages that name the record and explain it can be restored.
- Active/Inactive badges and red inactive rows make status easy to scan.
- Filter tab counts give quick feedback on totals.

**Developer Handoff Notes**
- Fix the High item (#1) before the sprint demo; Medium items (#2, #3, #4, #11) within the sprint; Low items as polish.
- Re-check each fix against the S3-UIX-04 hi-fi mockups and update Figma if a label changes.
- After fixes, retest: add, edit, delete and restore one record on each tab, and add and edit one job history entry.