# Role-Based Access Control (RBAC) Implementation

## Overview
Full-stack RBAC system with backend permission enforcement (FastAPI + SQLAlchemy) and frontend permission-driven UI (Angular 19 + PrimeNG 19). Permissions are assigned to user roles, which are mapped to users. The frontend dynamically builds menus and shows/hides action buttons based on the logged-in user's permissions.

---

## Architecture Flow

```
User Login
  -> POST /api/auth/login -> returns JWT + permissions[]
  -> AuthService stores token + user + permissions in localStorage
  -> AuthService exposes signals: user, permissions, isAuthenticated

Navigation
  -> AppMenu calls AuthService.getMenuItems() -> dynamic menu from permissions
  -> permissionGuard checks route data.feature_code for view permission
  -> HasPermissionDirective checks feature_code + action on buttons

API Calls
  -> AuthInterceptor attaches JWT to all requests
  -> Backend deps.require_permission(feature_code, action) validates

Logout
  -> User clicks Logout in topbar profile dropdown
  -> AuthService.logout() clears localStorage (token, user, permissions)
  -> AuthService resets signals: user=null, permissions=[], isAuthenticated=false
  -> Router navigates to /auth/login
```

---

## Implementation Phases

### Phase 1: Backend RBAC Runtime

#### New Files
| File | Purpose |
|------|---------|
| `backend/app/core/feature_codes.py` | Centralized constants for all feature codes |

#### Modified Files
| File | Changes |
|------|---------|
| `backend/app/core/deps.py` | Added `get_current_user()` (HTTPBearer -> JWT -> UserMaster) + `require_permission(feature_code, action)` |
| `backend/app/schemas/auth.py` | Added `PermissionItem` schema, extended `LoginData` with `permissions` field |
| `backend/app/services/auth_service.py` | Added `get_user_permissions()` method, enhanced `login()` to return permissions |
| `backend/app/routers/auth.py` | Added `GET /api/auth/permissions` endpoint for permission refresh |

#### Routers Modified (Auth Dependencies Added)
| Router | Feature Code |
|--------|-------------|
| `backend/app/routers/lov.py` | `LOV` |
| `backend/app/routers/product_item.py` | `ITEMS` |
| `backend/app/routers/ledger.py` | `LEDGER` |
| `backend/app/routers/ledger_group.py` | `LEDGER_GROUP` |
| `backend/app/routers/party.py` | `CUSTOMER` / `VENDOR` |
| `backend/app/routers/user_role.py` | `USER_ROLE` |
| `backend/app/routers/user_master.py` | `USER_MASTER` |
| `backend/app/routers/system_setting.py` | `SYSTEM_SETTING` |

#### Database Changes
- Inserted 6 missing features: `ITEMS`, `CUSTOMER`, `VENDOR`, `LEDGER_GROUP`, `USER_MASTER`, `SYSTEM_SETTING`
- Updated `feature_urls` from `/ledgers` -> `/app/ledgers` etc.
- Restructured modules: Created 5 new modules (Sales, Expenses, Chart of Accounts, Inventory, User Management), reassigned all 9 features

---

### Phase 2: Frontend Auth Infrastructure

#### New Files
| File | Purpose |
|------|---------|
| `frontend/src/app/services/auth.service.ts` | Core auth service with signals (`user`, `permissions`, `isAuthenticated`), login/logout/hasPermission, localStorage persistence |
| `frontend/src/app/services/auth.interceptor.ts` | HTTP interceptor that attaches JWT to all requests (except login), auto-logout on 401 |
| `frontend/src/app/services/permission.guard.ts` | `CanMatchFn` route guard — reads `feature_code` from route data, checks view permission via AuthService, redirects to `/not-found` on failure |

#### Modified Files
| File | Changes |
|------|---------|
| `frontend/src/app/app.config.ts` | Registered `HTTP_INTERCEPTORS` provider for AuthInterceptor |
| `frontend/src/app/layout/components/login/login.component.ts` | Uses `AuthService.login()` instead of raw `WebApiService` |
| `frontend/src/app/services/auth.guard.ts` | Uses `AuthService.isAuthenticated()` signal |
| `frontend/src/app/apps/apps.routes.ts` | Added `data.feature_code` + `permissionGuard` to all 19 routes |

