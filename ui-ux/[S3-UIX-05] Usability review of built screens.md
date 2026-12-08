# Usability Review of Built Screens
<img width="2260" height="914" alt="EMPLOYEES Human Resources" src="https://github.com/user-attachments/assets/7f4f2eb0-a72a-4f75-8fcd-722a604093c6" />
<img width="1825" height="914" alt="JOB Human Resources" src="https://github.com/user-attachments/assets/63559372-cb28-4e9a-b289-934d47a06b08" />
<img width="1825" height="914" alt="DEPARTMENT Human Resources" src="https://github.com/user-attachments/assets/072f2591-5128-433b-a6d5-dae815130479" />
<img width="681" height="493" alt="Screenshot 2026-12-01 235850" src="https://github.com/user-attachments/assets/baef5a50-083b-43e8-8b2b-d72137a840ee" />
<img width="686" height="486" alt="Screenshot 2026-12-01 235901" src="https://github.com/user-attachments/assets/f6170df5-9a3d-47e5-b905-1207ad445dea" />
<img width="570" height="622" alt="Screenshot 2026-12-01 235816" src="https://github.com/user-attachments/assets/a996b46b-e5a1-44c3-8f31-ac97361a76a2" />
<img width="4516" height="2175" alt="selections" src="https://github.com/user-attachments/assets/9d0ad513-979d-4d62-aed6-ad6b218a7bd3" />

# Description
This document records the usability review for task **[S3-UIX-05]**. The Human Resources screens (Employees, Jobs, Departments, Job History and their dialogs) were reviewed against the hi-fi mockups from S3-UIX-04 using common usability heuristics: consistency, clear labels, error prevention, feedback and readability. Each finding has a severity and a recommended fix for the developers.

**File & Assets**
- **UI Blueprint & Repository:** https://www.figma.com/design/O1EsT9in4dEaMgsvskkPuj/SOFT-ENGR-GRP?node-id=0-1&t=iR3IiLJhCXCr15Ke-1
- **Screens Reviewed:** Employees List, Jobs List, Departments List, Filter States, Add/Edit Employee, Add/Edit Job, Add/Edit Department, Job History, Add/Edit Job History, Delete and Restore Confirmations.

**Severity Scale**
- **High:** Can cause wrong data or confusion; fix before release.
- **Medium:** Slows users down or looks inconsistent; fix this sprint.
- **Low:** Polish.

**Findings**
| # | Screen | Issue | Severity | Recommendation |
|---|---|---|---|---|
| 1 | Employees List | Two columns are labeled "HIRE DATE"; the second one holds the separation date. | High | Rename the second column to "SEPARATION DATE". |
| 2 | Job History / Add & Edit Job History | Department dropdown shows "D0001 - Engineer" but the department is "Engineering". | Medium | Load options from the Departments table so labels match. |
| 3 | All lists | Stamps for EDITED/DELETED rows show no user (e.g., "EDITED 10/25/2026…"), while CREATED shows "system". | Medium | Always show `ACTION user, date and time`. |
| 4 | All screens | Date formats differ: table YYYY-MM-DD, inputs dd/mm/yyyy, stamps MM/DD/YYYY. | Medium | Use one display format (YYYY-MM-DD) across tables and inputs. |
| 5 | Departments List | Button says "+ Add Departments" (plural) while others say "+ Add Job" / "+ Add Employee". | Low | Rename to "+ Add Department". |
| 6 | Search inputs | Placeholders mix singular and plural ("Search employee…", "Search jobs…", "Search departments…"). | Low | Use plural everywhere: "Search employees…". |
| 7 | Edit Employee / Edit Job History | Primary button says "Update edit". | Low | Use "Update Employee" / "Update Job History", matching "Update Job" and "Update Department". |
| 8 | Add dialogs | Primary buttons mix "Save" and "Save Employee". | Low | Use "Save [Record]" on all Add dialogs. |
| 9 | Table headers | Pill-shaped headers look like clickable buttons. | Low | If columns are not sortable, use plain header text; if sortable, add sort arrows. |
| 10 | Inactive rows | Red row plus red badge on dark background lowers text contrast. | Low | Check contrast meets WCAG AA (4.5:1) for row text. |
| 11 | Restore Employee | Restoring an employee who has a separation date keeps that date. | Medium | Ask whether to clear the separation date, or note it in the confirmation message. |
| 12 | Job History | Rows use gray text, which can look disabled. | Low | Use the normal text color for Active entries. |

**What Works Well**
- Same layout, filter tabs, search and actions across Employees, Jobs, Departments and Products — easy to learn.
- Soft delete with clear confirmation messages that name the record and explain it can be restored.
- Active/Inactive badges and red inactive rows make status easy to scan.
- Filter tab counts give quick feedback on totals.

**Developer Handoff Notes**
- Fix the High item (#1) before the sprint demo; Medium items (#2, #3, #4, #11) within the sprint; Low items as polish.
- Re-check each fix against the S3-UIX-04 hi-fi mockups and update Figma if a label changes.
- After fixes, retest: add, edit, delete and restore one record on each tab, and add and edit one job history entry.