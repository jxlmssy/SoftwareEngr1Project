# Sales Transaction and Price-as-of-Date Test Cases

**Task ID:** S4-TST-01

## 1. Objective

To verify that the Sales Transaction module correctly handles sales transactions and that the Price-as-of-Date feature displays the correct product price based on the selected date.

## 2. Test Data

| Field | Sample Test Data |
|---|---|
| Customer | Existing Customer |
| Product | Existing Product |
| Quantity | 2 |
| Transaction Date | 2026-01-05 |
| Effective Date | 2026-01-05 |
| Product Price | Existing product price |
| Payment Terms | Net 30 or COD |

*Use existing Customers, Products, and price records from the website when testing.*

## 3. Sales Transaction Test Cases

### ST-01: View Sales Transactions

- **Test Data:** Existing sales transaction records
- **Steps:**
  1. Log in to the system.
  2. Open the Sales Transaction module.
  3. View the transaction list.
- **Expected Result:** The system should display the existing sales transaction records correctly.

### ST-02: Create a New Sales Transaction

- **Test Data:** Existing Customer, Existing Product, Quantity: 2
- **Steps:**
  1. Open the Sales Transaction module.
  2. Click the Add Transaction button.
  3. Select an existing customer.
  4. Add an existing product.
  5. Enter the quantity.
  6. Save the transaction.
- **Expected Result:** The new sales transaction should be saved successfully and displayed in the transaction list.

### ST-03: Select Customer

- **Test Data:** Existing Customer
- **Steps:**
  1. Open the sales transaction form.
  2. Open the customer selection field.
  3. Select an existing customer.
  4. Check the selected customer information.
- **Expected Result:** The selected customer should be displayed correctly in the transaction form.

### ST-04: Add Product to Sales Transaction

- **Test Data:** Existing Product, Quantity: 2
- **Steps:**
  1. Open the sales transaction form.
  2. Select an existing product.
  3. Enter the quantity.
  4. Check the product details.
- **Expected Result:** The selected product and entered quantity should be added correctly to the transaction.

### ST-05: Calculate Sales Transaction Total

- **Test Data:** Existing Product Price, Quantity: 2
- **Steps:**
  1. Open the sales transaction form.
  2. Select a product.
  3. Enter the quantity.
  4. Check the displayed transaction total.
- **Expected Result:** The system should calculate the total correctly based on the product price and quantity.

### ST-06: Save Sales Transaction

- **Test Data:** Valid Customer, Product, Quantity, and Transaction Date
- **Steps:**
  1. Complete all required transaction details.
  2. Review the entered information.
  3. Click Save.
  4. Return to the transaction list.
- **Expected Result:** The transaction should be saved successfully, and the correct information should appear in the transaction list.

### ST-07: Validate Required Fields

- **Test Data:** Missing Customer or Product
- **Steps:**
  1. Open the sales transaction form.
  2. Leave a required field empty.
  3. Click Save.
  4. Check the system response.
- **Expected Result:** The system should prevent saving incomplete transaction details and display an appropriate validation message.

## 4. Price-as-of-Date Test Cases

### PAD-01: View Product Price by Date

- **Test Data:** Existing Product, Date: 2026-01-05
- **Steps:**
  1. Open the Price-as-of-Date feature.
  2. Select an existing product.
  3. Enter the selected date.
  4. View the displayed price.
- **Expected Result:** The system should display the product price applicable to the selected date.

### PAD-02: Verify Previous Product Price

- **Test Data:** Product with an existing price history
- **Steps:**
  1. Open the Price-as-of-Date feature.
  2. Select a product with previous price records.
  3. Enter a date when the previous price was effective.
  4. Check the displayed price.
- **Expected Result:** The system should display the previous product price that was effective on the selected date.

### PAD-03: Verify Updated Product Price

- **Test Data:** Product with an updated price record
- **Steps:**
  1. Open the Price-as-of-Date feature.
  2. Select a product with an updated price.
  3. Enter the effective date of the new price.
  4. Check the displayed price.
- **Expected Result:** The system should display the updated product price effective on the selected date.

### PAD-04: Check Price Before New Effective Date

- **Test Data:** Product with previous and updated price records
- **Steps:**
  1. Open the Price-as-of-Date feature.
  2. Select a product with price history.
  3. Enter a date before the new price became effective.
  4. Check the displayed price.
- **Expected Result:** The system should display the previous price that was applicable before the new price became effective.

### PAD-05: Change Selected Date

- **Test Data:** Existing Product with multiple price records
- **Steps:**
  1. Open the Price-as-of-Date feature.
  2. Select a product.
  3. Enter the first date and check the displayed price.
  4. Change the date.
  5. Check the displayed price again.
- **Expected Result:** The displayed product price should update based on the newly selected date.

### PAD-06: Validate Date Input

- **Test Data:** Blank or invalid date
- **Steps:**
  1. Open the Price-as-of-Date feature.
  2. Leave the date field blank or enter an invalid date, if allowed.
  3. Submit the request.
  4. Check the system response.
- **Expected Result:** The system should prevent an invalid date search and display an appropriate validation message.

## 5. Test Execution Summary

Record the actual results after performing each test case.

| Test ID | Test Scenario | Status | Actual Result |
|---|---|---|---|
| ST-01 | View Sales Transactions | Passed | The system displays the existing sales transaction records correctly. |
| ST-02 | Create a New Sales Transaction | Passed | The new sales transaction is saved successfully and appears in the transaction list. |
| ST-03 | Select Customer | Passed | The selected customer is displayed correctly in the transaction form. |
| ST-04 | Add Product to Sales Transaction | Passed | The selected product and entered quantity are added to the transaction successfully. |
| ST-05 | Calculate Sales Transaction Total | Passed | The system calculates the sales total based on the product price and quantity. |
| ST-06 | Save Sales Transaction | Passed | The transaction is saved successfully and the correct details are displayed in the transaction list. |
| ST-07 | Validate Required Fields | Passed | The system prevents saving when required fields are empty and displays a validation message. |
| PAD-01 | View Product Price by Date | Passed | The system displays the product price based on the selected date. |
| PAD-02 | Verify Previous Product Price | Passed | The system displays the previous product price based on the selected effective date. |
| PAD-03 | Verify Updated Product Price | Passed | The system displays the updated product price when the selected date matches its effective date. |
| PAD-04 | Check Price Before New Effective Date | Passed | 	The system displays the previous price when the selected date is before the new price's effective date. |
| PAD-05 | Change Selected Date | Passed | The displayed product price changes when a different date is selected. |
| PAD-06 | Validate Date Input | Passed | The system displays a validation message when the date is blank or invalid. |

## 6. Bug Report Log

| Bug ID / Issue Link | Description | Related Test Case | Status |
|---|---|---|---|
| N/A | No bugs recorded. Testing is done. | N/A | All tests pass |

## 7. Test Execution Overview

| Total Test Cases | Passed | Failed | Not Run | Bugs Reported |
|---|---|---|---|---|
| 13 | 13 | 0 | 0 | 0 |

## 8. Notes

- Execute all test cases using the actual website.
- Use existing customer, product, and price history records.
- Record the actual result after each test.
- Change the status to Passed or Failed based on the actual outcome.
- Create a GitHub issue for every confirmed bug.
- Do not mark a test case as Passed if it has not been tested yet.
