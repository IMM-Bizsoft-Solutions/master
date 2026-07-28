# Architecture - Masters Module

## Overview
This document defines the architecture for the Masters Module of the accounting system.

Modules Covered:
- Ledger Master
- Customer/Vendor Master
- Product/Item Master

## Tech Stack
- Frontend: Angular 19 + PrimeNG 19
- Backend: FastAPI (Python)
- Database: PostgreSQL

---

## High-Level Architecture

Frontend (Angular)
    ↓ REST API
Backend (FastAPI)
    ↓ ORM
Database (PostgreSQL)

---

## Project Folder Structure

### Root Structure
```text
project-root/
│
├── frontend/                # Angular 19 Application
├── backend/                # FastAPI Application
├── database/               # DB scripts / migrations
├── docs/                   # Documentation files (.md)
├── .env                    # Environment variables
└── README.md
```


## Responsibilities

### Frontend
- UI rendering
- Form handling
- Client-side validation
- API integration

### Backend
- Business logic
- Validation
- API endpoints
- Data processing

### Database
- Data storage
- Constraints
- Relationships

---

## Data Flow

1. User interacts with UI (Angular + PrimeNG)
2. API call sent to FastAPI
3. FastAPI validates and processes request
4. Data stored/retrieved from PostgreSQL
5. Response returned to UI

---

## Future Integration

- Voucher Module
- GST Module
- Reports Module
- User Management
