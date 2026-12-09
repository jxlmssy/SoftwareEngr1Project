# Wireframes Sales Entry and Line Items Screens
<img width="2123" height="914" alt="Wireframe Sales" src="https://github.com/user-attachments/assets/bc6a6503-4823-403b-b201-f7a5e19599bc" />
<img width="857" height="587" alt="Screenshot 2026-12-09 151422" src="https://github.com/user-attachments/assets/dc71245c-129d-4f92-a5c0-0a3368415c15" />
 
# Description
This document outlines the wireframe design and UI structure for task **[S4-UIX-01]**. It establishes the Sales Management screen of the Hope, Inc. ERP system, including the sales data table, status filters, search, row-level actions, the New Sale and Edit Sale dialogs, the delete and restore confirmations, and the Sale Details dialog with its line items.
 
**File & Assets**
- **UI Blueprint & Repository:** https://www.figma.com/design/O1EsT9in4dEaMgsvskkPuj/SOFT-ENGR-GRP?node-id=0-1&t=iR3IiLJhCXCr15Ke-1
- **Main View Panels:** Header & Top Bar (profile badge), Navigation Sidebar, Sales List, New Sale Dialog, Edit Sale Dialog, Delete and Restore Confirmations, Sale Details Dialog (line items).
 
**Screen Components and User Flow**
1. **Header & Navigation**
- **Header & Top Bar:** Displays system branding (Hope, Inc. ERP) with a sidebar toggle icon, current screen title (Sales Management), logged-in user profile badge (Superadmin) and a logout action icon.
- **Navigation Sidebar:** Persistent menu featuring links to Dashboard, Customers, Products, Human Resources, Sales, and Reports, plus an ADMINISTRATIONS section containing User Management. The Sales link corresponds to the active screen.
- **Sub-Header:** Title "Sales Management" and description subtext: "Transaction tracking, revenue performance, and pipeline."
 
2. **Sales List**
- **Section Title:** "Sales Management".
- **Status Filter Tabs:** Toggle between Active (6), Inactive (2), and All (8) sales, with record counts shown per tab.
- **Search Bar:** "Search sales..." input.
- **Header Action:** + New Sale button.
- **Sales Data Table:** Displays columns for TRANS NO (e.g., T0001–T0008), SALES DATE, CUSTOMER (e.g., C0082 - California Dept Tech), EMPLOYEE (e.g., E0001 - Katniss Everdeen), TOTAL, STATUS (Active, Inactive), STAMP, and row-level ACTIONS.
- **Row-Level Actions:** Active rows show Details, Edit and Delete buttons. Inactive rows (T0006 and T0007) are highlighted and show only a Restore button.
- **Details Button:** Opens the Sale Details dialog with the sale's line items (see section 6).
 
3. **New Sale Dialog**
- **Header:** Title "New Sale" with subtext "Transaction header." and a close (X) icon.
- **Fields (single column):** Transaction Number (placeholder "e.g. T0001"), Sales Date (date picker, dd/mm/yyyy), Customer (dropdown, e.g. C0082 - California Dept Tech), Employee (Salesperson) (dropdown, e.g. E0001 - Katniss Everdeen).
- **Action:** Save Sale button.
 
4. **Edit Sale Dialog**
- **Header:** Title "Edit Sale" with subtext "Transaction header." and a close (X) icon.
- **Fields:** Same as New Sale, pre-filled with the selected record (e.g., Sales Date 01/10/2026).
- **Action:** Save Sale button.
 
5. **Delete and Restore Confirmations**
- **Delete sale?:** "T0001 - California Dept Tech will be marked Inactive. You can restore it later." with Cancel and Delete (red) buttons.
- **Restore sale?:** "T0006 - Office NY Tech Serv will become Active again." with Cancel and Restore buttons.
 
6. **Sale Details Dialog (Line Items)**
- **Trigger:** Clicking Details on a sale row in the Sales table.
- **Header:** Title "Sale Details" with a sub-line showing the sales date, customer and customer name (e.g., 2026-10-01 - C0082 - California Dept Tech) and a close (X) icon.
- **Status Filter Tabs:** Active (5), Inactive (3), All (8) line items.
- **Header Action:** + Add Line button.
- **Line Items Table:** Columns for PRODUCT (e.g., P0001 - Laptop Computer 14in), QTY, UNIT PRICE, LINE TOTAL, STATUS, STAMP, and ACTION.
  - Example rows: P0001 - Laptop Computer 14in, Qty 3, ₱71,300.00 unit price, ₱213,900.00 line total, Active, EDITED system 08/05/2026, 08:00:00 AM. P0003 - Document Scanner, Qty 2, ₱24,490.00 unit price, ₱48,980.00 line total, Active, CREATED system 03/01/2026, 04:30:00 AM.
- **Row-Level Actions:** Edit (with pencil icon) and Delete buttons on each line item.
- **Total:** Sale total shown at the bottom right of the table (e.g., Total: ₱262,880.00).
 
**Developer Handoff Notes**
- **Flow:** Sales → list. + New Sale opens New Sale; Edit opens Edit Sale pre-filled; Details opens Sale Details with line items; Delete and Restore open their confirmation dialogs. Inside Sale Details, + Add Line adds a line item, and each line has Edit and Delete actions.
- **Components:** `SalesTable`, `StatusFilterTabs`, `SearchInput`, `SaleFormDialog` (new and edit), `ConfirmDialog`, `SaleDetailsDialog`, `LineItemsTable`, `UserProfileBadge`, reusable table row action buttons.
- **Display Formats:** Dates in the table shown as YYYY-MM-DD. Amounts shown with the peso sign, thousands separator and two decimals (e.g., ₱71,300.00). Customer and Employee shown as `CODE - Name`. Stamps shown as `CREATED|EDITED|DELETED user, date and time`.
- **Calculations:** Line Total = Qty x Unit Price. The sale Total is the sum of the line totals and feeds the TOTAL column in the Sales list.
- **Validation:** Transaction Number, Sales Date, Customer and Employee (Salesperson) are required.
- **Status Behavior:** Delete is a soft delete (record becomes Inactive, stamp becomes DELETED). Restore sets it back to Active. Inactive rows are highlighted and only show Restore.
- **Profile:** The Superadmin badge shows the logged-in user's role/name; the logout icon signs the user out.