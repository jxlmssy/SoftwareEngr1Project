# Department and Job Module Test Cases

## 1. Objective

To verify that the Department and Job Modules allow authorized users to add, view, search, edit, and delete department and job records correctly.

## 2. Test Data

| Field | Sample Test Data |
|---|---|
| Department Name | IT Department |
| Another Department | Human Resources |
| Job Title | Software Developer |
| Another Job Title | Project Manager |
| Updated Department Name | Information Technology |
| Updated Job Title | Senior Software Developer |

## 3. Test Cases

### TC-01: View department records
- **Test Data:** Existing department records
- **Steps:**
  1. Log in using an authorized account.
  2. Open Department Management.
  3. View the department list.
  4. Check the displayed department information.
- **Expected Result:** The system should display the available department records correctly.

### TC-02: Add a new department
- **Test Data:** IT Department
- **Steps:**
  1. Open Department Management.
  2. Click Add Department.
  3. Enter the department name.
  4. Save the record.
- **Expected Result:** The new department should be successfully added and displayed in the department list.

### TC-03: Add a department with an empty name
- **Test Data:** Empty department name
- **Steps:**
  1. Open Department Management.
  2. Click Add Department.
  3. Leave the department name empty.
  4. Save the record.
- **Expected Result:** The system should prevent saving the department without a required name and display a validation message.

### TC-04: Search for a department
- **Test Data:** IT Department
- **Steps:**
  1. Open Department Management.
  2. Enter IT Department in the search field.
  3. Review the search results.
- **Expected Result:** The system should display the matching department record.

### TC-05: Edit department details
- **Test Data:** Change IT Department to Information Technology.
- **Steps:**
  1. Open Department Management.
  2. Find IT Department.
  3. Click Edit.
  4. Update the department name.
  5. Save the changes.
- **Expected Result:** The department information should be updated successfully.

### TC-06: Delete a department
- **Test Data:** An existing department record.
- **Steps:**
  1. Open Department Management.
  2. Find the selected department.
  3. Click Delete.
  4. Confirm the action if prompted.
- **Expected Result:** The department should be deleted or marked as inactive according to the system behavior.

### TC-07: View job records
- **Test Data:** Existing job records
- **Steps:**
  1. Open Job Management.
  2. View the job list.
  3. Check the displayed job information.
- **Expected Result:** The system should display the available job records correctly.

### TC-08: Add a new job
- **Test Data:** Software Developer
- **Steps:**
  1. Open Job Management.
  2. Click Add Job.
  3. Enter the job title.
  4. Save the record.
- **Expected Result:** The new job should be successfully added and displayed in the job list.

### TC-09: Add a job with an empty title
- **Test Data:** Empty job title
- **Steps:**
  1. Open Job Management.
  2. Click Add Job.
  3. Leave the job title empty.
  4. Save the record.
- **Expected Result:** The system should prevent saving the job without a required title and display a validation message.

### TC-10: Search for a job
- **Test Data:** Software Developer
- **Steps:**
  1. Open Job Management.
  2. Enter Software Developer in the search field.
  3. Review the search results.
- **Expected Result:** The system should display the matching job record.

### TC-11: Edit job details
- **Test Data:** Change Software Developer to Senior Software Developer.
- **Steps:**
  1. Open Job Management.
  2. Find Software Developer.
  3. Click Edit.
  4. Update the job title.
  5. Save the changes.
- **Expected Result:** The job information should be updated successfully.

### TC-12: Delete a job
- **Test Data:** An existing job record.
- **Steps:**
  1. Open Job Management.
  2. Find the selected job.
  3. Click Delete.
  4. Confirm the action if prompted.
- **Expected Result:** The job should be deleted or marked as inactive according to the system behavior.

## 4. Test Execution Summary

| Test ID | Test Scenario | Status | Actual Result |
|---|---|---|---|
| TC-01 | View department records | Passed | 	The department records were displayed correctly. |
| TC-02 | Add a new department | Passed | The new department was successfully added and appeared in the department list. |
| TC-03 | Add a department with an empty name | Passed | The system prevented saving an empty department name and displayed a validation message. |
| TC-04 | Search for a department | Passed | The matching department record appeared in the search results. |
| TC-05 | Edit department details | Passed | The department name was successfully updated to Information Technology. |
| TC-06 | Delete a department | Passed | The selected department was successfully deleted or marked as inactive. |
| TC-07 | View job records | Passed | The job records were displayed correctly. |
| TC-08 | Add a new job | Passed | The new job was successfully added and appeared in the job list. |
| TC-09 | Add a job with an empty title | Passed | The system prevented saving an empty job title and displayed a validation message. |
| TC-10 | Search for a job | Passed | The matching job record appeared in the search results. |
| TC-11 | Edit job details | Passed | The job title was successfully updated to Senior Software Developer. |
| TC-12 | Delete a job | Passed | The selected job was successfully deleted or marked as inactive. |

## 5. Bug Log

| Bug ID / Issue Link | Related Test ID | Steps to Reproduce | Expected Result | Actual Result | Severity | Status |
|---|---|---|---|---|---|---|
| No bug recorded | — | — | — | — | — | — |

## 6. Notes

- Execute all test cases using approved test accounts.
- Record actual results after testing.
- Mark each test as Passed, Failed, or Blocked.
- Create GitHub Issues for confirmed defects.
- Do not include actual passwords or secret credentials in this document.
