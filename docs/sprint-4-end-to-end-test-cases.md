## Objective

To test the complete system process, starting from user registration, approval, and assigning rights, up to login, sales transactions, payments, and reports.

## Test Data

| Field | Test Data |
|---|---|
| New User | Test User |
| Email | testuser@example.com |
| Password | TestPass123! |
| Account Role | User |
| User Status | Active after approval |
| Customer | Existing active customer |
| Employee | Existing active employee |
| Product | Existing active product with a current price |
| Quantity | 2 |
| Payment | Full or partial payment |
| Report Date From | 2026-01-01 |
| Report Date To | 2026-12-31 |
| Top N | 3 |

## Test Cases

### TC-E2E-01: Register a New User

**Objective:** Check if a visitor can create a new account.

**Steps:**
1. Open the system landing page.
2. Click Register.
3. Enter the required user information.
4. Submit the registration form.

**Expected Result:** The account is created successfully with the default User role and the correct initial account status.

**Actual Result:** Not yet tested.

**Status:** Not Run

---

### TC-E2E-02: Approve the Registered User

**Objective:** Check if an Admin can approve a newly registered account.

**Steps:**
1. Log in using an Admin account.
2. Open User Management.
3. Find the newly registered user.
4. Change the user's status to Active or approve the account.
5. Save the changes.

**Expected Result:** The user's status is updated successfully and the account can proceed to login.

**Actual Result:** Not yet tested.

**Status:** Not Run

---

### TC-E2E-03: Assign Rights to the User

**Objective:** Check if an Admin can assign the required permissions.

**Steps:**
1. Open User Management.
2. Find the approved user.
3. Click Rights.
4. Enable the required Sales and Reports permissions.
5. Save the rights.

**Expected Result:** The selected permissions are saved and applied to the user account.

**Actual Result:** Not yet tested.

**Status:** Not Run

---

### TC-E2E-04: Login Using the Approved Account

**Objective:** Check if the approved user can log in successfully.

**Steps:**
1. Log out from the Admin account.
2. Open the Login page.
3. Enter the registered user's email and password.
4. Click Login.

**Expected Result:** The user can log in and access the dashboard.

**Actual Result:** Not yet tested.

**Status:** Not Run

---

### TC-E2E-05: Check Assigned Permissions

**Objective:** Verify that the user can only access the modules and actions allowed by the Admin.

**Steps:**
1. Log in using the approved user account.
2. Check the dashboard and sidebar.
3. Open the Sales module.
4. Check the available actions.
5. Open the Reports section.
6. Try accessing a report that was not granted.

**Expected Result:** The user can access the assigned modules and actions. Unassigned permissions must not be available.

**Actual Result:** Not yet tested.

**Status:** Not Run

---

### TC-E2E-06: Open the Sales Module

**Objective:** Check if the approved user can access Sales Management.

**Steps:**
1. Log in using the approved user account.
2. Open Sales Management.
3. Check if the sales list is displayed.
4. Check if the Add Sale option is available.

**Expected Result:** The Sales module opens successfully and displays the available sales records and permitted actions.

**Actual Result:** Not yet tested.

**Status:** Not Run

---

### TC-E2E-07: Create a New Sales Transaction

**Objective:** Check if the user can create a sales transaction.

**Steps:**
1. Open Sales Management.
2. Click Add Sale.
3. Select an existing customer.
4. Select an existing employee.
5. Enter the required sale information.
6. Save the transaction.

**Expected Result:** The sale is created successfully with an automatically generated transaction number.

**Actual Result:** Not yet tested.

**Status:** Not Run

---

### TC-E2E-08: Add Products to the Sales Transaction

**Objective:** Check if the user can add product details to a sale.

**Steps:**
1. Open the newly created sales transaction.
2. Add an existing product.
3. Enter the quantity as 2.
4. Check the product price.
5. Save the sale details.

**Expected Result:** The product details are saved successfully. The line total is correctly calculated using quantity multiplied by unit price.

**Actual Result:** Not yet tested.

**Status:** Not Run

---

### TC-E2E-09: Verify the Sales Total

**Objective:** Check if the system calculates the total amount correctly.

**Steps:**
1. Open the saved sales transaction.
2. Review all product details.
3. Calculate the expected total using the line totals.
4. Compare the calculated amount with the displayed sales total.

**Expected Result:** The displayed sales total matches the sum of all sales detail line totals.

**Actual Result:** Not yet tested.

**Status:** Not Run

---

### TC-E2E-10: Record a Full Payment

**Objective:** Check if the user can record a full payment for a sale.

**Steps:**
1. Open the payment section.
2. Select the sales transaction.
3. Enter an amount equal to the total sale amount.
4. Enter the required payment information.
5. Save the payment.

**Expected Result:** The payment is saved successfully and the remaining balance becomes zero.

**Actual Result:** Not yet tested.

**Status:** Not Run

---

### TC-E2E-11: Record a Partial Payment

**Objective:** Check if the system can handle a payment that is lower than the total sale amount.

**Steps:**
1. Open another sales transaction with an unpaid balance.
2. Enter a payment amount lower than the total.
3. Save the payment.
4. Check the remaining balance.

**Expected Result:** The payment is recorded successfully and the remaining balance is calculated correctly.

**Actual Result:** Not yet tested.

**Status:** Not Run

---

### TC-E2E-12: Verify Payment History and Balance

**Objective:** Check if the system displays the correct payment records and balance.

**Steps:**
1. Open the sales transaction with recorded payments.
2. Review the payment history.
3. Add the recorded payments.
4. Compare the total payments with the sales total.
5. Check the displayed remaining balance.

**Expected Result:** The payment history displays the saved payments, and the balance is equal to the sales total
