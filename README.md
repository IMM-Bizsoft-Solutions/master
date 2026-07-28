## Masters Module - Accounting System

## Overview
This is the Masters Module of the accounting system.

## Modules Covered
- Ledger Master
- Customer/Vendor Master
- Product/Item Master

## Tech Stack
- Frontend: Angular 19 + PrimeNG 19
- Backend: FastAPI (Python)
- Database: PostgreSQL

## Getting Started

### Prerequisites
- Node.js 18+
- Python 3.10+
- PostgreSQL 14+

### Setup
1. Clone the repository
2. Setup frontend: `cd frontend && npm install`
3. Setup backend: `cd backend && pip install -r requirements.txt`
4. Configure environment variables in `.env`
5. Run migrations: `cd database && alembic upgrade head`

## Project Structure
```
├── frontend/     # Angular 19 Application
├── backend/      # FastAPI Application
├── database/     # DB scripts / migrations
├── docs/         # Documentation files
├── .env          # Environment variables
└── README.md
```

## License