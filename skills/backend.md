# Backend - Masters Module (FastAPI)

## Setup

### Create Virtual Environment
python -m venv venv

### Activate
venv\Scripts\activate

### Install
pip install fastapi uvicorn sqlalchemy psycopg2-binary pydantic python-dotenv

### Run
uvicorn app.main:app --reload

## Structure

backend/
 └── app/
     ├── main.py
     │
     ├── core/
     │   ├── config.py
     │   └── database.py
     │
     ├── models/
     │   ├── ledger.py
     │   ├── customer_vendor.py
     │   └── product_item.py
     │
     ├── schemas/
     │   ├── ledger.py
     │   ├── customer_vendor.py
     │   └── product_item.py
     │
     ├── routers/
     │   ├── ledger.py
     │   ├── customer_vendor.py
     │   └── product_item.py
     │
     ├── services/
     │   ├── ledger_service.py
     │   ├── customer_vendor_service.py
     │   └── product_item_service.py
     │
     └── utils/


---


## API Endpoints

### Ledger
GET /api/ledgers
POST /api/ledgers
PUT /api/ledgers/{id}
PATCH /api/ledgers/{id}/status

### Customer/Vendor
GET /api/parties
POST /api/parties
PUT /api/parties/{id}
PATCH /api/parties/{id}/status

### Item
GET /api/items
POST /api/items
PUT /api/items/{id}
PATCH /api/items/{id}/status

## Responsibilities

- Validation
- Duplicate checks
- Business logic
- DB interaction
