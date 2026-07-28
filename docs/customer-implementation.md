# Customer Master Implementation Guide

## Overview
Full-stack Customer Master feature implementing CRUD with JSONB columns. All data is stored in 4 JSONB groups (`name_contact_info`, `address_info`, `payment_info`, `additional_info`) + UUID primary key.

Use this guide as a **blueprint** to create any new master screen (e.g., Employee Master, Vendor Master, etc.).

---

## 1. Architecture Flow

```
Browser -> Angular Component -> CustomerService -> FastAPI Router -> CustomerService (Python) -> SQLAlchemy -> PostgreSQL
   |                                                       |
   +-- LOVService -> /api/lov/fetchLovGroupByCode/{code}   +-- AppResponse {status, message, result}
```

---

## 2. Backend Files (Reference for Duplication)

### 2.1 Model -- `backend/app/models/customer.py`
- **Table**: `master.customer` (schema set in `Base.metadata.schema`)
- **Columns**: `id` (UUID PK, auto-generated), 4 JSONB columns, `active` (Y/N), audit fields
- **Reference for new screen**: Copy this file, change `__tablename__`, redefine JSONB columns

### 2.2 Schema -- `backend/app/schemas/customer.py`
- Pydantic sub-models for each JSONB group: `NameContactInfo`, `SingleAddress`, `AddressInfo`, `PaymentInfo`, `AdditionalInfo`
- `CustomerBase` composes them -> `CustomerCreate`/`CustomerUpdate`/`CustomerResponse`
- **Key pattern**: Use `Optional[SubModel] = None` for nullable JSONB, `mode="json"` for serialization
- **Reference for new screen**: Define typed sub-models matching your JSONB structure

### 2.3 Service -- `backend/app/services/customer_service.py`
- `_to_dict()` -- converts SQLAlchemy model -> dict (UUID->str, datetime->isoformat) -- **essential for AppResponse**
- CRUD methods return tuples: `(data, Status.SUCCESS|ERROR, "message")`
- Unique checks on `email` and `mobile_number` via JSONB `.astext` query
- Soft delete: sets `active = "N"`, GET filters `active == "Y"`
- **Reference for new screen**: Same pattern -- `_to_dict()`, tuple returns, soft delete

### 2.4 Router -- `backend/app/routers/customer.py`
- 6 endpoints: `GET /`, `GET /{id}`, `POST /`, `PUT /{id}`, `PATCH /{id}/active`, `DELETE /{id}`
- All return `JSONResponse(content=AppResponse(...).model_dump())`
- **Reference for new screen**: Exact same boilerplate -- just change model/service names and path prefix

### 2.5 Registration -- `backend/app/main.py`
```python
app.include_router(customer.router, prefix="/api/customers")
```

---

## 3. Frontend Files (Reference for Duplication)

### 3.1 Model -- `frontend/src/app/models/customer.model.ts`
- Typed interfaces matching Python schemas: `NameContactInfo`, `SingleAddress`, `AddressInfo`, `PaymentInfo`, `AdditionalInfo`
- `Customer` interface (API response shape) + `CustomerFormData` (create/update payload shape)
- **Data source**: Mirror of `backend/app/schemas/customer.py`
- **Reference for new screen**: Define matching interfaces for each JSONB group

### 3.2 Service -- `frontend/src/app/services/customer.service.ts`
- HTTP calls with `AppResponse` unwrapping via `pipe(map(res => res.result))`
- Endpoints: `getAll()`, `getById()`, `create()`, `update()`, `delete()`
- **Data source**: Backend routers (see section 2.4)
- **Reference for new screen**: Copy file, change API URL and model types

### 3.3 LOV Service -- `frontend/src/app/services/lov.service.ts`
- Standard service, already exists -- **no need to duplicate**
- Methods used: `getByGroup('GROUP_CODE')` returns `Observable<any>` with `res.result`
- **Data source**: `lov_master` DB table via `/api/lov/fetchLovGroupByCode/{code}`
- LOV groups used in Customer Master:

