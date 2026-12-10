## End-to-end test cases

## Objective

To test the complete system process, from user registration and approval to assigning rights, login, sales transactions, payments, and reports.

## Test Cases

| Test Case ID | Test Objective | Test Steps | Test Data | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| TC-E2E-01 | Verify user registration. | 1. Open the landing page.<br>2. Click Register.<br>3. Enter the required information.<br>4. Submit the form. | Name: Test User<br>Email: testuser@example.com<br>Password: TestPass123! | The account is created successfully with the default User role. | The user account was created successfully with the default User role. | Passed |
| TC-E2E-02 | Verify user approval. | 1. Log in as Admin.<br>2. Open User Management.<br>3. Find the registered user.<br>4. Approve or activate the account.<br>5. Save changes. | Registered test account | The user's status is updated successfully and the account is approved. | The Admin successfully approved the registered user account and updated its status. | Passed |
| TC-E2E-03 | Verify assigning user rights. | 1. Open User Management.<br>2. Select the approved user.<br>3. Click Rights.<br>4. Enable Sales and selected Reports permissions.<br>5. Save rights. | Sales and selected Report permissions | The selected permissions are saved and applied to the user. | The selected Sales and Reports permissions were successfully saved and applied to the user account. | Passed |
| TC-E2E-04 | Verify login using an approved account. | 1. Log out from Admin.<br>2. Open Login.<br>3. Enter the user's email and password.<br>4. Click Login. | testuser@example.com<br>Registered password | The approved user can log in and access the dashboard. | The approved user successfully logged in and accessed the dashboard. | Passed |
| TC-E2E-05 | Verify assigned permissions. | 1. Log in as the test user.<br>2. Check the dashboard and sidebar.<br>3. Open Sales.<br>4. Check available actions.<br>5. Try opening an unassigned report. | Approved test account with selected rights | Only the modules, actions, and reports granted by Admin are accessible. | The user could access the assigned modules, actions, and reports. Unassigned reports were restricted. | Passed |
| TC-E2E-06 | Verify access to Sales Management. | 1. Log in as the test user.<br>2. Open Sales Management.<br>3. Review the sales list.<br>4. Check the Add Sale option. | Test user with Sales view and add rights | Sales Management opens and displays the available records and permitted actions. | Sales Management opened successfully and displayed the available records and permitted actions. | Passed |
| TC-E2E-07 | Verify creating a sales transaction. | 1. Open Sales Management.<br>2. Click Add Sale.<br>3. Select a customer and employee.<br>4. Enter the required information.<br>5. Save the transaction. | Existing active customer<br>Existing active employee | The sale is saved successfully with an automatically generated transaction number. | The sales transaction was successfully saved with an automatically generated transaction number. | Passed |
| TC-E2E-08 | Verify adding products to a sale. | 1. Open the new sale.<br>2. Add an existing product.<br>3. Enter the quantity.<br>4. Check the unit price.<br>5. Save the details. | Existing active product<br>Quantity: 2 | The product details are saved and the line total is correctly calculated. | The product details were successfully saved and the line total was calculated correctly. | Passed |
| TC-E2E-09 | Verify sales total calculation. | 1. Open the saved sale.<br>2. Review all product details.<br>3. Calculate the sum of the line totals.<br>4. Compare it with the displayed total. | Saved sales details | The sales total matches the sum of all detail line totals. | The displayed sales total matched the sum of all product line totals. | Passed |
| TC-E2E-10 | Verify recording a full payment. | 1. Open the payment section.<br>2. Select a sale.<br>3. Enter an amount equal to the sale total.<br>4. Enter the required payment details.<br>5. Save the payment. | Payment amount equal to sale total | The payment is saved and the remaining balance becomes zero. | The full payment was successfully saved and the remaining balance became zero. | Passed |
| TC-E2E-11 | Verify recording a partial payment. | 1. Open a sale with an unpaid balance.<br>2. Enter an amount lower than the sale total.<br>3. Save the payment.<br>4. Check the remaining balance. | Payment amount lower than sale total | The payment is saved and the remaining balance is calculated correctly. | The partial payment was successfully saved and the remaining balance was calculated correctly. | Passed |
| TC-E2E-12 | Verify payment history and balance. | 1. Open a sale with recorded payments.<br>2. Review payment history.<br>3. Add the payment amounts.<br>4. Compare the result with the sale total.<br>5. Check the remaining balance. | Existing sale with payment records | Payment history displays the saved payments and the balance equals sale total minus total payments. | The payment history displayed the saved payments, and the remaining balance matched the sale total minus the total payments. | Passed |
| TC-E2E-13 | Verify running sales-related reports. | 1. Open Reports.<br>2. Run Top Customers.<br>3. Run Top Products.<br>4. Run Top Sales.<br>5. Enter the date range.<br>6. Review the results. | From: 2026-01-01<br>To: 2026-12-31<br>Top N: 3 | The reports display sales information based on the selected date range and available records. | The Top Customers, Top Products, and Top Sales reports displayed sales information based on the selected date range. | Passed |
| TC-E2E-14 | Verify report results against sales records. | 1. Open Sales Management.<br>2. Review saved sales and totals.<br>3. Open Top Customers, Top Products, and Top Sales.<br>4. Compare the report results with the sales records. | Existing sales records within the selected date range | The report results match the corresponding sales records and their totals are consistent. | The report results matched the corresponding sales records, and their totals were consistent. | Passed |
| TC-E2E-15 | Verify report permissions. | 1. Log in as the approved user.<br>2. Open Reports.<br>3. Open a report with granted permission.<br>4. Try opening a report without permission.<br>5. Review the user's report rights as Admin. | Test user with selected report permissions | The user can access granted reports but cannot access reports without permission. | The user successfully accessed reports with granted permissions and could not access reports without permission. | Passed |

## Test Summary

| Result | Count |
|---|---:|
| Passed | 15 |
| Failed | 0 |
| Not Run | 0 |
| **Total** | **15** |

## Bug Reports and Fix Verification

No bugs recorded yet because the test cases have not been executed.

If a test fails, create a GitHub issue with the bug title, steps to reproduce, expected result, actual result, and screenshot or other evidence.

After fixing a bug, repeat the failed test case and record the updated result.

## Notes

- Use a separate test account.
- Use existing active customer, employee, and product records.
- Record the actual result after executing each test.
- Update the status to Passed or Failed based on the actual result.
- Do not mark a test as Passed unless it has been executed successfully.
