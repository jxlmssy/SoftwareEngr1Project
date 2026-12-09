# Wireframes Report Screens
<img width="1726" height="914" alt="Reports Top Customers" src="https://github.com/user-attachments/assets/b1f6f8fb-e3f1-47ff-9cf0-a27f1e9aed4d" />
<img width="1726" height="914" alt="Reports - Product Master List" src="https://github.com/user-attachments/assets/9e25ba6a-2f50-4680-9dae-2815256ffc4b" />
<img width="1726" height="914" alt="Reports - Top Products" src="https://github.com/user-attachments/assets/40bb19bf-e567-43b3-9fab-1b8ac5cc133c" />
<img width="1726" height="914" alt="Reports - Active Employees" src="https://github.com/user-attachments/assets/b05b6f7a-73bb-4dee-b89c-faea939221c6" />
<img width="1726" height="914" alt="Reports - All Employees" src="https://github.com/user-attachments/assets/79eae25e-f93b-45a3-9035-17756bf49b4e" />
<img width="1726" height="914" alt="Reports - Employee Job History" src="https://github.com/user-attachments/assets/2d484fd7-167b-429b-ab2b-1b6dea98a767" />
<img width="1726" height="914" alt="Reports - Top Sales" src="https://github.com/user-attachments/assets/65a84ca4-22e1-41a7-8a56-3cb216f87380" />
 
# Description
This document outlines the wireframe design and UI structure for task **[S4-UIX-03]**. It establishes the Reports screen of the Hope, Inc. ERP system, including the report tabs, the seven reports (Top Customers, Product Master List, Top Products, Active Employees, All Employees, Employee Job History and Top Sales), the date and Top N filters, and the Print and Save as PDF actions.
 
**File & Assets**
- **UI Blueprint & Repository:** https://www.figma.com/design/O1EsT9in4dEaMgsvskkPuj/SOFT-ENGR-GRP?node-id=0-1&t=iR3IiLJhCXCr15Ke-1
- **Main View Panels:** Header & Top Bar (profile badge), Navigation Sidebar, Report Tabs, Top Customers, Product Master List, Top Products, Active Employees, All Employees, Employee Job History, Top Sales.
 
**Screen Components and User Flow**
1. **Header & Navigation**
- **Header & Top Bar:** Displays system branding (Hope, Inc. ERP) with a sidebar toggle icon, current screen title (Reports), logged-in user profile badge (Superadmin) and a logout action icon.
- **Navigation Sidebar:** Persistent menu featuring links to Dashboard, Customers, Products, Human Resources, Sales, and Reports, plus an ADMINISTRATIONS section containing User Management. The Reports link corresponds to the active screen.
- **Sub-Header:** Title "Reports".
 
2. **Report Tabs and Shared Actions**
- **Report Tabs:** A tab bar under the sub-header with seven tabs, in this order: Top Customers, Product Master List, Top Product, Active Employees, All Employees, Employee Job History, Top Sales. The selected tab is highlighted, and selecting a tab replaces the report shown below it.
- **Print Button:** Present on every report. Prints the report.
- **Save as PDF Button:** Present on every report. Saves the report as a PDF.
- **Date and Top N Filters (Top Customers, Top Products, Top Sales only):** FROM (date picker, dd/mm/yyyy), TO (date picker, dd/mm/yyyy) and TOP N (number input, default 10), placed in a row with the Print and Save as PDF buttons.
 
3. **Top Customers**
- **Title:** "Top Customers by Sales".
- **Filters:** FROM, TO, TOP N, Print, Save as PDF.
- **Table:** Columns for RANK, CUST NO (e.g., C0082), CUSTOMER NAME (e.g., California Dept Tech) and TOTAL SALES (e.g., ₱71,300.00).
 
4. **Product Master List**
- **Title:** "Product Master List (Current Price)".
- **Actions:** Print and Save as PDF. No date filters.
- **Table:** Columns for PR CODE (e.g., P0001), DESCRIPTION (e.g., Laptop Computer 14in), UNIT (e.g., pcs, bag, ream, box, meter) and CURRENT PRICE (e.g., ₱71,300.00).
 
