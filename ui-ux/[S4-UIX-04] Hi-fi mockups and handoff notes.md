# Hi-Fi Mockups and Handoff Notes
<img width="2516" height="914" alt="Sales" src="https://github.com/user-attachments/assets/c3537138-c2aa-4d89-a595-d2e5b6e72c10" />
<img width="1511" height="342" alt="Sales Dialogs and Payment" src="https://github.com/user-attachments/assets/fc250c5b-b1ba-4a18-aa7e-548a413b3eb0" />
<img width="1086" height="288" alt="Sale Details and Line Item Dialogs" src="https://github.com/user-attachments/assets/62b53da3-026c-48f1-aed6-954dcb523b5e" />
<img width="1726" height="914" alt="Reports Top Customers" src="https://github.com/user-attachments/assets/b1f6f8fb-e3f1-47ff-9cf0-a27f1e9aed4d" />
<img width="1726" height="914" alt="Reports - Product Master List" src="https://github.com/user-attachments/assets/9e25ba6a-2f50-4680-9dae-2815256ffc4b" />
<img width="1726" height="914" alt="Reports - Top Products" src="https://github.com/user-attachments/assets/40bb19bf-e567-43b3-9fab-1b8ac5cc133c" />
<img width="1726" height="914" alt="Reports - Active Employees" src="https://github.com/user-attachments/assets/b05b6f7a-73bb-4dee-b89c-faea939221c6" />
<img width="1726" height="914" alt="Reports - All Employees" src="https://github.com/user-attachments/assets/79eae25e-f93b-45a3-9035-17756bf49b4e" />
<img width="1726" height="914" alt="Reports - Employee Job History" src="https://github.com/user-attachments/assets/2d484fd7-167b-429b-ab2b-1b6dea98a767" />
<img width="1726" height="914" alt="Reports - Top Sales" src="https://github.com/user-attachments/assets/65a84ca4-22e1-41a7-8a56-3cb216f87380" />
 
# Description
This document presents the hi-fi mockups and developer handoff notes for task **[S4-UIX-04]**. It covers the final visual design of the Sales module (Sales Management list, New Sale and Edit Sale, delete and restore confirmations, Sale Details, Add/Edit Line Item, Payment Details and Add Payment) and the seven Reports screens of the Hope, Inc. ERP system.
 
Field-level details for each screen are in the wireframe docs: S4-UIX-01 (sales entry and line items), S4-UIX-02 (payment and balance screens) and S4-UIX-03 (report screens). This document adds the visual style and the combined handoff notes.
 
**File & Assets**
- **UI Blueprint & Repository:** https://www.figma.com/design/O1EsT9in4dEaMgsvskkPuj/SOFT-ENGR-GRP?node-id=0-1&t=iR3IiLJhCXCr15Ke-1
- **Main View Panels:** Sales Management, New Sale, Edit Sale, Delete and Restore Confirmations, Payment Details, Add Payment, Sale Details, Add Line Item, Edit Line Item, and the seven Reports screens.
 
**Mockups Included**
1. **Sales Management:** the sales list with Balance, PAID/UNPAID badges and row actions.
2. **Sales Dialogs:** New Sale, Edit Sale, Delete sale?, Restore sale?, Payment Details and Add Payment.
3. **Line Items:** Sale Details, Add Line Item and Edit Line Item.
4. **Reports (in tab order):** Top Customers, Product Master List, Top Products, Active Employees, All Employees, Employee Job History and Top Sales.
 
**Visual Style (as shown in the mockups)**
- **App Shell:** Dark navy background. The top bar has a circular H logo mark, "Hope, Inc. ERP", a sidebar toggle icon, the page title, a Superadmin pill with a user icon, and a logout icon. The sidebar is a stack of outlined buttons with chevrons, and the current module is highlighted.
- **Typography:** One sans-serif family. Bold page and section titles, with uppercase labels for table columns.
- **Primary Buttons:** Solid blue (+ New Sale, Save as PDF, + Add Line, + Add Payment and the full-width Save buttons in dialogs).
- **Secondary Buttons:** Outlined (Details, Edit with a pencil icon, Delete, Restore, and Print with a printer icon). The Payment button has a green outline. The confirmation Delete button is dark red.
- **Status Badges:** Active has a green outline. PAID is solid green. UNPAID is solid red. Inactive is solid red.
- **Tables:** Pill-shaped column labels, no heavy borders, and inactive rows tinted dark red.
- **Inputs:** Date, Top N and employee filters are light fields with calendar icons or a dropdown arrow. Dialog inputs are light grey fields with rounded corners.
- **Dialogs:** White cards with a title, small subtext, a close (X) icon, single-column fields and a full-width primary button at the bottom.
- **Exact Values:** Exact colors, font sizes and spacing are defined in the Figma styles.
 
