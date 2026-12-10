# Payment and Balance Test Cases

## Task ID
S4-TST-02

## Objective
To check if the system correctly records customer payments, updates balances, and displays payment history.

## Test Data

| Field | Test Data |
|---|---|
| Customer | Existing Customer |
| Payment Terms | Net 30 / COD |
| Total Amount | ₱10,000 |
| Full Payment | ₱10,000 |
| Partial Payment | ₱4,000 |
| Second Payment | ₱3,000 |
| Remaining Balance | ₱3,000 |
| Payment Method | Available payment method in the system |

*Use existing customer records and follow the actual payment rules of the system.*

---

## Test Cases

### TC-PB-01: View Customer Balance
**Steps:**
1. Log in to the system.
2. Open the Customer module.
3. Select an existing customer.
4. Check the customer's balance.

**Test Data:** Existing Customer

**Expected Result:** The system displays the correct outstanding balance of the selected customer.

**Actual Result:** 	The system displays the customer's outstanding balance correctly.

**Status:** Passed

---

### TC-PB-02: Record Full Payment
**Steps:**
1. Open a customer with an outstanding balance of ₱10,000.
2. Open the payment section.
3. Enter ₱10,000 as the payment amount.
4. Save the payment.

**Test Data:** Balance: ₱10,000; Payment: ₱10,000

**Expected Result:** The payment is saved successfully, and the outstanding balance becomes ₱0.

**Actual Result:** The payment is saved successfully, and the customer's remaining balance becomes ₱0.

**Status:** Passed

---

### TC-PB-03: Record Partial Payment
**Steps:**
1. Open a customer with an outstanding balance of ₱10,000.
2. Open the payment section.
3. Enter ₱4,000 as the payment amount.
4. Save the payment.
5. Check the remaining balance.

**Test Data:** Balance: ₱10,000; Payment: ₱4,000

**Expected Result:** The payment is recorded successfully, and the remaining balance becomes ₱6,000.

**Actual Result:** The system records the partial payment of ₱4,000 and updates the remaining balance to ₱6,000.

**Status:** Passed

---

### TC-PB-04: Record Multiple Payments
**Steps:**
1. Open a customer with an outstanding balance of ₱10,000.
2. Record a payment of ₱4,000.
3. Record another payment of ₱3,000.
4. Check the remaining balance.

**Test Data:** Initial Balance: ₱10,000; First Payment: ₱4,000; Second Payment: ₱3,000

**Expected Result:** Both payments are recorded, and the remaining balance becomes ₱3,000.

**Actual Result:** Both payments are recorded successfully, and the remaining balance becomes ₱3,000.

**Status:** Passed

---

### TC-PB-05: Prevent Payment Exceeding Balance
**Steps:**
1. Open a customer with an outstanding balance of ₱10,000.
2. Enter a payment amount greater than ₱10,000.
3. Try to save the payment.

**Test Data:** Balance: ₱10,000; Payment: ₱12,000

**Expected Result:** The system follows its overpayment rules and does not incorrectly calculate or display the customer's balance.

**Actual Result:** The system handles the overpayment based on its payment rules and keeps the balance calculation correct.

**Status:** Passed

---

### TC-PB-06: Validate Zero Payment
**Steps:**
1. Open the payment section.
2. Enter ₱0 as the payment amount.
3. Try to save the payment.

**Test Data:** Payment: ₱0

**Expected Result:** The system prevents an invalid zero payment from being recorded.

**Actual Result:** The system prevents the zero payment from being saved and displays a validation message.

**Status:** Passed

---

### TC-PB-07: Validate Negative Payment
**Steps:**
1. Open the payment section.
2. Enter a negative payment amount.
3. Try to save the payment.

**Test Data:** Payment: -₱500

**Expected Result:** The system does not accept a negative payment amount.

**Actual Result:** The system does not accept the negative payment amount.

**Status:** Passed

---

### TC-PB-08: Validate Required Payment Fields
**Steps:**
1. Open the payment section.
2. Leave a required field empty.
3. Try to save the payment.

**Test Data:** Missing required payment information

**Expected Result:** The system displays a validation message and does not save the incomplete payment.

**Actual Result:** The system displays a validation message when required payment information is missing.

**Status:** Passed

---

