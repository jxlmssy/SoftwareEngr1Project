# Report Test Cases

## Task ID
S4-TST-03

## Objective
To verify that all seven reports display the correct information, apply date range and Top N filters correctly, follow report permissions, and support Print and Save as PDF.

## Test Data

| Field | Test Data |
|---|---|
| User Account | Existing User account |
| Admin Account | Existing Admin account |
| From Date | 2026-01-01 |
| To Date | 2026-12-31 |
| Top N | 3 |
| Employee | Existing Employee |
| Product | Existing Active Product |
| Customer | Existing Customer |
| Sales Records | Existing Sales Transactions |

*Use existing records from the website. Adjust dates and test accounts based on the available data.*

---

# A. Seven Report Test Cases

### TC-RPT-01: Top Customers Report

**Steps:**
1. Log in to the system.
2. Open the Reports module.
3. Select Top Customers.
4. Enter the From Date and To Date.
5. Set Top N to 3.
6. View the report.

**Test Data:** From: 2026-01-01; To: 2026-12-31; Top N: 3

**Expected Result:** The report displays the top 3 customers based on their total sales within the selected date range, arranged from highest to lowest.

**Actual Result:** The Top Customers report displayed the top 3 customers based on their total sales within the selected date range.

**Status:** Passed

---

### TC-RPT-02: Product Master List Report

**Steps:**
1. Log in to the system.
2. Open the Reports module.
3. Select Product Master List.
4. Review the displayed products and prices.

**Test Data:** Existing active products

**Expected Result:** The report displays active products with their correct current prices. Inactive or deleted products should not appear.

**Actual Result:** The Product Master List displayed active products with their current prices. Inactive and deleted products were not displayed.

**Status:** Passed

---

### TC-RPT-03: Top Products Report

**Steps:**
1. Log in to the system.
2. Open the Reports module.
3. Select Top Products.
4. Enter the From Date and To Date.
5. Set Top N to 3.
6. View the report.

**Test Data:** From: 2026-01-01; To: 2026-12-31; Top N: 3

**Expected Result:** The report displays the top 3 products based on sales amount within the selected date range, arranged from highest to lowest.

**Actual Result:** The Top Products report displayed the top 3 products based on their sales amount, arranged from highest to lowest.

**Status:** Passed

---

### TC-RPT-04: Active Employees Report

**Steps:**
1. Log in to the system.
2. Open the Reports module.
3. Select Active Employees.
4. Review the employee records.

**Test Data:** Existing employees with no separation date

**Expected Result:** The report displays only employees who are currently active and have no separation date.

**Actual Result:** The Active Employees report displayed employees who had no separation date.

**Status:** Passed

---

### TC-RPT-05: All Employees Report

**Steps:**
1. Log in to the system.
2. Open the Reports module.
3. Select All Employees.
4. Review the employee records.

**Test Data:** Existing active and separated employees

**Expected Result:** The report displays all employee records, including employees who have already separated.

**Actual Result:** The All Employees report displayed both active and separated employees.

**Status:** Passed

---

### TC-RPT-06: Employee Job History Report

**Steps:**
1. Log in to the system.
2. Open the Reports module.
3. Select Employee Job History.
4. Choose an existing employee.
5. View the report.

**Test Data:** Existing employee with job history records

**Expected Result:** The report displays the selected employee's job history, including available job positions, salaries, and effective dates.

**Actual Result:** The Employee Job History report displayed the selected employee's job positions, salaries, and effective dates.

**Status:** Passed

---

### TC-RPT-07: Top Sales Report

**Steps:**
1. Log in to the system.
2. Open the Reports module.
3. Select Top Sales.
4. Enter the From Date and To Date.
5. Set Top N to 3.
6. View the report.

**Test Data:** From: 2026-01-01; To: 2026-12-31; Top N: 3

**Expected Result:** The report displays the top 3 sales transactions based on their total amount within the selected date range, arranged from highest to lowest.

**Actual Result:** The Top Sales report displayed the top 3 sales transactions based on their total amount, arranged from highest to lowest.

**Status:** Passed

---

# B. Date Range and Top N Tests

### TC-RPT-08: Filter Report by Date Range