**Screen Notes**
1. **Sales Management**
- Columns: TRANS NO, SALES DATE, CUSTOMER, EMPLOYEE, TOTAL, BALANCE, STATUS, STAMP and ACTIONS.
- Status Filter Tabs: Active (6), Inactive (2), All (8). Search: "Search sales...". Primary action: + New Sale.
- Active rows show the Active badge with a PAID or UNPAID badge, and the actions Payment, Details, Edit and Delete. Inactive rows (T0006, T0007) are tinted and show only the Inactive badge and Restore.
 
2. **Sales Dialogs**
- New Sale and Edit Sale: Transaction Number, Sales Date (dd/mm/yyyy), Customer, Employee (Salesperson) and a Save Sale button.
- Delete sale? and Restore sale?: confirmation with Cancel and Delete or Restore.
- Payment Details: filter tabs, + Add Payment, a table of OR NUMBER, PAY DATE, AMOUNT, STATUS and STAMP, and a Total with PAID badge and Balance line.
- Add Payment: Transaction Number, OR Number, Payment Date, Amount, the message "This sale is already fully paid." and a Save Payment button.
 
3. **Line Items**
- Sale Details: filter tabs, + Add Line, a table of PRODUCT, QTY, UNIT PRICE, LINE TOTAL, STATUS, STAMP and ACTION (Edit, Delete), and the sale Total.
- Add Line Item and Edit Line Item: Transaction Number, Product, Quantity, a price hint ("Current unit price as of sale date: ₱71,300.00 x 1 = ₱71,300.00") and a Save Line button.
 
4. **Reports**
- Tab bar with seven tabs, with Print and Save as PDF on every report.
- Top Customers, Top Products and Top Sales have FROM, TO and TOP N filters. Employee Job History has an EMPLOYEE dropdown. The other reports have no filters.
 
**Developer Handoff Notes**
- **Flow:** Sales list → Payment opens Payment Details → + Add Payment opens Add Payment. Sales list → Details opens Sale Details → + Add Line opens Add Line Item, and Edit on a line opens Edit Line Item. + New Sale opens New Sale, Edit opens Edit Sale, and Delete and Restore open their confirmations. Reports → report tabs → filters → Print / Save as PDF.
- **Components:** `AppShell`, `TopBar`, `SidebarNav`, `UserProfileBadge`, `StatusFilterTabs`, `SearchInput`, `SalesTable`, `PaymentStatusBadge`, `StatusBadge`, `SaleFormDialog` (new and edit), `ConfirmDialog`, `SaleDetailsDialog`, `LineItemsTable`, `LineItemFormDialog` (add and edit), `PaymentDetailsDialog`, `PaymentsTable`, `PaymentFormDialog`, `ReportTabs`, `ReportDateFilters`, `EmployeeSelect`, `ReportTable`, `PrintButton`, `SavePdfButton`, reusable table row action buttons.
- **States Shown:** Active and Inactive rows, PAID and UNPAID badges, selected filter tab, selected report tab, add and edit modes of the dialogs, and the "already fully paid" message.
- **Display Formats:** Dates in tables shown as YYYY-MM-DD. Date inputs use dd/mm/yyyy. Amounts shown with the peso sign, thousands separator and two decimals (e.g., ₱71,300.00). Customer and Employee shown as `CODE - Name`. Product, Job and Department shown as `CODE - Description`. OR numbers shown as `OR0001`. Gender shown as F or M. Empty values shown as a dash/line. Stamps shown as `CREATED|EDITED|DELETED user, date and time`.
- **Calculations:** Line Total = Qty x Unit Price. The Unit Price is the product's latest price on or before the sales date. Sale Total = sum of the active line totals. Balance = sale Total minus the sum of the active payments. PAID when the Balance is ₱0.00, otherwise UNPAID.
- **Validation:** Sale: Transaction Number, Sales Date, Customer and Employee are required. Line Item: Product and Quantity are required, Quantity is a whole number of at least 1, and a product can appear only once per sale. Payment: OR Number, Payment Date and Amount are required, and a new payment cannot be saved when the sale is already fully paid.
- **Status Behavior:** Delete is a soft delete (record becomes Inactive, stamp becomes DELETED). Restore sets it back to Active. Inactive sales are tinted, show only Restore, and have no Payment, Details, Edit or Delete buttons. Inactive line items and payments are not counted in totals or balances.
- **Read-only Fields:** The Transaction Number is read-only in Edit Sale, Add/Edit Line Item and Add Payment. The Product is locked in Edit Line Item.
- **Reports:** Date filters limit by sales date and either can be left empty. TOP N defaults to 10. Print and Save as PDF act on the report shown, and only the report content is printed.
- **Permissions:** Each report tab is shown only to users with the matching Reports permission. Superadmin and Admin see all reports.
- **Profile:** The Superadmin badge shows the logged-in user's role/name; the logout icon signs the user out.