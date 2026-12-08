# HR Salary Visibility and Permission Test Cases

## 1. Objective

To verify that salary information is only visible to users with the proper Job History permission and that each Human Resources permission works independently.

## 2. Test Data

| Field | Sample Test Data |
|---|---|
| Test User | testuser |
| Employee No. | 00001 |
| Job | PR1 - Programmer 1 |
| Department | IT - Information Tech |
| Effective Date | 2010-05-11 |
| Salary | 48000 |
| User Role | User |
| Permission Setup | Controlled by Admin |

**Note:** Use an existing test account and employee record. The sample salary and employee information are based on the system's sample data.

## 3. Test Cases

### TC-01: Verify Salary Visibility Without View Job History Permission

- **Test Data:** User account without `View Job History` permission.
- **Steps:**
  1. Log in as Admin.
  2. Open User Management.
  3. Select a test User account and open Rights.
  4. Remove the View Job History permission.
  5. Save the changes.
  6. Log in using the test User account.
  7. Open Human Resources and check the employee's History action.
- **Expected Result:** The user should not be able to open or view Job History and salary information.

### TC-02: Verify Salary Visibility With View Job History Permission

- **Test Data:** User account with `View Job History` permission.
- **Steps:**
  1. Log in as Admin.
  2. Open User Management and select a test User account.
  3. Enable View Job History.
  4. Save the changes.
  5. Log in using the test User account.
  6. Open an employee's History.
  7. Check the salary information.
- **Expected Result:** The user should be able to view the employee's Job History, including the salary information.

### TC-03: Verify Human Resources Module Access

- **Test Data:** User account without `View Human Resources` permission.
- **Steps:**
  1. Log in as Admin.
  2. Open the test User's Rights.
  3. Remove View Human Resources.
  4. Save the changes.
  5. Log in as the test User.
  6. Check the sidebar and try to access Human Resources.
- **Expected Result:** The user should not be able to access the Human Resources module.

### TC-04: Verify Add Job Permission

- **Test Data:** User account with Add Job permission.
- **Steps:**
  1. Grant the test User access to Human Resources.
  2. Enable Add Job only among the Job action permissions.
  3. Save the changes and log in as the test User.
  4. Open the Jobs tab.
  5. Try to add a new Job.
- **Expected Result:** The user should be allowed to add a Job.

### TC-05: Verify Edit Job Permission

- **Test Data:** User account with Edit Job permission.
- **Steps:**
  1. Enable Edit Job for the test User.
  2. Keep Add Job and Delete Job disabled.
  3. Save the changes and log in as the test User.
  4. Open the Jobs tab.
  5. Try to edit an existing Job.
- **Expected Result:** The user should be allowed to edit a Job but should not be allowed to add or delete one.

### TC-06: Verify Delete Job Permission

- **Test Data:** User account with Delete Job permission.
- **Steps:**
  1. Enable Delete Job for the test User.
  2. Keep Add Job and Edit Job disabled.
  3. Save the changes and log in as the test User.
  4. Open the Jobs tab.
  5. Try to delete an existing test Job.
- **Expected Result:** The user should be allowed to delete a Job but should not be allowed to add or edit one.

### TC-07: Verify Add Department Permission

- **Test Data:** User account with Add Department permission.
- **Steps:**
  1. Enable Add Department for the test User.
  2. Keep Edit Department and Delete Department disabled.
  3. Save the changes and log in as the test User.
  4. Open the Departments tab.
  5. Try to add a new Department.
- **Expected Result:** The user should be allowed to add a Department.

### TC-08: Verify Edit Department Permission

- **Test Data:** User account with Edit Department permission.
- **Steps:**
  1. Enable Edit Department for the test User.
  2. Keep Add Department and Delete Department disabled.
  3. Save the changes and log in as the test User.
  4. Open the Departments tab.
  5. Try to edit an existing Department.
- **Expected Result:** The user should be allowed to edit a Department but should not be allowed to add or delete one.

### TC-09: Verify Delete Department Permission

- **Test Data:** User account with Delete Department permission.
- **Steps:**
  1. Enable Delete Department for the test User.
  2. Keep Add Department and Edit Department disabled.
  3. Save the changes and log in as the test User.
  4. Open the Departments tab.
  5. Try to delete an existing test Department.
- **Expected Result:** The user should be allowed to delete a Department but should not be allowed to add or edit one.