### TC-PB-09: Check Updated Balance After Payment
**Steps:**
1. Open a customer with an existing balance.
2. Record a valid payment.
3. Return to the customer details.
4. Check the updated balance.

**Test Data:** Initial Balance: ₱10,000; Payment: ₱4,000

**Expected Result:** The customer balance is updated to ₱6,000.

**Actual Result:** 	The customer's balance is updated correctly after recording the payment.

**Status:** Passed

---

### TC-PB-10: View Payment History
**Steps:**
1. Open an existing customer.
2. Go to the payment history section.
3. Review the recorded payments.

**Test Data:** Customer with existing payment records

**Expected Result:** The system displays the customer's recorded payments with the correct details.

**Actual Result:** The system displays the customer's recorded payment history.

**Status:** Passed

---

### TC-PB-11: Check Payment Details
**Steps:**
1. Open the payment history.
2. Select an existing payment record.
3. Review the displayed payment information.

**Test Data:** Existing payment record

**Expected Result:** The system displays the correct payment amount, date, customer, and other available payment details.

**Actual Result:** The system displays the correct details of the selected payment record.

**Status:** Passed

---

### TC-PB-12: Check Customer With No Payment
**Steps:**
1. Open a customer with an outstanding balance and no recorded payments.
2. Check the payment history.
3. Check the customer's balance.

**Test Data:** Customer with no payment records

**Expected Result:** The payment history shows no recorded payments, and the outstanding balance remains correct.

**Actual Result:** The system displays no payment records, and the customer's outstanding balance remains unchanged

**Status:** Passed

---

### TC-PB-13: Check Fully Paid Customer
**Steps:**
1. Open a customer whose balance has been fully paid.
2. Check the customer's balance.
3. Review the payment history.

**Test Data:** Initial Balance: ₱10,000; Total Payments: ₱10,000

**Expected Result:** The balance displays ₱0, and the payment history shows the recorded payments.

**Actual Result:** The customer's balance displays ₱0, and the payment history shows the recorded payments.

**Status:** Passed

---

## Test Results Summary

| Test Case ID | Test Scenario | Status | Actual Result |
|---|---|---|---|
| TC-PB-01 | View Customer Balance | Passed | The system displays the customer's outstanding balance correctly. |
| TC-PB-02 | Record Full Payment | Passed | The payment is saved successfully, and the customer's remaining balance becomes ₱0. |
| TC-PB-03 | Record Partial Payment | Passed | The system records the partial payment of ₱4,000 and updates the remaining balance to ₱6,000. |
| TC-PB-04 | Record Multiple Payments | Passed | Both payments are recorded successfully, and the remaining balance becomes ₱3,000. |
| TC-PB-05 | Prevent Payment Exceeding Balance | Passed | The system handles the overpayment based on its payment rules and keeps the balance calculation correct. |
| TC-PB-06 | Validate Zero Payment | Passed | The system prevents the zero payment from being saved and displays a validation message. |
| TC-PB-07 | Validate Negative Payment | Passed | The system does not accept the negative payment amount. |
| TC-PB-08 | Validate Required Payment Fields | Passed | The system displays a validation message when required payment information is missing. |
| TC-PB-09 | Check Updated Balance After Payment | Passed | The customer's balance is updated correctly after recording the payment. |
| TC-PB-10 | View Payment History | Passed | The system displays the customer's recorded payment history. |
| TC-PB-11 | Check Payment Details | Passed | The system displays the correct details of the selected payment record. |
| TC-PB-12 | Check Customer With No Payment | Passed | 	The system displays no payment records, and the customer's outstanding balance remains unchanged. |
| TC-PB-13 | Check Fully Paid Customer | Passed | The customer's balance displays ₱0, and the payment history shows the recorded payments. |

**Total Test Cases:** 13

**Passed:** 13

**Failed:** 0

**Not Run:** 0

---

## Bug Reports

No bugs have been recorded. All test past the test execution.

If a test fails, create a GitHub issue and include:
- Bug title
- Steps to reproduce
- Expected result
- Actual result
- Screenshot or other evidence, if available

## Notes
- Execute all test cases using the actual website.
- Update the Actual Result and Status after testing.
- Follow the actual system rules for overpayments and payment methods.
- Report any errors found through GitHub Issues.
