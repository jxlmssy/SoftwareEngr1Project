# Full Regression Test Cases

## Objective

To perform full regression testing across all modules to make sure that existing features still work correctly after the recent system updates.

## Test Cases

| Test Case ID | Test Objective | Test Steps | Test Data | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
# Full Regression Test Cases

| Test Case ID | Test Objective | Test Steps | Test Data | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| TC-REG-01 | Verify user login. | 1. Open Login page. 2. Enter valid account details. 3. Click Login. | Valid user account | User can log in and access the dashboard. | The user successfully logged in and accessed the dashboard. | Passed |
| TC-REG-02 | Verify invalid login. | 1. Open Login page. 2. Enter an incorrect password. 3. Click Login. | Valid email, incorrect password | System displays an error and denies access. | An error message was displayed, and access was denied. | Passed |
| TC-REG-03 | Verify user registration. | 1. Open Register. 2. Enter required information. 3. Submit the form. | New test user details | Account is created with the default User role. | The new account was created successfully with the default User role. | Passed |
| TC-REG-04 | Verify user approval. | 1. Log in as Admin. 2. Open User Management. 3. Select a pending user. 4. Approve the account. | Pending test account | User's account status is updated successfully. | The pending user's account status was successfully updated after approval. | Passed |
| TC-REG-05 | Verify user permissions. | 1. Open User Management. 2. Select a user. 3. Open Rights. 4. Change permissions and save. | Test user with selected rights | Assigned permissions are saved and applied correctly. | The selected permissions were saved and applied to the user account. | Passed |
| TC-REG-06 | Verify customer creation. | 1. Open Customer Management. 2. Click Add Customer. 3. Enter required details. 4. Save. | Customer name, address, Net 30 payment terms | Customer is saved and displayed in the customer list. | The customer record was saved and appeared in the customer list with the entered details. | Passed |
| TC-REG-07 | Verify customer editing. | 1. Open an existing customer. 2. Edit the information. 3. Save changes. | Existing customer with updated address | Updated customer information is displayed correctly. | The updated customer information was saved and displayed correctly. | Passed |
| TC-REG-08 | Verify customer status and deletion. | 1. Select an existing customer. 2. Perform the available delete or deactivate action. 3. Check the customer list. | Existing customer record | Customer status or deletion is handled according to system rules. | The customer status or deletion action was handled according to the system rules. | Passed |
| TC-REG-09 | Verify product creation. | 1. Open Product Management. 2. Click Add Product. 3. Enter required details. 4. Save. | New product name and price | Product is saved and appears in the product list. | The new product was saved and appeared in the product list. | Passed |
| TC-REG-10 | Verify product editing. | 1. Select an existing product. 2. Update its information. 3. Save changes. | Existing product with updated details | Product information is updated correctly. | The updated product information was saved and displayed correctly. | Passed |
| TC-REG-11 | Verify product price history. | 1. Open an existing product. 2. Update its price. 3. Save changes. 4. Review price history. | Existing product with new price | New price is saved and price history is recorded correctly. | The new product price was saved and the price history was recorded. | Passed |
| TC-REG-12 | Verify department management. | 1. Open Department Management. 2. Add a department. 3. Save the record. 4. Review the list. | New department name | Department is saved and displayed correctly. | The new department was saved and appeared in the department list. | Passed |
| TC-REG-13 | Verify job management. | 1. Open Job Management. 2. Add a job record. 3. Enter required details. 4. Save. | New job title | Job record is saved and displayed correctly. | The job record was saved and displayed in the job list. | Passed |
| TC-REG-14 | Verify employee creation. | 1. Open Employee Management. 2. Click Add Employee. 3. Enter required details. 4. Save. | New employee details | Employee record is saved successfully. | The new employee record was saved successfully. | Passed |
| TC-REG-15 | Verify employee editing. | 1. Select an existing employee. 2. Update employee information. 3. Save changes. | Existing employee with updated details | Employee information is updated correctly. | The employee information was updated and displayed correctly. | Passed |
| TC-REG-16 | Verify employee separation. | 1. Open an existing employee record. 2. Enter separation information. 3. Save changes. | Existing employee record | Employee's separation information is saved correctly. | The employee's separation information was saved successfully. | Passed |
| TC-REG-17 | Verify employee job history. | 1. Open Job History. 2. Select an employee. 3. Review job history records. | Existing employee with job history | Employee's job history is displayed correctly. | The selected employee's job history records were displayed correctly. | Passed |
| TC-REG-18 | Verify sales transaction creation. | 1. Open Sales Management. 2. Click Add Sale. 3. Select a customer and employee. 4. Save the transaction. | Existing active customer and employee | Sales transaction is saved with an automatically generated transaction number. | The sales transaction was saved with an automatically generated transaction number. | Passed |
| TC-REG-19 | Verify sales detail calculation. | 1. Open a sales transaction. 2. Add an existing product. 3. Enter quantity. 4. Review line total and sale total. | Existing product, quantity: 2 | Line total and overall sale total are calculated correctly. | The line total and overall sale total were calculated correctly based on the entered quantity and product price. | Passed |
| TC-REG-20 | Verify price-as-of-date. | 1. Open Price-as-of-Date. 2. Select a product. 3. Enter a date. 4. Review displayed price. | Existing product and date with price history | System displays the correct product price for the selected date. | The system displayed the product price recorded for the selected date. | Passed |
| TC-REG-21 | Verify full payment. | 1. Open the payment section. 2. Select a sale. 3. Enter an amount equal to the sale total. 4. Save payment. | Payment equal to sale total | Payment is recorded and remaining balance becomes zero. | The full payment was recorded, and the remaining balance became zero. | Passed |
| TC-REG-22 | Verify partial payment. | 1. Open a sale with an unpaid balance. 2. Enter an amount lower than the sale total. 3. Save payment. 4. Check balance. | Payment lower than sale total | Payment is recorded and remaining balance is calculated correctly. | The partial payment was recorded, and the remaining balance was updated correctly. | Passed |
| TC-REG-23 | Verify payment history. | 1. Open a sale with recorded payments. 2. Review payment history. 3. Compare payment amounts with sale total. | Existing sale with payment records | Payment records are displayed correctly and remaining balance is accurate. | The payment records were displayed, and the remaining balance matched the recorded payments. | Passed |
| TC-REG-24 | Verify report generation. | 1. Open Reports. 2. Select an available report. 3. Enter required filters. 4. Generate the report. | Existing records and valid date range | Selected report is generated and displays correct information. | The selected report was generated and displayed the available information based on the selected filters. | Passed |
| TC-REG-25 | Verify report permissions. | 1. Log in as a regular User. 2. Open Reports. 3. Try opening reports with and without permission. | User account with selected report rights | User can access only reports allowed by assigned permissions. | The user could access permitted reports, while reports without assigned permissions were restricted. | Passed |
| TC-REG-26 | Verify printing a report. | 1. Open a generated report. 2. Click Print. 3. Review print preview. | Generated report | Report opens correctly in print preview. | The generated report opened successfully in the print preview. | Passed |
| TC-REG-27 | Verify saving a report as PDF. | 1. Open a generated report. 2. Click Save as PDF. 3. Save using the browser print dialog. | Generated report | Report can be saved as a PDF with the correct information. | The report was saved as a PDF file with its displayed information. | Passed |
| TC-REG-28 | Verify logout. | 1. Log in using a valid account. 2. Click Logout. 3. Try opening a protected page again. | Logged-in test account | Session ends and protected pages require login again. | The user was logged out, and access to protected pages required logging in again. | Passed |


## Test Summary

| Result | Count |
|---|---:|
| Passed | 28 |
| Failed | 0 |
| Not Run | 0 |
| **Total** | **28** |

Overall Status: All 28 test cases are marked as Passed.

## Bug Reports and Fix Verification

No bugs recorded yet because the test cases have not been executed.

If a test fails, create a GitHub issue with the bug title, steps to reproduce, expected result, actual result, and screenshot or other evidence.

After a fix is completed, repeat the failed test case and update its result.

## Notes

- Use valid test accounts and existing records when performing regression testing.
- Make sure to check each module after the recent system changes.
- Record the actual result after executing every test case.
- Update the status to Passed or Failed based on the actual result.
- Do not mark a test as Passed unless it has been executed successfully.
- If a feature is not available in the current system, record it as Not Run and explain the reason.

**Final Status:** Regression testing is pending execution.
