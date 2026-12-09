# Full Regression Test Cases

## Objective

To perform full regression testing across all modules to make sure that existing features still work correctly after the recent system updates.

## Test Cases

| Test Case ID | Test Objective | Test Steps | Test Data | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| TC-REG-01 | Verify user login. | 1. Open the Login page.<br>2. Enter valid account details.<br>3. Click Login. | Valid user account | The user can log in successfully and access the dashboard. | Not yet tested. | Not Run |
| TC-REG-02 | Verify invalid login. | 1. Open the Login page.<br>2. Enter an incorrect password.<br>3. Click Login. | Valid email, incorrect password | The system displays an error and does not allow access. | Not yet tested. | Not Run |
| TC-REG-03 | Verify user registration. | 1. Open Register.<br>2. Enter the required information.<br>3. Submit the form. | New test user details | The account is created with the default User role. | Not yet tested. | Not Run |
| TC-REG-04 | Verify user approval. | 1. Log in as Admin.<br>2. Open User Management.<br>3. Select a pending user.<br>4. Approve the account. | Pending test account | The user's account status is updated successfully. | Not yet tested. | Not Run |
| TC-REG-05 | Verify user permissions. | 1. Open User Management.<br>2. Select a user.<br>3. Open Rights.<br>4. Change permissions and save. | Test user with selected rights | The assigned permissions are saved and applied correctly. | Not yet tested. | Not Run |
| TC-REG-06 | Verify customer creation. | 1. Open Customer Management.<br>2. Click Add Customer.<br>3. Enter the required details.<br>4. Save. | Customer name, address, Net 30 payment terms | The customer is saved and displayed in the customer list. | Not yet tested. | Not Run |
| TC-REG-07 | Verify customer editing. | 1. Open an existing customer.<br>2. Edit the customer information.<br>3. Save changes. | Existing customer with updated address | The updated customer information is displayed correctly. | Not yet tested. | Not Run |
| TC-REG-08 | Verify customer status and deletion. | 1. Select an existing customer.<br>2. Perform the available delete or deactivate action.<br>3. Check the customer list. | Existing customer record | The customer status or deletion is handled correctly based on the system rules. | Not yet tested. | Not Run |
| TC-REG-09 | Verify product creation. | 1. Open Product Management.<br>2. Click Add Product.<br>3. Enter the required details.<br>4. Save. | New product name and price | The product is saved and appears in the product list. | Not yet tested. | Not Run |
| TC-REG-10 | Verify product editing. | 1. Select an existing product.<br>2. Update its information.<br>3. Save changes. | Existing product with updated details | The product information is updated correctly. | Not yet tested. | Not Run |
| TC-REG-11 | Verify product price history. | 1. Open an existing product.<br>2. Update its price.<br>3. Save the changes.<br>4. Review its price history. | Existing product with new price | The new price is saved and the price history is recorded correctly. | Not yet tested. | Not Run |
| TC-REG-12 | Verify department management. | 1. Open Department Management.<br>2. Add a department.<br>3. Save the record.<br>4. Review the department list. | New department name | The department is saved and displayed correctly. | Not yet tested. | Not Run |
| TC-REG-13 | Verify job management. | 1. Open Job Management.<br>2. Add a job record.<br>3. Enter the required details.<br>4. Save. | New job title | The job record is saved and displayed correctly. | Not yet tested. | Not Run |
| TC-REG-14 | Verify employee creation. | 1. Open Employee Management.<br>2. Click Add Employee.<br>3. Enter the required details.<br>4. Save. | New employee details | The employee record is saved successfully. | Not yet tested. | Not Run |
| TC-REG-15 | Verify employee editing. | 1. Select an existing employee.<br>2. Update the employee information.<br>3. Save changes. | Existing employee with updated details | The employee information is updated correctly. | Not yet tested. | Not Run |
| TC-REG-16 | Verify employee separation. | 1. Open an existing employee record.<br>2. Enter the separation information using the available action.<br>3. Save changes. | Existing employee record | The employee's separation information is saved correctly. | Not yet tested. | Not Run |
| TC-REG-17 | Verify employee job history. | 1. Open Job History.<br>2. Select an employee.<br>3. Review the job history records. | Existing employee with job history | The employee's job history is displayed correctly. | Not yet tested. | Not Run |
| TC-REG-18 | Verify sales transaction creation. | 1. Open Sales Management.<br>2. Click Add Sale.<br>3. Select a customer and employee.<br>4. Save the transaction. | Existing active customer and employee | The sales transaction is saved with an automatically generated transaction number. | Not yet tested. | Not Run |
| TC-REG-19 | Verify sales detail calculation. | 1. Open a sales transaction.<br>2. Add an existing product.<br>3. Enter the quantity.<br>4. Review the line total and sale total. | Existing product, quantity: 2 | The line total and overall sale total are calculated correctly. | Not yet tested. | Not Run |
| TC-REG-20 | Verify price-as-of-date. | 1. Open the Price-as-of-Date feature.<br>2. Select a product.<br>3. Enter a date.<br>4. Review the displayed price. | Existing product and date with price history | The system displays the correct product price for the selected date. | Not yet tested. | Not Run |
| TC-REG-21 | Verify full payment. | 1. Open the payment section.<br>2. Select a sale.<br>3. Enter an amount equal to the sale total.<br>4. Save the payment. | Payment equal to sale total | The payment is recorded and the remaining balance becomes zero. | Not yet tested. | Not Run |
| TC-REG-22 | Verify partial payment. | 1. Open a sale with an unpaid balance.<br>2. Enter an amount lower than the sale total.<br>3. Save the payment.<br>4. Check the balance. | Payment lower than sale total | The payment is recorded and the remaining balance is calculated correctly. | Not yet tested. | Not Run |
| TC-REG-23 | Verify payment history. | 1. Open a sale with recorded payments.<br>2. Review the payment history.<br>3. Compare the payment amounts with the sale total. | Existing sale with payment records | The payment records are displayed correctly and the remaining balance is accurate. | Not yet tested. | Not Run |
| TC-REG-24 | Verify report generation. | 1. Open Reports.<br>2. Select an available report.<br>3. Enter the required filters.<br>4. Generate the report. | Existing records and valid date range | The selected report is generated and displays the correct information. | Not yet tested. | Not Run |
| TC-REG-25 | Verify report permissions. | 1. Log in as a regular User.<br>2. Open Reports.<br>3. Try opening a report with and without permission. | User account with selected report rights | The user can access only the reports allowed by the assigned permissions. | Not yet tested. | Not Run |
| TC-REG-26 | Verify printing a report. | 1. Open a generated report.<br>2. Click Print.<br>3. Review the print preview. | Generated report | The report opens correctly in the print preview. | Not yet tested. | Not Run |
| TC-REG-27 | Verify saving a report as PDF. | 1. Open a generated report.<br>2. Click Save as PDF.<br>3. Save the file using the browser print dialog. | Generated report | The report can be saved as a PDF file with the correct information. | Not yet tested. | Not Run |
| TC-REG-28 | Verify logout. | 1. Log in using a valid account.<br>2. Click Logout.<br>3. Try opening a protected page again. | Logged-in test account | The session ends and the user can no longer access protected pages without logging in again. | Not yet tested. | Not Run |

## Test Summary

| Result | Count |
|---|---:|
| Passed | 0 |
| Failed | 0 |
| Not Run | 28 |
| **Total** | **28** |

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