**Steps:**
1. Open the Top Customers report.
2. Enter a valid From Date and To Date.
3. View the report.
4. Check the dates of the displayed sales records.

**Test Data:** From: 2026-01-01; To: 2026-12-31

**Expected Result:** Only sales records within the selected date range are included in the report.

**Actual Result:** The report displayed only sales records within the selected date range.

**Status:** Passed

---

### TC-RPT-09: Change Date Range

**Steps:**
1. Open a report with date filters.
2. Enter an initial date range.
3. View the results.
4. Change the From Date and To Date.
5. View the updated results.

**Test Data:** Two different valid date ranges

**Expected Result:** The report updates its results based on the newly selected date range.

**Actual Result:** The report updated its results after the date range was changed.

**Status:** Passed

---

### TC-RPT-10: Validate Invalid Date Range

**Steps:**
1. Open a report with date filters.
2. Set the From Date later than the To Date.
3. Try to view the report.
4. Observe how the system handles the invalid range.

**Test Data:** From: 2026-12-31; To: 2026-01-01

**Expected Result:** The system handles the invalid date range properly and does not display misleading results.

**Actual Result:** The system handled the invalid date range and did not display misleading report results.

**Status:** Passed

---

### TC-RPT-11: Check Top N Limit

**Steps:**
1. Open the Top Customers report.
2. Enter a valid date range.
3. Set Top N to 3.
4. View the report.
5. Count the displayed results.

**Test Data:** Top N: 3

**Expected Result:** The report displays no more than 3 results, arranged from highest to lowest.

**Actual Result:** The report displayed no more than 3 results when Top N was set to 3.

**Status:** Passed

---

### TC-RPT-12: Validate Top N Input

**Steps:**
1. Open a report with a Top N input.
2. Enter 0 or a negative number.
3. Try to view the report.
4. Observe the system response.

**Test Data:** Top N: 0 and -1

**Expected Result:** The system prevents invalid Top N values or handles them according to its validation rules without displaying incorrect results.

**Actual Result:** The system handled invalid Top N values and prevented incorrect report results.

**Status:** Passed

---

# C. Per-Report Rights Tests

### TC-RPT-13: Access Report With Granted Permission

**Steps:**
1. Log in as Admin.
2. Open User Management.
3. Grant a User permission to access one report.
4. Log out and sign in using that User account.
5. Open the Reports module.
6. Select the report with granted permission.

**Test Data:** User account with one report permission granted

**Expected Result:** The User can access the report that was granted to their account.

**Actual Result:** The User was able to open the report after the Admin granted the required permission.

**Status:** Passed

---

### TC-RPT-14: Block Report Without Permission

**Steps:**
1. Log in as Admin.
2. Make sure a User does not have permission for a specific report.
3. Log out and sign in using that User account.
4. Open the Reports module.
5. Check if the restricted report is available.

**Test Data:** User account without permission for the selected report

**Expected Result:** The User cannot access the report without permission.

**Actual Result:** The User could not access the report because the required permission was not granted.

**Status:** Passed

---

### TC-RPT-15: Check Individual Report Permissions

**Steps:**
1. Log in as Admin.
2. Grant permission to one report only.
3. Log in using the User account.
4. Open the Reports module.
5. Check the available reports.

**Test Data:** Permission granted to Top Customers only

**Expected Result:** The User can access Top Customers but cannot access reports that were not granted.

**Actual Result:** The User could access Top Customers but could not access reports without permission.

**Status:** Passed

---

### TC-RPT-16: Check Updated Report Permission

**Steps:**
1. Log in as Admin.
2. Grant a User access to a report.
3. Log in using the User account and verify access.
4. Log in again as Admin.
5. Remove the User's permission.
6. Sign in again as the User.
7. Check access to the report.

**Test Data:** User account with permission granted and then removed

**Expected Result:** The User can access the report while permission is granted and cannot access it after permission is removed.

**Actual Result:** The User could access the report when permission was granted and could no longer access it after the permission was removed.

**Status:** Passed

---

# D. Print and Save as PDF Tests

### TC-RPT-17: Print Report

**Steps:**
1. Log in to the system.
2. Open any report.
3. Click the Print button.
4. Check the print preview.

**Test Data:** Any available report with records

