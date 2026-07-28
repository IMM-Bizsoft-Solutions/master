-- =============================================
-- Masters Module - Database Schema
-- =============================================

-- Enable UUID extension for future use
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- LEDGER MASTER TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS ledger_master (
    id SERIAL PRIMARY KEY,
    ledger_name VARCHAR(100) NOT NULL UNIQUE,
    category VARCHAR(50),
    ledger_group VARCHAR(50),
    gstin VARCHAR(15),
    pan VARCHAR(10),
    email VARCHAR(100),
    mobile VARCHAR(15),
    opening_balance DECIMAL(15,2) DEFAULT 0,
    status VARCHAR(20) DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for Ledger Master
CREATE INDEX IF NOT EXISTS idx_ledger_name ON ledger_master(ledger_name);
CREATE INDEX IF NOT EXISTS idx_ledger_category ON ledger_master(category);
CREATE INDEX IF NOT EXISTS idx_ledger_status ON ledger_master(status);

-- =============================================
-- CUSTOMER/VENDOR TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS customer_vendor (
    id SERIAL PRIMARY KEY,
    party_name VARCHAR(100) NOT NULL UNIQUE,
    category VARCHAR(50) CHECK (category IN ('Customer', 'Vendor', 'Both')),
    gstin VARCHAR(15),
    pan VARCHAR(10),
    billing_address TEXT,
    shipping_address TEXT,
    mobile VARCHAR(15),
    email VARCHAR(100),
    credit_limit DECIMAL(15,2) DEFAULT 0,
    opening_balance DECIMAL(15,2) DEFAULT 0,
    status VARCHAR(20) DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for Customer/Vendor
CREATE INDEX IF NOT EXISTS idx_party_name ON customer_vendor(party_name);
CREATE INDEX IF NOT EXISTS idx_customer_category ON customer_vendor(category);
CREATE INDEX IF NOT EXISTS idx_customer_status ON customer_vendor(status);

-- =============================================
-- PRODUCT/ITEM TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS product_item (
    id SERIAL PRIMARY KEY,
    item_code VARCHAR(50) NOT NULL UNIQUE,
    item_name VARCHAR(100) NOT NULL UNIQUE,
    hsn_sac VARCHAR(10),
    unit VARCHAR(20) DEFAULT 'PCS',
    description TEXT,
    purchase_rate DECIMAL(15,2),
    sale_rate DECIMAL(15,2),
    gst_percent DECIMAL(5,2) DEFAULT 0,
    opening_stock DECIMAL(15,3) DEFAULT 0,
    min_stock_level DECIMAL(15,3) DEFAULT 0,
    max_stock_level DECIMAL(15,3) DEFAULT 0,
    status VARCHAR(20) DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for Product/Item
CREATE INDEX IF NOT EXISTS idx_item_code ON product_item(item_code);
CREATE INDEX IF NOT EXISTS idx_item_name ON product_item(item_name);
CREATE INDEX IF NOT EXISTS idx_item_hsn ON product_item(hsn_sac);
CREATE INDEX IF NOT EXISTS idx_item_status ON product_item(status);

-- =============================================
-- FUNCTION: Update updated_at timestamp
-- =============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for automatic updated_at
CREATE TRIGGER update_ledger_updated_at
    BEFORE UPDATE ON ledger_master
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_customer_updated_at
    BEFORE UPDATE ON customer_vendor
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_product_updated_at
    BEFORE UPDATE ON product_item
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- LOV TABLE (List of Values)
-- =============================================
CREATE TABLE IF NOT EXISTS lov (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key_grp VARCHAR(50) NOT NULL,
    key_txt VARCHAR(100) NOT NULL,
    key_value VARCHAR(10) NOT NULL,
    active CHAR(1) DEFAULT 'Y',
    display_order INTEGER DEFAULT 0,
    key_type CHAR(1) DEFAULT 'G',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Trigger for automatic updated_at
CREATE TRIGGER update_lov_updated_at
    BEFORE UPDATE ON lov
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();