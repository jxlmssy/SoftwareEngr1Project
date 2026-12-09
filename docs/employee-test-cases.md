# Employee Module Test Cases

## 1. Objective

To verify that the Employee Module works correctly, including viewing, adding, searching, editing, deleting, and restoring employee records.

## 2. Test Data

| Field | Sample Test Data |
|---|---|
| Employee No. | 99999 |
| First Name | Ana |
| Last Name | Santos |
| Gender | M |
| Birth Date | 2000-01-15 |
| Hire Date | 2026-01-05 |
| Separation Date | Leave blank |

## 3. Test Cases

### TC-01: View Employee Records

- **Test Data:** Existing employee records
- **Steps:**
  1. Log in to the website.
  2. Open the Employee Module.
  3. Check the employee list.
- **Expected Result:** The employee list should display the available employee records and their details.

### TC-02: Add a New Employee

- **Test Data:** 99999, Ana, Santos, M, 2000-01-15, 2026-01-05
- **Steps:**
  1. Open the Employee Module.
  2. Click the Add Employee button.
  3. Enter the required employee information.
  4. Click Save.
- **Expected Result:** The new employee record should be saved and displayed in the employee list.

### TC-03: Add Employee with Missing Required Fields

- **Test Data:** Leave one or more required fields blank.
- **Steps:**
  1. Open the Add Employee form.
  2. Leave one or more required fields empty.
  3. Click Save.
- **Expected Result:** The system should prevent saving and display a required fields validation message.

### TC-04: Add Employee with Duplicate Employee No.

- **Test Data:** Use an Employee No. that already exists.
- **Steps:**
  1. Open the Add Employee form.
  2. Enter an existing Employee No.
  3. Complete the other required fields.
  4. Click Save.
- **Expected Result:** The system should prevent duplicate Employee No. entries and display an error message.

### TC-05: Search Employee by Employee No.

- **Test Data:** 99999
- **Steps:**
  1. Open the Employee Module.
  2. Enter 99999 in the search field.
  3. Check the search results.
- **Expected Result:** The matching employee record should be displayed.

### TC-06: Search Employee by Name

- **Test Data:** Ana or Santos
- **Steps:**
  1. Open the Employee Module.
  2. Enter the employee's first name or last name in the search field.
  3. Check the search results.
- **Expected Result:** The system should display employee records matching the entered name.

### TC-07: Edit Employee Information

- **Test Data:** Existing employee record
- **Steps:**
  1. Find an existing employee record.
  2. Click Edit.
  3. Change the employee's editable information.
  4. Click Save.
- **Expected Result:** The updated information should be saved and displayed. The Employee No. should remain read-only while editing.

### TC-08: Save Employee Without Separation Date

- **Test Data:** Valid employee information with Separation Date left blank
- **Steps:**
  1. Open the Add Employee form.
  2. Enter all required employee information.
  3. Leave the Separation Date blank.
  4. Click Save.
- **Expected Result:** The system should allow the employee record to be saved because the Separation Date is optional.

### TC-09: Delete an Employee Record

- **Test Data:** Existing active employee record
- **Steps:**
  1. Find an active employee record.
  2. Click Delete.
  3. Confirm the action.
  4. Check the employee list.
- **Expected Result:** The system should mark the employee as inactive instead of permanently deleting the record.

### TC-10: Restore an Inactive Employee

- **Test Data:** Existing inactive employee record
- **Steps:**
  1. Log in as Admin or Superadmin.
  2. Open the Employee Module.
  3. Select the Inactive filter.
  4. Find an inactive employee record.
  5. Click Restore.
- **Expected Result:** The employee record should become active again and appear in the Active employee list.

### TC-11: Verify Employee Visibility by User Role

- **Test Data:** Active and inactive employee records
- **Steps:**
  1. Log in as a regular User.
  2. Open the Employee Module.
  3. Check the employee records and available filters.
  4. Log in as Admin or Superadmin.
  5. Open the Employee Module again.
- **Expected Result:** Regular Users should only see active employee records. Admin and Superadmin should have access to the Active, Inactive, and All filters.

### TC-12: View Employee Job History

- **Test Data:** Employee record with existing job history
- **Steps:**
  1. Open the Employee Module.
  2. Find an employee with existing job history.
  3. Click the History action.
  4. Check the displayed information.
- **Expected Result:** The system should display the selected employee's job history.

### TC-13: Filter Employee List by Status

- **Test Data:** Active and inactive employee records
- **Steps:**
  1. Open the Employee Module as Admin or Superadmin.
  2. Select Active, Inactive, and All in turn.
  3. Check that the employee rows and displayed counts update for each selection.
- **Expected Result:** Each filter should show only records matching its status, and All should show both active and inactive records.

### TC-14: Enter Numeric Employee Number

- **Test Data:** Enter `A1234` in the Employee Number field.
- **Steps:**
  1. Open the Add Employee form.
  2. Enter letters and digits in the Employee Number field.
  3. Check the field value.
- **Expected Result:** Non-numeric characters are removed, and the field accepts no more than five digits.

## 4. Test Execution Summary

| Test ID | Test Scenario | Status | Actual Result |
|---|---|---|---|

| TC-01 | View Employee Records | Passed | The employee records and their details were displayed correctly. |
| TC-02 | Add a New Employee | Passed | The new employee record was successfully saved and displayed in the employee list. |
| TC-03 | Missing Required Fields | Passed | The system prevented saving the employee record with missing required fields and displayed a validation message. |
| TC-04 | Duplicate Employee No. | Passed | The system prevented the duplicate Employee No. and displayed an error message. |
| TC-05 | Search by Employee No. | Passed | The matching employee record was displayed when searching by Employee No. |
| TC-06 | Search by Name | Passed | The matching employee records were displayed when searching by first name or last name. |
| TC-07 | Edit Employee Information | Passed | 	The employee information was successfully updated, and the Employee No. remained read-only. |
| TC-08 | Save Without Separation Date | Passed | The employee record was successfully saved even with the Separation Date left blank. |
| TC-09 | Delete Employee Record | Passed | The employee record was marked as inactive instead of being permanently deleted. |
| TC-10 | Restore Inactive Employee | Passed | The inactive employee was successfully restored and appeared in the Active employee list. |
| TC-11 | Employee Visibility by Role | Passed | 	Regular Users only saw active employee records, while Admin and Superadmin could access the Active, Inactive, and All filters. |
| TC-12 | View Employee Job History | Passed | 	The selected employee's job history was displayed correctly. |

## 5. Bug Log

| Bug ID | Description | Status |
|---|---|---|
| N/A | No bugs recorded. | N/A |

## 6. Notes

- All test cases must be executed before marking them as Passed or Failed.
- If a test fails, document the issue and create a bug report.
- Update the Test Execution Summary based on the actual test results.
- Do not mark a test as Passed if it has not been tested yet.
