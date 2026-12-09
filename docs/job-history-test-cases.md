# Job History Module Test Cases

## 1. Objective

To verify that the Job History Module correctly saves and displays employee job history, including Job, Department, Effective Date, and Salary.

## 2. Test Data

| Field | Sample Test Data |
|---|---|
| Employee No. | EMP-TEST-001 |
| Job | Existing Job from the system |
| Department | Existing Department from the system |
| Effective Date | 2026-01-05 |
| Salary | 25000 |

*Use an existing Job and Department from your website when testing.*

## 3. Test Cases

### TC-01: View Employee Job History

- **Test Data:** Employee with an existing job history record
- **Steps:**
  1. Open the Employee Module.
  2. Find an employee with an existing job history.
  3. Click the History action.
  4. Check the displayed job history.
- **Expected Result:** The system should display the job history of the selected employee.

### TC-02: Add a New Job History Record

- **Test Data:** EMP-TEST-001, existing Job, existing Department, Effective Date: 2026-01-05, Salary: 25000
- **Steps:**
  1. Open the Job History section.
  2. Select the employee.
  3. Choose an existing Job and Department.
  4. Enter the Effective Date and Salary.
  5. Save the record.
- **Expected Result:** The new job history record should be saved and associated with the selected employee.

### TC-03: Verify Effective Date

- **Test Data:** Effective Date: 2026-01-05
- **Steps:**
  1. Open the Job History section.
  2. Add or select a job history record.
  3. Enter or check the Effective Date.
  4. Save the record if it is new.
  5. View the saved job history.
- **Expected Result:** The Effective Date should be saved and displayed correctly.

### TC-04: Verify Salary

- **Test Data:** Salary: 25000
- **Steps:**
  1. Open the Job History section.
  2. Add or select a job history record.
  3. Enter or check the Salary.
  4. Save the record if it is new.
  5. View the saved job history.
- **Expected Result:** The Salary should be saved and displayed correctly.

### TC-05: Verify Employee Association

- **Test Data:** EMP-TEST-001
- **Steps:**
  1. Open the Job History section.
  2. Select an employee and add a job history record.
  3. Save the record.
  4. Open the selected employee's History action.
- **Expected Result:** The saved job history should appear under the correct employee.

### TC-06: Verify Job and Department Information

- **Test Data:** Existing Job and Department
- **Steps:**
  1. Open the Job History section.
  2. Add or view a job history record.
  3. Check the selected Job and Department.
  4. Save the record if it is new.
  5. Review the saved information.
- **Expected Result:** The correct Job and Department should be saved and displayed in the job history record.

## 4. Test Execution Summary

| Test ID | Test Scenario | Status | Actual Result |
|---|---|---|---|
| TC-01 | View Employee Job History | Passed | The job history records of the selected employee were displayed correctly. |
| TC-02 | Add a New Job History Record | Passed | The new job history record was successfully saved and associated with the selected employee. |
| TC-03 | Verify Effective Date | Passed | The Effective Date was saved and displayed correctly. |
| TC-04 | Verify Salary | Passed | The Salary was saved and displayed correctly. |
| TC-05 | Verify Employee Association | Passed | The saved job history appeared under the correct employee. |
| TC-06 | Verify Job and Department Information | Passed | The selected Job and Department were saved and displayed correctly. |

## 5. Bug Log

| Bug ID | Description | Status |
|---|---|---|
| N/A | No bugs recorded. | N/A |

## 6. Notes

- Execute each test case and record the actual result.
- Change the status to Passed or Failed based on the test result.
- If a test fails, document the issue and create a bug report.
- Do not mark a test as Passed if it has not been tested yet.