#### PermissionItem Interface
```typescript
interface PermissionItem {
  module: string;          // e.g. "Sales"
  module_order: number;    // sort order
  feature: string;         // display name
  feature_code: string;    // e.g. "CUSTOMER"
  feature_url: string;     // e.g. "/app/customers"
  view: boolean;
  write: boolean;
  delete: boolean;
}
```

---

### Phase 3: Dynamic Menu + UI Permissions

#### New Files
| File | Purpose |
|------|---------|
| `frontend/src/app/directives/has-permission.directive.ts` | Standalone structural directive `*appHasPermission="'CODE'; action 'write'"` for template-level permission gating |

#### Modified Files
| File | Changes |
|------|---------|
| `frontend/src/app/services/auth.service.ts` | Added `getMenuItems()` method — groups permissions by module, maps feature codes to labels/icons/routerLinks, returns menu structure sorted by `module_order`. Prependes **Dashboard** as first menu item with `routerLink: ['/', 'app', 'dashboard']` |
| `frontend/src/app/layout/components/app.menu.ts` | Replaced getter-based `model` with `effect()` + cached `menuItems` array to prevent infinite re-render loop. Added `trackBy` to `*ngFor` |

#### Feature-to-Menu Mapping
```typescript
const FEATURE_MENU_MAP = {
  LOV:            { label: 'LOV',            icon: 'pi pi-fw pi-list' },
  LEDGER:         { label: 'Ledger',         icon: 'pi pi-fw pi-book' },
  LEDGER_GROUP:   { label: 'Ledger Group',   icon: 'pi pi-fw pi-sitemap' },
  USER_ROLE:      { label: 'User Role',      icon: 'pi pi-fw pi-shield' },
  USER_MASTER:    { label: 'User Master',    icon: 'pi pi-fw pi-user' },
  SYSTEM_SETTING: { label: 'System Setting', icon: 'pi pi-fw pi-sliders-h' },
  ITEMS:          { label: 'Product',        icon: 'pi pi-fw pi-tag' },
  CUSTOMER:       { label: 'Customer',       icon: 'pi pi-fw pi-users' },
  VENDOR:         { label: 'Vendor',         icon: 'pi pi-fw pi-truck' },
};

const MODULE_ICON_MAP = {
  'Sales':              'pi pi-fw pi-shopping-cart',
  'Expenses':           'pi pi-fw pi-wallet',
  'Chart of Accounts':  'pi pi-fw pi-chart-bar',
  'Inventory':          'pi pi-fw pi-box',
  'User Management':    'pi pi-fw pi-cog',
};
```

#### Component Templates Updated with `*appHasPermission`

| Component | Feature Code | Add/Write | Edit/Write | Delete | Save/Write |
|-----------|-------------|-----------|------------|--------|------------|
| Customer List | `CUSTOMER` | ✓ | ✓ | ✓ | - |
| Vendor | `VENDOR` | ✓ | ✓ | ✓ | - |
| Ledger | `LEDGER` | ✓ | ✓ | ✓ | - |
| Ledger Group | `LEDGER_GROUP` | ✓ (3x) | ✓ | ✓ | - |
| Item List | `ITEMS` | ✓ (2x) | ✓ | ✓ | - |
| LOV Master | `LOV` | ✓ | ✓ | ✓ | - |
| Manage LOV | `LOV` | ✓ | - | ✓ | ✓ |
| User Role | `USER_ROLE` | ✓ | ✓ | ✓ | - |
| User Master | `USER_MASTER` | ✓ | ✓ | ✓ | - |
| System Setting | `SYSTEM_SETTING` | - | - | - | ✓ |

---

## Key Components

### `require_permission(feature_code, action)` (Backend)
```python
# backend/app/core/deps.py
async def require_permission(feature_code: str, action: str = "view"):
    # 1. Extracts Bearer token from Authorization header
    # 2. Decodes JWT -> user_id
    # 3. Loads UserMaster from DB
    # 4. Gets user role -> role permissions
    # 5. Checks if feature_code + action is granted
    # 6. Returns 403 if denied
```

