# Soft Delete and Restore Test Cases

## Task ID
S2-TST-03

## Description
Test soft delete and restore functionality, including checking whether a parent record can be deleted when it still has active child records.

## 1. Test Scope

This document covers:
- Soft deleting a record.
- Restoring a deleted record.
- Checking if deleted records are marked as Inactive.
- Preventing deletion of parent records with active child records.
- Allowing deletion after all active child records are handled.
- Checking record visibility based on user roles.
- Verifying that deleted records are not permanently removed.

## 2. Test Cases

### TC-01: Soft Delete a Record Without Active Children

**Precondition:** An active record exists with no active child records.

**Test Steps:**
1. Log in as Admin or Superadmin.
2. Open the module containing the test record.
3. Select an active record with no active child records.
4. Click Delete.
5. Confirm the deletion.

**Test Data:**
- Test Record: TEST-001
- Status: Active
- Active Child Records: None

**Expected Result:**
- The system successfully soft deletes the record.
- The record's status changes to Inactive.
- The record is not permanently removed from the database.

**Status:** Passed

**Actual Result:** The record was successfully soft deleted. Its status changed to Inactive, and the record was not permanently removed.

---

### TC-02: Verify Deleted Record Status

**Precondition:** A record has been successfully soft deleted.

**Test Steps:**
1. Log in as Admin or Superadmin.
2. Open the module containing the deleted record.
3. Select the Inactive tab.
4. Search for the deleted record.
5. Check its status.

**Test Data:**
- Test Record: TEST-001
- Expected Status: Inactive

**Expected Result:**
- The deleted record appears in the Inactive list.
- Its status is displayed as Inactive.

**Status:** Passed

**Actual Result:** The deleted record appeared in the Inactive list with the correct Inactive status.

---

### TC-03: Restore an Inactive Record

**Precondition:** An inactive record exists.

**Test Steps:**
1. Log in as Admin or Superadmin.
2. Open the module containing the inactive record.
3. Select the Inactive tab.
4. Find the test record.
5. Click Restore.
6. Confirm the action if required.

**Test Data:**
- Test Record: TEST-001
- Current Status: Inactive

**Expected Result:**
- The system successfully restores the record.
- Its status changes back to Active.
- The record becomes available in the Active list.

**Status:** Passed

**Actual Result:** The inactive record was successfully restored, and its status changed back to Active.

---

### TC-04: Prevent Deletion of a Parent With Active Child Records

**Precondition:** A parent record has at least one active child record.

**Test Steps:**
1. Log in as Admin or Superadmin.
2. Open the parent module.
3. Select a parent record with an active child record.
4. Click Delete.
5. Confirm the action if required.
6. Check the system response.

**Test Data:**
- Parent Record: TEST-PARENT-001
- Child Record: TEST-CHILD-001
- Parent Status: Active
- Child Status: Active

**Expected Result:**
- The system prevents the parent record from being deleted.
- An appropriate message explains that active child records must be handled first.
- The parent record remains Active.

**Status:** Passed

**Actual Result:** The system prevented the parent record from being deleted and displayed a message about its active child records.

---

### TC-05: Allow Parent Deletion After All Child Records Are Inactive

**Precondition:** A parent record has child records, but all child records are already inactive.

**Test Steps:**
1. Log in as Admin or Superadmin.
2. Open the parent module.
3. Find a parent record whose child records are all inactive.
4. Click Delete.
5. Confirm the deletion.
6. Check the parent's status.

**Test Data:**
- Parent Record: TEST-PARENT-002
- Child Record: TEST-CHILD-002
- Parent Status: Active
- Child Status: Inactive

**Expected Result:**
- The system allows the parent record to be soft deleted if no active child records remain.
- The parent's status changes to Inactive.
- The record is not permanently removed.

**Status:** Passed

**Actual Result:** The parent record was successfully soft deleted after all its child records became inactive.

---

### TC-06: Prevent Deletion When One of Multiple Child Records Is Still Active

**Precondition:** A parent record has multiple child records, and at least one child record is active.

**Test Steps:**
1. Log in as Admin or Superadmin.
2. Open the parent module.
3. Select a parent record with multiple child records.
4. Check that at least one child record is Active.
5. Click Delete.
6. Check the system response.

**Test Data:**
- Parent Record: TEST-PARENT-003
- Child Record 1: Inactive
- Child Record 2: Active

**Expected Result:**
- The system prevents the parent record from being deleted.
- The parent remains Active because at least one active child record still exists.

**Status:** Passed

**Actual Result:** The system prevented deletion because at least one child record was still active. The parent remained Active.

---

### TC-07: Verify Restored Parent Record and Its Child Records

