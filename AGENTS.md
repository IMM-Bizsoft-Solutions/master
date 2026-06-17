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

## Pending Issues
- None

## Completed Work

### Phase 1: Backend RBAC
- [x] Created `backend/app/core/feature_codes.py` — centralized constants: FEATURE_LOV, FEATURE_LEDGER, FEATURE_LEDGER_GROUP, FEATURE_USER_ROLE, FEATURE_USER_MASTER, FEATURE_SYSTEM_SETTING, FEATURE_ITEMS, FEATURE_CUSTOMER, FEATURE_VENDOR
- [x] Created `backend/app/core/deps.py` — `get_current_user()` (HTTPBearer → JWT → UserMaster) + `require_permission(feature_code, action)` (view/write/delete check, 403 on failure)
- [x] Modified `backend/app/schemas/auth.py` — added `PermissionItem` schema + `permissions` field to `LoginData`
- [x] Modified `backend/app/services/auth_service.py` — added `get_user_permissions()` + enhanced `login()` to return permissions
- [x] Modified `backend/app/routers/auth.py` — added `GET /api/auth/permissions`
- [x] Applied auth deps to ALL routers: lov, product_item, ledger, ledger_group, party, user_role, user_master, system_setting
- [x] Inserted missing DB features: ITEMS, CUSTOMER, VENDOR, LEDGER_GROUP, USER_MASTER, SYSTEM_SETTING
- [x] Updated feature_urls to `/app/*` prefix

### Phase 2: Frontend Auth Infrastructure
- [x] Created `frontend/src/app/services/auth.service.ts` — AuthService with signals, login/logout/hasPermission, localStorage persistence
- [x] Created `frontend/src/app/services/auth.interceptor.ts` — JWT attachment + 401 handling
- [x] Registered AuthInterceptor in `app.config.ts`
- [x] Updated `login.component.ts` — uses AuthService instead of raw API call
- [x] Updated `auth.guard.ts` — uses AuthService.isAuthenticated()
- [x] Created `permission.guard.ts` — checks feature_code view permission, redirects to /not-found
- [x] Updated `apps.routes.ts` — added feature_code data + permissionGuard to all routes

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