| Dropdown Field | LOV Group Code | Data Source File |
|---------------|----------------|------------------|
| Title | `TITLE` | `lov-data.md` -> DB table `lov_master` |
| Payment Method | `PAYMENT_METHODS` | `lov-data.md` -> DB table `lov_master` |
| Terms | `TERMS` | `lov-data.md` -> DB table `lov_master` |
| Delivery Options | `DELIVERY_OPTIONS` | `lov-data.md` -> DB table `lov_master` |
| Language | `LANGUAGES` | `lov-data.md` -> DB table `lov_master` |
| Customer Type | `CUSTOMER_TYPE` | `lov-data.md` -> DB table `lov_master` |
| Tax | `TAX` | `lov-data.md` -> DB table `lov_master` |

### 3.4 List Component -- `customer-list.component.ts`
- **Standalone** Angular 19 component with `inject()`-based DI
- Combines **list table** + **drawer form** in one component
- **Key imports**: `DrawerModule`, `PanelModule`, `SelectModule`, `CheckboxModule`, `CalendarModule`, `InputNumberModule`, `ReactiveFormsModule`
- `initForm()` -- builds nested `FormGroup` matching JSONB structure with `formGroupName` wrappers
- `loadLovOptions()` -- fetches 7 LOV groups, maps to `{label, value}` format
- `showAddDrawer()` / `showEditDrawer(customer)` -- manage drawer state
- `onSubmit()` -- creates `CustomerFormData`, calls `create()` or `update()`, closes drawer, reloads
- `same_as_billing` valueChanges -- copies billing->shipping addresses, disables/enables fields
- **Reference for new screen**: Copy file, update form structure, LOV groups, and service calls

### 3.5 List Template -- `customer-list.component.html`
- `<p-table>` with sortable columns, global filter, pagination
- `<p-drawer>` with `styleClass="!w-full sm:!w-[50vw]"`, position="right"
- 4 collapsible `<p-panel [toggleable]="true">` sections:
  1. **Name & Contact Info** (default expanded) -- `<div formGroupName="name_contact_info">`
  2. **Address Info** (collapsed) -- `<div formGroupName="address_info">`
  3. **Payment Info** (collapsed) -- `<div formGroupName="payment_info">`
  4. **Additional Info** (collapsed) -- `<div formGroupName="additional_info">`
- Required field indicator: `<span class="text-red-500">*</span>` (Tailwind, no inline CSS)
- Validation error: `<small class="text-red-500 block mt-1" *ngIf="...">`
- Checkbox labels use `<label for="id">` not `[label]` on `<p-checkbox>`
- **Reference for new screen**: Copy structure, replace form group names and fields

### 3.6 i18n -- `frontend/src/assets/i18n/en.json`
- All keys under `CUSTOMER_MASTER` group
- **Reference for new screen**: Add a new top-level key group (e.g., `EMPLOYEE_MASTER`)

### 3.7 Routes -- `frontend/src/app/app.routes.ts`
```typescript
{
  path: 'customers',
  loadComponent: () => import('./features/masters/customer/customer-list.component')
    .then(m => m.CustomerListComponent)
}
```
- **Reference for new screen**: Add new path(s) pointing to your new component

---

## 4. Step-by-Step Duplication Guide

### For a New Master Screen (e.g., "Employee Master"):

**Backend:**
1. Create DB table `master.employee` with `id UUID`, JSONB columns, `active CHAR(1)`
2. `backend/app/models/employee.py` -- SQLAlchemy model
3. `backend/app/schemas/employee.py` -- Pydantic sub-models + `EmployeeCreate/Update/Response`
4. `backend/app/services/employee_service.py` -- CRUD with `_to_dict()` + tuple returns
5. `backend/app/routers/employee.py` -- 6 endpoints with `AppResponse` -> `JSONResponse`
6. Register in `main.py`: `app.include_router(employee.router, prefix="/api/employees")`

