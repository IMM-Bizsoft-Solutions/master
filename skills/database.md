# Database - Masters Module (PostgreSQL)

## Overview
Stores master data for Ledger, Customer/Vendor, Items, and LOV (List of Values).
### Database Structure

database/
├── migrations/           # Alembic migrations (optional)
├── schema.sql            # Table creation scripts
└── seed.sql              # Initial data


---
## Tables

### Ledger Master
- id
- ledger_name
- category
- ledger_group
- gstin
- pan
- email
- mobile
- opening_balance
- status

### Customer/Vendor
- id
- party_name
- category
- gstin
- pan
- billing_address
- mobile
- credit_limit
- status

### Product/Item
- id
- item_code
- item_name
- hsn_sac
- unit
- purchase_rate
- sale_rate
- gst_percent
- status

### LOV (List of Values)
- id
- key_grp
- key_txt
- key_value
- active
- display_order
- key_type
- created_by
- updated_by

## Rules

- No duplicate names
- Use Active/Inactive instead of delete (or Y/N for LOV)
- Add timestamps (created_at, updated_at)

## Future Ready

- company_id support
- foreign key relations
- indexing for performance
