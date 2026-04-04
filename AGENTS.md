# AGENTS.md - AI Agent Context

## Current Date
April 2026

## Project Overview
- **Backend**: FastAPI + SQLAlchemy
- **Frontend**: Angular 19 + PrimeNG 19
- **Database**: PostgreSQL
- **Purpose**: Master Module for accounting/ERP system

## Project Structure
```
Master_Module/
├── backend/app/
│   ├── routers/
│   ├── services/
│   ├── models/
│   └── schemas/
├── frontend/src/app/
│   ├── features/masters/
│   │   ├── ledger-master/
│   │   │   ├── form/ledger-form.component.*
│   │   │   └── list/ledger-list.component.*
│   │   ├── customer-vendor-master/
│   │   │   ├── form/party-form.component.*
│   │   │   └── list/party-list.component.*
│   │   ├── product-item-master/
│   │   │   ├── form/item-form.component.*
│   │   │   └── list/item-list.component.*
│   │   └── lov/
│   │       ├── lov-master/
│   │       └── manage-lov-master/
│   ├── services/
│   └── models/
├── skills/
│   ├── frontend.md
│   ├── backend.md
│   ├── database.md
│   └── architecture.md
├── lov-data.md
├── frontend-pattern.md
└── data-flow.md
```

## Key Conventions

### LOV Groups (Case-Sensitive, Must Match Database Exactly)
| Form | Group Code | Description |
|------|------------|-------------|
| Party Category | `CUSTOMER_CATEGORY_` | **WITH trailing underscore** |
| Ledger Category | `LEDGER_CATEGORY` | |
| Ledger Group | `LEDGER_GROUP` | |
| Item Unit | `ITEM_UNITS` | |
| Status | `STATUS` | |

> ⚠️ **IMPORTANT**: LOV group codes are case-sensitive. `CUSTOMER_CATEGORY_` has a trailing underscore. Check database for exact names.

### Frontend UI Patterns

#### Form Structure
```html
<div class="manage-container">
  <p-fluid>
    <h1 class="title-heading">Title</h1>
    <form>
      <div class="card grid grid-cols-1 md:grid-cols-2 gap-4">
        <!-- Fields -->
      </div>
    </form>
  </p-fluid>
</div>
```

#### Full-Width Fields
```html
<div class="flex flex-column gap-2 md:col-span-2">
  <!-- textarea or form actions -->
</div>
```

### Global Styles (styles.css)
```css
/* CSS Variables */
:root {
  --content: #737373;      /* Body text */
  --brightGrn: #34c215;    /* Primary button */
  --green: #115500;        /* Hover state */
  --titleGrn: #68965E;     /* Headings */
  --radius10: 10px;        /* Border radius */
}

/* Button Classes */
.grn-btn { background: #34c215; color: #fff; }
.grn-outline-btn { border: 2px solid #34c215; color: #34c215; }

/* Grid Utilities */
.grid { display: grid; }
.grid-cols-1 { grid-template-columns: repeat(1, 1fr); }
.grid-cols-2 { grid-template-columns: repeat(2, 1fr); }
.md\:grid-cols-2 { grid-template-columns: repeat(2, 1fr); }
.md\:col-span-2 { grid-column: span 2; }
.gap-4 { gap: 1rem; }
```

### LOV Service Integration
```typescript
// In component.ts
loadLovOptions() {
  this.lovService.getByGroup('GROUP_CODE').subscribe({
    next: (res: any) => {
      const items = res.result || [];
      this.options = items.map((item: any) => ({
        label: item.text,
        value: item.value
      }));
    }
  });
}
```

## Pending Issues
- None

## Completed Work

### UI Modernization
- [x] Applied new UI design pattern to all forms
- [x] Added Tailwind-style grid utilities to styles.css
- [x] Responsive 2-column layout implemented
- [x] Green button theme (.grn-btn, .grn-outline-btn)
- [x] Gradient background (#e0f5e1)

### Updated Components
- [x] item-form.component.* (Create/Edit Item)
- [x] ledger-form.component.* (Create/Edit Ledger)
- [x] party-form.component.* (Create/Edit Party)
- [x] ledger-list.component.* (List with search/filter)

## Important Notes
1. Always check database for exact LOV group codes
2. `CUSTOMER_CATEGORY_` has a trailing underscore
3. Use `ngOnInit()` for loading LOV options
4. Forms use reactive forms with FormBuilder
5. All forms use p-dropdown for select inputs

## API Endpoints
| Module | GET | POST | PUT |
|--------|-----|------|-----|
| Ledger | /api/ledgers | /api/ledgers | /api/ledgers/{id} |
| Party | /api/parties | /api/parties | /api/parties/{id} |
| Item | /api/items | /api/items | /api/items/{id} |
| LOV | /api/lov/fetchLovGroup | /api/lov/saveLov | - |

## Start Commands
```bash
# Backend
cd backend
uvicorn app.main:app --reload

# Frontend
cd frontend
ng serve
```