**Frontend:**
1. `frontend/src/app/models/employee.model.ts` -- typed interfaces
2. `frontend/src/app/services/employee.service.ts` -- HTTP calls with `pipe(map(res => res.result))`
3. `frontend/src/app/features/masters/employee/employee-list.component.ts` -- component with drawer
4. `frontend/src/app/features/masters/employee/employee-list.component.html` -- table + drawer
5. `frontend/src/assets/i18n/en.json` -- add `EMPLOYEE_MASTER` key group
6. `frontend/src/app/app.routes.ts` -- add `/employees` route

---

## 5. Key Conventions & Pitfalls

| Topic | Rule | Reference |
|-------|------|-----------|
| **AppResponse** | Always wrap in `JSONResponse(content=AppResponse(...).model_dump())` | Router files |
| **Serialization** | Always use `_to_dict()` (not pass model directly) -- `AppResponse.model_dump()` uses `json.dumps` | `customer_service.py:11-27` |
| **Soft delete** | `active = "N"` on delete, filter `active == "Y"` on GET list | `customer_service.py:152-159` |
| **FormGroup nesting** | Use `<div formGroupName="subgroup">` wrappers in template to match JSONB structure | `customer-list.component.html:78,133,203,232` |
| **Checkbox label** | Use `<label for="id">` not `[label]="..."` on `<p-checkbox>` | `customer-list.component.html:124-125` |
| **Tailwind only** | No external CSS, no inline `style="..."`. Use `text-red-500`, `flex flex-column gap-2`, `grid grid-cols-1 md:grid-cols-2 gap-4`, etc. | Entire template |
| **Drawer width** | `styleClass="!w-full sm:!w-[50vw]"` | `customer-list.component.html:70` |
| **LOV data** | `lovService.getByGroup('CODE')` -> map `item.text`/`item.value` to `{label, value}` | `customer-list.component.ts:160-208` |
| **Same-as-billing** | Cast `form.get(...)` to `FormGroup` to access `.controls` | `customer-list.component.ts:140-156` |
| **Required field** | Only `display_name` has `Validators.required` | `customer-list.component.ts:99` |

---

## 6. Data Flow Diagram

```
User clicks Add/Edit
  -> showAddDrawer() / showEditDrawer(customer)
    -> initForm() builds nested FormGroup
    -> drawerVisible = true
  -> User fills form
  -> onSubmit()
    -> submitted = true
    -> if form.invalid -> return (show validation)
    -> build CustomerFormData from form.value
    -> create() or update() -> HTTP call -> backend
    -> closeDrawer()
    -> loadCustomers() (refresh table)
```

---

## 7. File Reference Summary

| Layer | File | What Data It Uses |
|-------|------|-------------------|
| DB Table | `master.customer` | Schema from `backend/app/models/customer.py:8` |
| Backend Schema | `customer.py` | JSONB sub-model definitions matched to table columns |
| Backend Router | `customer.py` | Endpoint paths: `AGENTS.md` API Endpoints table |
| Frontend Model | `customer.model.ts` | Direct copy of Python schema field names/types |
| Frontend Service | `customer.service.ts` | Backend URLs from router prefix |
| Frontend LOV | `lov.service.ts` -> `/api/lov/fetchLovGroupByCode/{code}` | LOV group codes from `lov-data.md` |
| Frontend i18n | `en.json` -> `CUSTOMER_MASTER` | Translation keys used in template via `| translate` |
| PrimeNG Modules | `@Component.imports` in `.ts` | PrimeNG docs v19 for component API |
| Styling | Tailwind utility classes in `.html` | Tailwind CSS v3 docs |


  Session   Customer implementation guide
  Continue  opencode -s ses_1e537c883ffecmRs3IHuNzMOHU