### `HasPermissionDirective` (Frontend)
```typescript
// frontend/src/app/directives/has-permission.directive.ts
// Standalone structural directive
// Usage: *appHasPermission="'CUSTOMER'; action 'write'"
// Uses Angular effect() for reactivity when permissions change
// Clears view container if permission is denied
@Directive({ selector: '[appHasPermission]', standalone: true })
export class HasPermissionDirective { ... }
```

### `getMenuItems()` (Frontend)
```typescript
// Groups permissions by module name
// Filters to only features with view === true
// Maps feature codes to labels/icons
// Builds routerLink from feature_url (e.g. "/app/customers" -> ['/', 'app', 'customers'])
// Sorts modules by module_order
// Returns MenuItem[] structure
```

### `PermissionItem` Data Flow
```
Database: app_role_feature (view/write/delete flags)
  -> RoleService.get_permissions() -> API response
    -> AuthService.login() stores in localStorage + signal
      -> AuthService.permissions() signal
        -> getMenuItems() for dynamic menu
        -> hasPermission() for route guards + directive
```

---

## Logout Implementation

The logout button is placed in the existing **topbar profile dropdown** — click the avatar in the top-right corner to reveal the menu.

### Files Modified

| File | Change |
|------|--------|
| `frontend/src/app/layout/components/app.topbar.ts` | Injected `AuthService`, added `logout()` method that calls `hideMenu()` + `authService.logout()` |
| `frontend/src/app/layout/components/app.topbar.html` | Added Logout `<li>` with `pi pi-sign-out` icon, separator, and red text styling |

### Flow

```
User clicks avatar → profile dropdown opens
  → Clicks "Logout"
    → hideMenu() closes dropdown
    → AuthService.logout():
        1. Clears localStorage (token, user, permissions)
        2. Sets signals: user=null, permissions=[], isAuthenticated=false
        3. Router.navigate(['/auth/login'])
    → AuthInterceptor sees no token on subsequent requests
    → authGuard blocks /app/* routes, redirects to login
```

### UI Placement

```
Topbar (right side):
  [Avatar icon] ─click─>
    ┌─────────────────┐
    │  Profile         │
    │  Settings        │
    │ ─────────────── │
    │  Logout   (red)  │  ←  new
    └─────────────────┘
```

---## Testing with User "raj"

- **Login**: raj@gmail.com / admin123
- **Permissions**: LEDGER (view+write), LOV (view+delete)
- **Expected behavior**:
  - Menu shows: Chart of Accounts (Ledger), User Management (LOV only)
  - Ledger page: Add + Edit buttons visible, Delete hidden
  - LOV page: Add hidden, Edit visible, Delete visible
  - All other routes: redirect to `/not-found` or menu items hidden

---

## Key Conventions

| Topic | Rule |
|-------|------|
| **Feature Codes** | Defined in `backend/app/core/feature_codes.py`, used consistently across backend routers + frontend routes + directives |
| **Permission checks** | Backend: `require_permission(feature_code, action)`. Frontend route: `permissionGuard`. Frontend button: `*appHasPermission` directive |
| **Menu** | Fully dynamic — generated from permissions, not hardcoded. Modules without any viewable features are excluded |
| **401 handling** | AuthInterceptor auto-logouts on 401, preventing infinite redirect loops |
| **Standalone directives** | `HasPermissionDirective` is standalone, imported per-component |
| **Path mapping** | `@/*` maps to `src/app/*` in tsconfig, but relative imports used for consistency with existing code |

---

## Debugging Issues

### Issue 1: All GET Endpoints Missing `require_permission(view)` (Critical)

**Discovery:** During testing, all GET endpoints returned data even for users without `view` permission on that feature. POST/PUT/DELETE endpoints had permission checks, but GETs only had `get_current_user` (authentication without authorization).

**Impact:** Anyone with a valid JWT could read any data via direct API calls, bypassing frontend route guards.

**Fix applied:** Added `_=Depends(require_permission(FEATURE_XXX, "view"))` to every GET endpoint across all 8 routers:

| Router | File | Endpoints Fixed |
|--------|------|----------------|
| Product Items | `routers/product_item.py` | `get_items`, `get_item` |
| Party | `routers/party.py` | `get_parties`, `get_party` |
| Ledger | `routers/ledger.py` | `get_ledgers`, `get_ledger` |
| Ledger Group | `routers/ledger_group.py` | `get_ledger_groups`, `get_ledger_group` |
| LOV | `routers/lov.py` | `fetch_lov_group`, `fetch_lov_group_by_code`, `fetch_lov_by_id` |
| User Role | `routers/user_role.py` | `get_roles`, `get_role`, `get_features`, `get_modules` |
| User Master | `routers/user_master.py` | `get_users`, `get_user` |
| System Setting | `routers/system_setting.py` | `fetch_system_settings` |

### Issue 2: Python Bytecode Caching (`__pycache__`)

**Discovery:** After editing router files and restarting the server, the old behavior persisted. The server was using cached `.pyc` files from `__pycache__` directories.

**Symptoms:**
- Permission checks added to source files but not enforced at runtime
- `curl` tests continued returning 200 instead of expected 403
- Killing and restarting uvicorn didn't help

**Root cause:** Python caches compiled bytecode in `__pycache__/*.cpython-313.pyc`. Without `--reload`, uvicorn loads these cached files even after source edits.

**Fix:**
```bash
# Delete all Python cache files before restarting
find backend -type d -name "__pycache__" -exec rm -rf {} \;
find backend -name "*.pyc" -delete
```

**Alternative:** Start uvicorn with `--reload` during development to auto-reload on file changes:
```bash
uvicorn app.main:app --reload
```

### Issue 4: UI Freeze After Login — Infinite Menu Re-render Loop

**Discovery:** After successful login, the browser became completely unresponsive (100% CPU). The menu system was trapped in an infinite re-render loop.

**Root cause — Three compounding factors:**

| Factor | File | Problem |
|--------|------|---------|
| **Getter-based model** | `app.menu.ts:23` | `get model()` called `getMenuItems()` on **every change detection tick**, creating new array/object references each time |
| **No `trackBy`** | `app.menu.html:13` + `app.menuitem.html:71` | `*ngFor` saw all-new references and **destroyed/recreated** every menu DOM node on every tick |
| **Subscription side-effects** | `app.menuitem.ts:155-179` | Each recreated `AppMenuitem` re-subscribed to `LayoutService` subjects, triggering more change detection → **vicious cycle** |

**Fix applied:**

1. **`app.menu.ts`** — Replaced getter with `effect()` that re-builds `menuItems` array only when `permissions()` signal changes (login/logout), not on every tick:
   ```typescript
   constructor() {
       effect(() => {
           this.authService.permissions();
           this.menuItems = this.authService.getMenuItems();
       });
   }
   ```

2. **`app.menu.ts`** — Added `trackBy` to `*ngFor` to prevent unnecessary DOM churn:
   ```html
   <ng-container *ngFor="let item of model; let i = index; trackBy: trackByFn">
   ```

3. **`app.menuitem.ts`** — Replaced `<ng-template ngFor>` with Angular 19 `@for` control flow with inline `track`:
   ```html
   @for (child of item.items; track child.label + (child.routerLink ? child.routerLink.join('/') : ''); let i = $index) {
       <li app-menuitem [item]="child" [index]="i" [parentKey]="key" [class]="child['badgeClass']"></li>
   }
   ```

---

### Issue 3: Zombie Process Holding Port on Windows (Ghost PID)

**Discovery:** A previous uvicorn process (PID 18548) continued holding port 8000 on `127.0.0.1` even after being killed. `taskkill` and `Stop-Process` both reported "process not found", but `netstat` still showed `LISTENING` on the port.

**Symptoms:**
- Port 8000 responded to HTTP requests even after killing all known uvicorn PIDs
- The ghost process served OLD code (before permission fixes)
- New uvicorn instances started on port 8000 served the ghost's responses, not their own

**Verification:**
```bash
# Check which PID owns port 8000
netstat -ano | findstr ":8000 " | findstr LISTENING
# Output shown both a valid PID and the ghost PID 18548
```

**Workaround:** Start uvicorn on a different port:
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8002
```

**Permanent fix:** Restart the Windows system to fully clear ghost TCP sockets.