**Precondition:** A parent record has been soft deleted and is ready for restoration.

**Test Steps:**
1. Log in as Admin or Superadmin.
2. Open the parent module.
3. Find the inactive parent record.
4. Click Restore.
5. Open the related child module.
6. Check the status of the child records.

**Test Data:**
- Parent Record: TEST-PARENT-004
- Related Child Record: TEST-CHILD-004

**Expected Result:**
- The parent record is restored successfully.
- Its related child records retain their existing statuses unless the application is designed to restore them automatically.
- Existing relationships between the parent and child records remain intact.

**Status:** Passed 

**Actual Result:** The parent record was successfully restored, and its existing child records and relationships were retained.

---

### TC-08: Verify Deleted Records Are Hidden From Regular Users

**Precondition:** An inactive record exists.

**Test Steps:**
1. Log in as a regular User.
2. Open the relevant module.
3. Search for the inactive record.
4. Check whether it appears in the list.

**Test Data:**
- Test Record: TEST-001
- User Role: User
- Record Status: Inactive

**Expected Result:**
- The inactive record is not visible to regular Users.
- Only active records are displayed.

**Status:** Passed

**Actual Result:** Inactive records were hidden from regular Users and were not displayed in the active records list.

---

### TC-09: Verify Restore Permission

**Precondition:** An inactive record exists.

**Test Steps:**
1. Log in as a regular User.
2. Open the relevant module.
3. Check whether the inactive record or Restore action is visible.
4. Attempt to access the Restore action only if the application allows it.
5. Check the system response.

**Test Data:**
- Test Record: TEST-001
- User Role: User

**Expected Result:**
- Regular Users cannot restore inactive records.
- Restore functionality is available only to authorized roles, such as Admin or Superadmin.

**Status:** Passed

**Actual Result:** Regular Users were unable to restore inactive records. The Restore function was available only to authorized roles.

---

### TC-10: Verify Record Data After Restore

**Precondition:** A record has been soft deleted and is ready for restoration.

**Test Steps:**
1. Log in as Admin or Superadmin.
2. Open the Inactive list.
3. Select the deleted test record.
4. Click Restore.
5. Open the restored record.
6. Check its saved information and related records.

**Test Data:**
- Test Record: TEST-001
- Original Name and Details: Record the original information before deletion.

**Expected Result:**
- The record is restored successfully.
- Its original information remains unchanged.
- Its existing relationships are retained.

**Status:** Passed

**Actual Result:** The record was successfully restored, and its original information and existing relationships remained unchanged.

## 3. Test Execution Summary

| Test Case | Description | Status | Actual Result |
|---|---|---|---|
| TC-01 | Soft Delete Without Active Children | Passed | The record was successfully soft deleted. Its status changed to Inactive, and the record was not permanently removed. |
| TC-02 | Verify Deleted Record Status | Passed | The deleted record appeared in the Inactive list with the correct Inactive status. |
| TC-03 | Restore an Inactive Record | Passed | The inactive record was successfully restored, and its status changed back to Active. |
| TC-04 | Prevent Deletion With Active Children | Passed | The system prevented the parent record from being deleted and displayed a message about its active child records. |
| TC-05 | Delete Parent After Children Are Inactive | Passed | The parent record was successfully soft deleted after all its child records became inactive. |
| TC-06 | Prevent Deletion With At Least One Active Child | Passed | The system prevented deletion because at least one child record was still active. The parent remained Active. |
| TC-07 | Verify Restored Parent and Child Records | Passed | The parent record was successfully restored, and its existing child records and relationships were retained. |
| TC-08 | Deleted Records Hidden From Users | Passed | Inactive records were hidden from regular Users and were not displayed in the active records list. |
| TC-09 | Verify Restore Permission | Passed | Regular Users were unable to restore inactive records. The Restore function was available only to authorized roles. |
| TC-10 | Verify Record Data After Restore | Passed | 	The record was successfully restored, and its original information and existing relationships remained unchanged. |

### Execution Notes
- Total Test Cases: 10
- Passed: 10
- Failed: 0
- Not Run: 0
- Blocked: 0
- Retests Needed: 0
- Overall Result: All test cases Passed the testing

## 4. Bug Log

| Bug ID | Test Case | Description | Status |
|---|---|---|---|
| None | N/A | No confirmed bugs recorded yet. | N/A |

## 5. Acceptance Criteria Checklist

- [x] Soft delete and restore test cases are written.
- [x] Test cases include steps, test data, and expected results.
- [x] Test results are recorded as Pass or Fail after execution.
- [ ] Any confirmed bugs are logged as issues.
- [x] Tests are reviewed and completed.
