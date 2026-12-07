# Sprint 1–2 Regression Test Cases

**Task ID:** S3-TST-05  
**Description:** Regression test of Sprints 1–2

## 1. Authentication Test Cases

| Test Case ID | Test Scenario | Test Steps | Test Data | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| REG-01 | User Login | 1. Open the login page. 2. Enter valid login details. 3. Click Login. | Valid email and password | User should successfully log in and open the dashboard. | To be recorded | Not Run |
| REG-02 | Invalid Login | 1. Open the login page. 2. Enter incorrect details. 3. Click Login. | Incorrect password | An error message should appear. | To be recorded | Not Run |
| REG-03 | User Logout | 1. Log in. 2. Click Logout. | Valid user account | User should be logged out and returned to the login page. | To be recorded | Not Run |
| REG-04 | Password Reset | 1. Open the password reset page. 2. Enter the registered email. 3. Submit the request. | Registered email | The password reset process should work correctly. | To be recorded | Not Run |

## 2. User Management Test Cases

| Test Case ID | Test Scenario | Test Steps | Test Data | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| REG-05 | View User List | 1. Log in as Admin. 2. Open User Management. | Admin account | The user list should be displayed. | To be recorded | Not Run |
| REG-06 | Add User | 1. Open User Management. 2. Click Add User. 3. Enter valid details. 4. Save. | Valid user details | A new user should be added successfully. | To be recorded | Not Run |
| REG-07 | Edit User | 1. Select an existing user. 2. Click Edit. 3. Change the details. 4. Save. | Updated user details | The changes should be saved. | To be recorded | Not Run |
| REG-08 | Delete User | 1. Select an existing user. 2. Click Delete. 3. Confirm the action. | Existing user | The user should be deleted or deactivated based on the system behavior. | To be recorded | Not Run |
| REG-09 | User Permissions | 1. Log in using different account roles. 2. Open available modules. | Superadmin, Admin, and User accounts | Each role should only access the features allowed by its permissions. | To be recorded | Not Run |

## 3. Customer Management Test Cases

| Test Case ID | Test Scenario | Test Steps | Test Data | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| REG-10 | View Customers | 1. Open the Customer module. 2. View the customer list. | Existing customer records | Customer records should be displayed correctly. | To be recorded | Not Run |
| REG-11 | Add Customer | 1. Click Add Customer. 2. Enter customer details. 3. Save. | Customer name, address, Net 30 payment terms | The customer should be added successfully. | To be recorded | Not Run |
| REG-12 | Edit Customer | 1. Select a customer. 2. Click Edit. 3. Update the details. 4. Save. | Updated customer information | The updated information should be displayed. | To be recorded | Not Run |
| REG-13 | Search Customer | 1. Open the Customer module. 2. Enter a customer name in the search field. | Existing customer name | The matching customer should appear. | To be recorded | Not Run |
| REG-14 | Customer Soft Delete and Restore | 1. Select a customer. 2. Delete the customer. 3. Check the inactive list. 4. Restore the customer. | Existing customer | The customer should become inactive and should be restorable by an authorized account. | To be recorded | Not Run |

## 4. Product and Price History Test Cases

| Test Case ID | Test Scenario | Test Steps | Test Data | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| REG-15 | View Products | 1. Open the Product module. 2. View the product list. | Existing product records | Product records should be displayed correctly. | To be recorded | Not Run |
| REG-16 | Add Product | 1. Click Add Product. 2. Enter valid product details. 3. Save. | Valid product information | The new product should be added successfully. | To be recorded | Not Run |
| REG-17 | Edit Product | 1. Select a product. 2. Click Edit. 3. Update its details. 4. Save. | Updated product information | The product details should be updated. | To be recorded | Not Run |
| REG-18 | View Price History | 1. Open a product record. 2. View its price history. | Existing product with price history | Previous price records should be displayed correctly. | To be recorded | Not Run |
| REG-19 | Update Product Price | 1. Select a product. 2. Update its price. 3. Save. 4. Check price history. | New valid product price | The new price should be saved and the price history should be updated. | To be recorded | Not Run |
| REG-20 | Product Soft Delete and Restore | 1. Select a product. 2. Delete the product. 3. Check the inactive list. 4. Restore it. | Existing product | The product should become inactive and should be restorable by an authorized account. | To be recorded | Not Run |

## 5. Test Execution Summary

| Total Test Cases | Passed | Failed | Not Run | Bugs Reported |
|---|---|---|---|---|
| 20 | 0 | 0 | 20 | 0 |

## 6. Bug Reports

Record any failed test cases below and create an issue for each confirmed bug.

| Bug ID / Issue Link | Related Test Case | Bug Description | Status |
|---|---|---|---|
| None recorded yet | N/A | No bugs recorded yet. Update after testing. | Pending Testing |

**Note:** Update the Actual Result and Status columns after executing each test case. Do not mark a test as Passed unless you have actually tested it.