### TC-10: Verify Add Employee Permission

- **Test Data:** User account with Add Employee permission.
- **Steps:**
  1. Enable Add Employee for the test User.
  2. Keep Edit Employee and Delete Employee disabled.
  3. Save the changes and log in as the test User.
  4. Open the Employees tab.
  5. Try to add a new employee.
- **Expected Result:** The user should be allowed to add an employee.

### TC-11: Verify Edit Employee Permission

- **Test Data:** User account with Edit Employee permission.
- **Steps:**
  1. Enable Edit Employee for the test User.
  2. Keep Add Employee and Delete Employee disabled.
  3. Save the changes and log in as the test User.
  4. Open the Employees tab.
  5. Try to edit an existing employee.
- **Expected Result:** The user should be allowed to edit an employee but should not be allowed to add or delete one.

### TC-12: Verify Delete Employee Permission

- **Test Data:** User account with Delete Employee permission.
- **Steps:**
  1. Enable Delete Employee for the test User.
  2. Keep Add Employee and Edit Employee disabled.
  3. Save the changes and log in as the test User.
  4. Open the Employees tab.
  5. Try to delete a test employee.
- **Expected Result:** The user should be allowed to delete an employee but should not be allowed to add or edit one.

### TC-13: Verify Add Job History Permission

- **Test Data:** User account with Add Job History permission.
- **Steps:**
  1. Enable View Job History and Add Job History for the test User.
  2. Keep Edit Job History and Delete Job History disabled.
  3. Save the changes and log in as the test User.
  4. Open an employee's History.
  5. Try to add a new Job History record.
- **Expected Result:** The user should be allowed to add a Job History record but should not be allowed to edit or delete one.

### TC-14: Verify Edit Job History Permission

- **Test Data:** User account with View Job History and Edit Job History permissions.
- **Steps:**
  1. Enable View Job History and Edit Job History.
  2. Keep Add Job History and Delete Job History disabled.
  3. Save the changes and log in as the test User.
  4. Open an employee's History.
  5. Try to edit an existing Job History record.
- **Expected Result:** The user should be allowed to edit a Job History record but should not be allowed to add or delete one.

### TC-15: Verify Delete Job History Permission

- **Test Data:** User account with View Job History and Delete Job History permissions.
- **Steps:**
  1. Enable View Job History and Delete Job History.
  2. Keep Add Job History and Edit Job History disabled.
  3. Save the changes and log in as the test User.
  4. Open an employee's History.
  5. Try to delete a test Job History record.
- **Expected Result:** The user should be allowed to delete a Job History record but should not be allowed to add or edit one.

## 4. Test Execution Summary

| Test ID | Test Scenario | Status | Actual Result |
|---|---|---|---|
| TC-01 | Salary Visibility Without View Permission | Not Run | Not yet tested |
| TC-02 | Salary Visibility With View Permission | Not Run | Not yet tested |
| TC-03 | Human Resources Module Access | Not Run | Not yet tested |
| TC-04 | Add Job Permission | Not Run | Not yet tested |
| TC-05 | Edit Job Permission | Not Run | Not yet tested |
| TC-06 | Delete Job Permission | Not Run | Not yet tested |
| TC-07 | Add Department Permission | Not Run | Not yet tested |
| TC-08 | Edit Department Permission | Not Run | Not yet tested |
| TC-09 | Delete Department Permission | Not Run | Not yet tested |
| TC-10 | Add Employee Permission | Not Run | Not yet tested |
| TC-11 | Edit Employee Permission | Not Run | Not yet tested |
| TC-12 | Delete Employee Permission | Not Run | Not yet tested |
| TC-13 | Add Job History Permission | Not Run | Not yet tested |
| TC-14 | Edit Job History Permission | Not Run | Not yet tested |
| TC-15 | Delete Job History Permission | Not Run | Not yet tested |

## 5. Bug Log

| Bug ID | Description | Status |
|---|---|---|
| N/A | No bugs recorded yet. | N/A |

## 6. Notes

- Use a regular User account when testing individual permissions.
- Grant only the permission being tested, together with the necessary module access.
- For Job History Add, Edit, and Delete tests, also grant View Job History so the user can open the History section.
- Check that disabled permissions prevent the user from performing the related action.
- Use test records when testing Delete permissions.
- Record the actual result and mark each test as Passed or Failed.
- Create a bug report if the system allows an action that the user was not granted permission to perform.