5. **Top Products**
- **Title:** "Top Products by Sales Amount" (tab label: "Top Product").
- **Filters:** FROM, TO, TOP N, Print, Save as PDF.
- **Table:** Columns for PR CODE (e.g., P0001), DESCRIPTION (e.g., Laptop Computer 14in), QTY SOLD (e.g., 12) and SALES AMOUNT (e.g., 855,600.00).
 
6. **Active Employees**
- **Title:** "Active Employees (Not Separated)" with subtext "Employees with no separation date."
- **Actions:** Print and Save as PDF. No date filters.
- **Table:** Columns for EMP NO (e.g., E0001), LAST NAME (e.g., Everdeen), FIRST NAME (e.g., Katniss), GENDER (F or M), BIRTH DATE (e.g., 1990-07-03) and HIRE DATE (e.g., 2020-07-10).
 
7. **All Employees**
- **Title:** "All Employees (Including Separated)".
- **Actions:** Print and Save as PDF. No date filters.
- **Table:** Columns for EMP NO, LAST NAME, FIRST NAME, GENDER, BIRTH DATE, HIRE DATE, SEP DATE (a blank line when there is no separation date) and STATUS (Active badge).
 
8. **Employee Job History**
- **Title:** "Employee Job History".
- **Filter:** EMPLOYEE dropdown (e.g., E0001 - Katniss Everdeen), plus Print and Save as PDF.
- **Table:** Columns for EFFECTIVE DATE (e.g., 2026-08-05), JOB (e.g., J0001 - Software Engineer), DEPARTMENT (e.g., D0001 - Engineering) and SALARY (e.g., ₱120,500.00). Entries are listed newest first.
 
9. **Top Sales**
- **Title:** "Top Sales".
- **Filters:** FROM, TO, TOP N, Print, Save as PDF.
- **Table:** Columns for RANK, TRANS NO (e.g., T0001), SALES DATE (e.g., 2026-10-01), CUSTOMER (e.g., C0082 - California Dept Tech), EMPLOYEE (e.g., E0001 - Katniss Everdeen) and TOTAL (e.g., ₱71,300.00).
 
**Developer Handoff Notes**
- **Flow:** Reports (sidebar) → report tabs. Selecting a tab opens that report. Changing a filter (From, To, Top N or Employee) refreshes the table. Print and Save as PDF act on the report currently shown.
- **Components:** `ReportTabs`, `ReportDateFilters` (From, To, Top N), `EmployeeSelect`, `ReportTable`, `PrintButton`, `SavePdfButton`, `StatusBadge`, `UserProfileBadge`.
- **Display Formats:** Dates in tables shown as YYYY-MM-DD. Date filter inputs use dd/mm/yyyy. Amounts shown with the peso sign, thousands separator and two decimals (e.g., ₱71,300.00). Customer and Employee shown as `CODE - Name`. Job and Department shown as `CODE - Description`. Gender shown as F or M. An empty separation date is shown as a dash/line.
- **Filters:** FROM and TO limit the report by sales date, and either one can be left empty. TOP N limits how many rows are shown and defaults to 10. These filters apply to Top Customers, Top Products and Top Sales only. The other reports have no date filters.
- **Report Rules:**
  - Top Customers: total sales per customer, from active sales only, highest first.
  - Product Master List: active products with their current price, which is the latest price by effective date.
  - Top Products: quantity sold and sales amount per product, from active sales only, highest sales amount first.
  - Active Employees: employees with no separation date.
  - All Employees: every employee, with separation date and status.
  - Employee Job History: the job history entries of the selected employee, newest first.
  - Top Sales: active sales ranked by sale total, highest first.
- **Calculations:** A sale's total is the sum of its line totals (Qty x Unit Price). Inactive (deleted) sales and line items are not counted in any report.
- **Print / Save as PDF:** Print prints only the report content. The sidebar, top bar, report tabs, filters and buttons are hidden in the printout. Save as PDF uses the same print view, with the destination set to Save as PDF.
- **Empty States:** When no records match, the table shows a message instead of rows (e.g., "No sales data for this period."). Employee Job History shows "Select an employee to view job history." until an employee is chosen.
- **Permissions:** Each report tab is shown only to users with the matching Reports permission. Superadmin and Admin see all seven reports.
- **Profile:** The Superadmin badge shows the logged-in user's role/name; the logout icon signs the user out.