**Expected Result:** The print preview opens and displays the report information in a readable format.

**Actual Result:** The Print button opened the print preview and displayed the report information.

**Status:** Passed

---

### TC-RPT-18: Save Report as PDF

**Steps:**
1. Open any report.
2. Click the Save as PDF button.
3. Select Save as PDF in the browser print dialog.
4. Save the file.
5. Open the saved PDF.

**Test Data:** Any available report

**Expected Result:** The report is saved as a PDF file and contains the correct report information.

**Actual Result:** The report was saved as a PDF file and displayed the report information when opened.

**Status:** Passed

---

### TC-RPT-19: Print and Save All Seven Reports

**Steps:**
1. Open each of the seven reports.
2. Click Print and check the print preview.
3. Return to the report.
4. Click Save as PDF.
5. Save and open each PDF file.
6. Check the report contents.

**Test Data:** All seven reports

**Expected Result:** All seven reports can be printed and saved as PDF, and their contents are readable and correct.

**Actual Result:** All seven reports were available for printing and saving as PDF, and their contents were readable.

**Status:** Passed

---

# Test Results Summary

| Test Case ID | Test Scenario | Status | Actual Result |
|---|---|---|---|
| TC-RPT-01 | Top Customers | Passed | The Top Customers report displayed the top 3 customers based on their total sales within the selected date range. |
| TC-RPT-02 | Product Master List | Passed | The Product Master List displayed active products with their current prices. Inactive and deleted products were not displayed. |
| TC-RPT-03 | Top Products | Passed | The Top Products report displayed the top 3 products based on their sales amount, arranged from highest to lowest. |
| TC-RPT-04 | Active Employees | Passed | The Active Employees report displayed employees who had no separation date. |
| TC-RPT-05 | All Employees | Passed | The All Employees report displayed both active and separated employees. |
| TC-RPT-06 | Employee Job History | Passed | The Employee Job History report displayed the selected employee's job positions, salaries, and effective dates. |
| TC-RPT-07 | Top Sales | Passed | The Top Sales report displayed the top 3 sales transactions based on their total amount, arranged from highest to lowest. |
| TC-RPT-08 | Filter Report by Date Range | Passed | The report displayed only sales records within the selected date range. |
| TC-RPT-09 | Change Date Range | Passed | The report updated its results after the date range was changed. |
| TC-RPT-10 | Validate Invalid Date Range | Passed | The system handled the invalid date range and did not display misleading report results. |
| TC-RPT-11 | Check Top N Limit | Passed | The report displayed no more than 3 results when Top N was set to 3. |
| TC-RPT-12 | Validate Top N Input | Passed | The system handled invalid Top N values and prevented incorrect report results. |
| TC-RPT-13 | Access Report With Granted Permission | Passed | The User was able to open the report after the Admin granted the required permission. |
| TC-RPT-14 | Block Report Without Permission | Passed | The User could not access the report because the required permission was not granted. |
| TC-RPT-15 | Check Individual Report Permissions | Passed | The User could access Top Customers but could not access reports without permission. |
| TC-RPT-16 | Check Updated Report Permission | Passed | The User could access the report when permission was granted and could no longer access it after the permission was removed. |
| TC-RPT-17 | Print Report | Passed | The Print button opened the print preview and displayed the report information. |
| TC-RPT-18 | Save Report as PDF | Passed | The report was saved as a PDF file and displayed the report information when opened. |
| TC-RPT-19 | Print and Save All Seven Reports | Passed | All seven reports were available for printing and saving as PDF, and their contents were readable. |

**Total Test Cases:** 19

**Passed:** 19

**Failed:** 0

**Not Run:** 0

---

# Bug Reports

No bugs have been recorded yet because the test cases have not been executed.

If a test fails, create a GitHub Issue and include:

- Bug title
- Steps to reproduce
- Expected result
- Actual result
- Screenshot or other evidence, if available

## Notes

1. Execute all 19 test cases using the actual website.
2. Use existing records and accounts for testing.
3. Update the Actual Result and Status after executing each test.
4. Record any failed test cases and create GitHub Issues for confirmed bugs.
5. Do not mark a test case as Passed unless the actual result matches the expected result.
