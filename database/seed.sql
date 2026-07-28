-- =============================================
-- Masters Module - Seed Data
-- =============================================

-- =============================================
-- Sample Ledger Master Data
-- =============================================
INSERT INTO ledger_master (ledger_name, category, ledger_group, gstin, pan, email, mobile, opening_balance, status) VALUES
('ABC Supplies', 'Supplier', 'Sundry Creditors', '27AABCU9603R1ZM', 'AABCU9603R', 'accounts@abcupplies.com', '9876543210', 50000.00, 'Active'),
('XYZ Trading', 'Customer', 'Sundry Debtors', '29XYZPT1234A1ZA', 'XYZPT1234A', 'billing@xyztrading.com', '9876543211', 25000.00, 'Active'),
('General Expenses', 'Expense', 'Direct Expenses', NULL, NULL, NULL, NULL, 0.00, 'Active'),
('Sales Account', 'Income', 'Sales', NULL, NULL, NULL, NULL, 0.00, 'Active'),
('Purchase Account', 'Expense', 'Direct Expenses', NULL, NULL, NULL, NULL, 0.00, 'Active');

-- =============================================
-- Sample Customer/Vendor Data
-- =============================================
INSERT INTO customer_vendor (party_name, category, gstin, pan, billing_address, mobile, email, credit_limit, opening_balance, status) VALUES
('Tech Solutions Pvt Ltd', 'Customer', '27AABCR1234A1ZM', 'AABCR1234A', '123 Tech Park, Mumbai - 400001', '9876543201', 'accounts@techsol.com', 100000.00, 15000.00, 'Active'),
('Global Imports', 'Vendor', '29GIMP1234A1ZB', 'GIMP1234A', '456 Trade Center, Delhi - 110001', '9876543202', 'purchase@globalimports.com', 50000.00, 20000.00, 'Active'),
('Retail Partners Ltd', 'Both', '27RPL1234A1ZC', 'RPL1234A', '789 Business Ave, Pune - 411001', '9876543203', 'info@retailpartners.com', 75000.00, 0.00, 'Active');

-- =============================================
-- Sample Product/Item Data
-- =============================================
INSERT INTO product_item (item_code, item_name, hsn_sac, unit, description, purchase_rate, sale_rate, gst_percent, opening_stock, min_stock_level, max_stock_level, status) VALUES
('ITEM001', 'Office Chair', '9401', 'PCS', 'Ergonomic office chair with adjustable height', 2500.00, 3500.00, 18.00, 50, 10, 100, 'Active'),
('ITEM002', 'Desktop Computer', '8471', 'PCS', 'Intel i5, 8GB RAM, 256GB SSD', 35000.00, 45000.00, 18.00, 20, 5, 50, 'Active'),
('ITEM003', 'Printer Paper A4', '4802', 'Ream', 'White A4 paper, 70 GSM, 500 sheets', 300.00, 400.00, 12.00, 100, 20, 200, 'Active'),
('ITEM004', 'USB Cable Type-C', '8544', 'PCS', 'High speed USB-C cable 1m', 150.00, 250.00, 18.00, 100, 25, 250, 'Active'),
('ITEM005', 'LED Bulb 9W', '8539', 'PCS', 'Energy efficient LED bulb', 80.00, 120.00, 12.00, 200, 50, 500, 'Active');

-- =============================================
-- LOV (List of Values) Seed Data
-- =============================================
INSERT INTO lov (key_grp, key_txt, key_value, active, display_order, key_type, created_by, updated_by) VALUES
('Gender', 'Male', 'M', 'Y', 1, 'G', 'system', 'system'),
('Gender', 'Female', 'F', 'Y', 2, 'G', 'system', 'system');