# Wireframes Payment and Balance Screens
<img width="2516" height="914" alt="Wireframe Sales" src="https://github.com/user-attachments/assets/8b01dd3a-63b2-4ccc-8e04-f1609d454841" />
<img width="896" height="406" alt="Payment Details and Add Payment Dialogs" src="https://github.com/user-attachments/assets/1996afd0-9bfd-48be-89ad-41d7cf148d2f" />
 
# Description
This document outlines the wireframe design and UI structure for task **[S4-UIX-02]**. It extends the Sales Management screen of the Hope, Inc. ERP system with payment tracking and balances, including the Balance column and PAID/UNPAID badges in the sales table, the Payment row action, the Payment Details dialog, and the Add Payment dialog.
 
**File & Assets**
- **UI Blueprint & Repository:** https://www.figma.com/design/O1EsT9in4dEaMgsvskkPuj/SOFT-ENGR-GRP?node-id=0-1&t=iR3IiLJhCXCr15Ke-1
- **Main View Panels:** Header & Top Bar (profile badge), Navigation Sidebar, Sales List (with Balance and payment status), Payment Details Dialog, Add Payment Dialog.
 
**Screen Components and User Flow**
1. **Header & Navigation**
- **Header & Top Bar:** Displays system branding (Hope, Inc. ERP) with a sidebar toggle icon, current screen title (Sales Management), logged-in user profile badge (Superadmin) and a logout action icon.
- **Navigation Sidebar:** Persistent menu featuring links to Dashboard, Customers, Products, Human Resources, Sales, and Reports, plus an ADMINISTRATIONS section containing User Management. The Sales link corresponds to the active screen.
- **Sub-Header:** Title "Sales Management" and description subtext: "Transaction tracking, revenue performance, and pipeline."
 
2. **Sales List (with Balance and Payment Status)**
- **Section Title:** "Sales Management".
- **Status Filter Tabs:** Toggle between Active (6), Inactive (2), and All (8) sales, with record counts shown per tab.
- **Search Bar:** "Search sales..." input.
- **Header Action:** + New Sale button.
- **Sales Data Table:** Displays columns for TRANS NO (e.g., T0001–T0008), SALES DATE, CUSTOMER (e.g., C0082 - California Dept Tech), EMPLOYEE (e.g., E0001 - Katniss Everdeen), TOTAL, **BALANCE**, STATUS, STAMP, and row-level ACTIONS.
- **Balance Column:** Shows the amount still unpaid on the sale (e.g., ₱0.00 for T0001, ₱1,984.00 for T0002).
- **Status Column:** Active rows show the record status (Active) together with a payment badge, **PAID** (balance is ₱0.00) or **UNPAID** (e.g., T0002 and T0005). Inactive rows show only the Inactive badge.
- **Row-Level Actions:** Active rows show **Payment**, Details, Edit and Delete buttons. Inactive rows (T0006 and T0007) are highlighted and show only a Restore button.
- **Payment Button:** Opens the Payment Details dialog for that sale (see section 3).
 
3. **Payment Details Dialog**
- **Trigger:** Clicking Payment on a sale row in the Sales table.
- **Header:** Title "Payment Details" with a sub-line showing the sales date, customer code and customer name (e.g., 2026-10-01 - C0082 - California Dept Tech) and a close (X) icon.
- **Status Filter Tabs:** Active (5), Inactive (3), All (8) payments.
- **Header Action:** + Add Payment button. Opens the Add Payment dialog (see section 4).
- **Payments Table:** Columns for OR NUMBER (e.g., OR0001), PAY DATE (e.g., 2026-10-01), AMOUNT (e.g., ₱262,880.00), STATUS (Active), and STAMP (e.g., CREATED system 08/05/2026, 08:00:00 AM).
- **Total and Balance Summary:** Bottom right of the table. Shows "Total: ₱262,880.00" with a PAID badge, and a smaller "Balance: ₱0.00" line under it.
 
4. **Add Payment Dialog**
- **Trigger:** + Add Payment button in the Payment Details dialog.
- **Header:** Title "Add Payment" with subtext "To add payment, fill out the following." and a close (X) icon.
- **Fields (single column):**
  - Transaction Number: read-only, pre-filled with the sale being paid (e.g., T0001).
  - OR Number: text input for the official receipt number (e.g., OR0002).
  - Payment Date: date picker (dd/mm/yyyy).
  - Amount: number input, placeholder "Enter amount".
- **Message:** Inline notice "This sale is already fully paid." shown when the sale has no remaining balance.
- **Action:** Save Payment button.
 
**Developer Handoff Notes**
- **Flow:** Sales → list. Payment opens Payment Details for that sale. Inside Payment Details, + Add Payment opens Add Payment. Saving a payment closes the dialog, refreshes the payments table, the Total and Balance summary, and updates the BALANCE column and the PAID/UNPAID badge in the Sales list.
- **Components:** `SalesTable` (with Balance column), `PaymentStatusBadge` (PAID, UNPAID), `StatusFilterTabs`, `PaymentDetailsDialog`, `PaymentsTable`, `PaymentFormDialog`, `UserProfileBadge`, reusable table row action buttons.
- **Display Formats:** Dates in tables shown as YYYY-MM-DD. Amounts shown with the peso sign, thousands separator and two decimals (e.g., ₱262,880.00). Customer and Employee shown as `CODE - Name`. OR numbers shown as `OR0001`. Stamps shown as `CREATED|EDITED|DELETED user, date and time`.
- **Calculations:** Balance = sale Total minus the sum of the active payments. The Balance column in the Sales list and the Balance line in Payment Details use the same value.
- **Payment Status:** PAID when the Balance is ₱0.00. UNPAID when there is a remaining Balance. The badge is shown only on active sales.
- **Validation (Payment):** OR Number, Payment Date and Amount are required. Amount must be greater than 0 and should not exceed the remaining Balance.
- **Fully Paid Behavior:** When the Balance is ₱0.00, the Add Payment dialog shows "This sale is already fully paid." and a new payment cannot be saved.
- **Read-only Fields:** The Transaction Number is always read-only in the Add Payment dialog.
- **Status Behavior:** Inactive sales are highlighted and only show Restore, so they have no Payment button. Inactive payments are not counted in the Balance.
- **Profile:** The Superadmin badge shows the logged-in user's role/name; the logout icon signs the user out.