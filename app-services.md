# App Services — Architecture & Usage Guide

This document describes every service, guard, pipe, and utility under `src/app/app-services/`.  
Use this as a reference when building new modules or migrating to another project.

---

## Table of Contents

1. [Core HTTP — WebApiService](#1-core-http--webapiservice)
2. [Authentication — AuthService](#2-authentication--authservice)
3. [HTTP Interceptor — AuthInterceptor](#3-http-interceptor--authinterceptor)
4. [User Permissions — AppUserAuthorizationService](#4-user-permissions--appuserauthorizationservice)
5. [List of Values — AppLovService](#5-list-of-values--applovservice)
6. [System Settings — AppSystemsettingService](#6-system-settings--appsystemsettingservice)
7. [Navigation Tracker — NavigationService](#7-navigation-tracker--navigationservice)
8. [File Download — FileDownloadService](#8-file-download--filedownloadservice)
9. [Plan Type State — PlanTypeService](#9-plan-type-state--plantypeservice)
10. [API Activity Helper — ApiActivityHelper](#10-api-activity-helper--apiactivityhelper)
11. [Data Models — app-model.ts](#11-data-models--app-modelts)
12. [Route Guards](#12-route-guards)
13. [Pipes](#13-pipes)
14. [Dependency Map](#14-dependency-map)

---

## 1. Core HTTP — WebApiService

**File:** `app-web-api-service.ts`  
**Injection token:** `WebApiService`  
**Provided in:** `root`

### Purpose

Central HTTP wrapper for all API calls. It:
- Prepends `environment.serviceUrl` to every request.
- Shows/hides a global spinner (`NgxSpinnerService`) via a loading counter.
- Supports JSON responses, blobs, array buffers, and Observable-based streams.

### Methods

| Method | Returns | Use when |
|---|---|---|
| `post<T>(url, data)` | `Promise<T>` | Standard POST — JSON body, JSON response |
| `get<T>(url)` | `Promise<T>` | Standard GET — JSON response |
| `postDocument(url, data)` | `Promise<ArrayBuffer>` | POST expecting binary (e.g. PDF export) |
| `getBlob(url)` | `Promise<Blob>` | GET expecting a Blob (e.g. images, files) |
| `postBlob(url, data)` | `Promise<Blob>` | POST expecting a Blob response |
| `postObserver<T>(url, data)` | `Observable<T>` | POST as Observable (no spinner) |
| `getObserver<T>(url)` | `Observable<T>` | GET as Observable (no spinner) |

> All Promise-based methods automatically show the spinner while the request is in-flight and hide it when done. The `*Observer` variants do **not** manage the spinner — use them when you need manual control over loading state.

### Usage Example

```typescript
import { WebApiService } from '@/app-services/app-web-api-service';

@Component({...})
export class MyComponent {
  constructor(private api: WebApiService) {}

  async loadData() {
    const result = await this.api.post('MyModule/GetList', { filter: 'active' });
    this.items = result.result;
  }

  async downloadReport() {
    const blob = await this.api.postBlob('MyModule/Export', { id: 123 });
    // ... handle blob
  }
}
```

---

## 2. Authentication — AuthService

**File:** `auth.service.ts`  
**Injection token:** `AuthService`  
**Provided in:** `root`

### Purpose

Manages the entire authentication lifecycle:
- Login via `signIn()` → calls `Login/ValidateLogin`.
- Token storage in `localStorage` under key `accessToken`.
- Automatic token renewal every 20 minutes via `setInterval`.
- Session time-out detection — if no API call was made in 20+ minutes, shows login popup.
- Stores full user data (including menu tree) in `localStorage` under key `LUser`.
- Exposes reactive `authenticated` and `activateLogin` signals.

### Key Members

| Member | Type | Description |
|---|---|---|
| `accessToken` | getter/setter | Reads/writes `localStorage['accessToken']` |
| `authenticated` | `signal<boolean>` | Reactive auth state — `true` when token exists |
| `activateLogin` | `signal<boolean>` | Signal to show/hide a popup login dialog |
| `attemptedUrl` | `string` | URL the user tried to visit before being redirected to login |
| `attemptedState` | `any` | Router state extras from the attempted navigation |

### Methods

| Method | Description |
|---|---|
| `signIn(userInput)` | Calls `Login/ValidateLogin`. On success, calls `afterLogin()` and returns `{ status, message, returnUrl, returnState }`. |
| `afterLogin(userData)` | Stores token, starts renewal timer, loads LOV master, loads user role-based menu, sets `authenticated = true`. |
| `signOut()` | Clears all `localStorage`, sets `authenticated = false`, navigates to `/`. |
| `loginPop(config)` | Shows/hides login popup. When `true`, clears token and sets `authenticated = false`. |
| `checkAuthentication()` | Returns `false` and triggers login popup if no token exists. Otherwise returns `true`. |
| `getNewToken()` | Calls `Login/renewToken`, updates stored token, resets renewal timer. On failure, shows login popup. |
| `renewTokenTimer()` | Starts a 20-minute interval that calls `checkLastApiAndRenewToken()`. |
| `checkLastApiAndRenewToken()` | If last API activity was ≤20 min ago → renews token. Otherwise → shows login popup. |
| `setAppContext(userData, loadFromDB)` | Fetches user role-based menu via `Login/userRoleBasedMenu`, stores full user object in `LUser`. |
| `previousLoginClear(clear)` | Placeholder — currently a no-op. |

### Getters

| Getter | Description |
|---|---|
| `isInternalUser` | Returns `true` if `LUser.ctx === 'I'`, otherwise `false`. |

### Usage Example

```typescript
import { AuthService } from '@/app-services/auth.service';

@Component({...})
export class LoginComponent {
  constructor(private auth: AuthService) {}

  async login(username: string, password: string) {
    const res = await this.auth.signIn({ userName: username, password });
    if (res.status) {
      // Navigate to attemptedUrl or default home
      this.router.navigateByUrl(res.returnUrl || '/dashboard');
    } else {
      this.error = res.message;
    }
  }

  logout() {
    this.auth.signOut();
  }
}
```

> **Note:** The `signIn` method requires the response to have `response.status == 'SUCCESS'` and `response.result` to proceed with `afterLogin()`. Adjust your API contract accordingly.

---

## 3. HTTP Interceptor — AuthInterceptor

**File:** `auth.interceptor.ts`  
**Injection token:** `AuthInterceptor` (class, not providedIn root — register in module)

### Purpose

- Attaches `Authorization: Bearer <token>` header to every outgoing HTTP request.
- Records last API call timestamp via `ApiActivityHelper.updateLastApiTime()`.
- Catches HTTP 401 errors (intended to trigger relogin — currently commented out).
- Skips interception for a hardcoded list of URLs (login, reset password, etc.).

### Skip List

Requests whose URL contains any of these are **not** intercepted:

- `/Login/ValidateLogin`
- `/Login/resetPassword`
- `Login/generatePassword`
- `assets/i18n/en.json`

### Registration (app.module.ts)

```typescript
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthInterceptor } from '@/app-services/auth.interceptor';

providers: [
  {
    provide: HTTP_INTERCEPTORS,
    useClass: AuthInterceptor,
    multi: true,
  },
]
```

---

## 4. User Permissions — AppUserAuthorizationService

**File:** `app-user-authorization.service.ts`  
**Injection token:** `AppUserAuthorizationService`  
**Provided in:** `root`

### Purpose

Reads the user's menu structure from `LUser` (set by `AuthService.afterLogin`) and builds a flat permission map keyed by `subMenuCode` with `{ allowDelete, allowEdit }` booleans.

### Reactive API

```typescript
readonly permissions = signal<Record<string, { allowDelete: boolean; allowEdit: boolean }>>({});
```

### Methods

| Method | Description |
|---|---|
| `resetPermissions()` | Clears `LUserPermissions` from localStorage and resets the signal to `{}`. |

### How permissions are built

The service looks at three arrays inside `LUser.MenuList`:

1. `appModules` → `mainMenus` → `subMenus`
2. `appTabAccessList` → `mainMenus` → `subMenus`
3. `appDataAccessList` → `mainMenus` → `subMenus`

Each `subMenu` with `.allowDelete === 'Y'` or `.allowEdit === 'Y'` is added to the map.

The result is cached in `localStorage` under key `LUserPermissions` to avoid re-parsing on every injection.

### Usage Example

```typescript
import { AppUserAuthorizationService } from '@/app-services/app-user-authorization.service';

@Component({...})
export class MyComponent {
  constructor(private auth: AppUserAuthorizationService) {}

  get canEdit(): boolean {
    return this.auth.permissions()['MY_MODULE_CODE']?.allowEdit ?? false;
  }

  get canDelete(): boolean {
    return this.auth.permissions()['MY_MODULE_CODE']?.allowDelete ?? false;
  }
}
```

---

## 5. List of Values — AppLovService

**File:** `app-lov.service.ts`  
**Injection token:** `AppLovService`  
**Provided in:** `root`

### Purpose

Fetches, caches, and queries LOV (List of Values) / dropdown master data. The full list is fetched once from `Frmwk/fetchLovs` and stored in `localStorage` under key `appLovMaster`.

### Methods

| Method | Description |
|---|---|
| `setLovInLocal()` | POSTs `{ active: 'Y' }` to `Frmwk/fetchLovs`, stores result in `localStorage['appLovMaster']` and in-memory `LovList`. |
| `clearLovInLocal()` | Removes `appLovMaster` from localStorage and clears in-memory list. |
| `getLovByGrpCode(grpList: string[])` | Returns object keyed by group name, each containing an array of LOV items sorted by `dispOrder`. Auto-loads from localStorage or re-fetches if empty. |
| `getLovItemDescription(group, value, property?)` | Returns the display text (or specified property) for a single code within a group. Reads from localStorage directly. |

### LOV item shape

```typescript
interface LovItem {
  group: string;
  text: string;
  value: string;
  active: string;
  dispOrder: number;
  keyType: string;
}
```

### Usage Example

```typescript
import { AppLovService } from '@/app-services/app-lov.service';

@Component({...})
export class MyComponent {
  companyTypes: any[] = [];

  constructor(private lov: AppLovService) {}

  async ngOnInit() {
    const result = await this.lov.getLovByGrpCode(['COMPANY_TYPE', 'STATUS_TYPE']);
    this.companyTypes = result['COMPANY_TYPE'] || [];
  }
}
```

---

## 6. System Settings — AppSystemsettingService

**File:** `app-systemsetting-service.ts`  
**Injection token:** `AppSystemsettingService`  
**Provided in:** `root`

### Purpose

Fetches and caches system configuration key-value pairs. Similar pattern to `AppLovService` — makes one API call to `Frmwk/configMasterList`, stores result in `localStorage['SystemSetting']`.

### Methods

| Method | Description |
|---|---|
| `setSystemsettingInLocal()` | POSTs `{ active: 'Y' }` to `Frmwk/configMasterList`, stores result in localStorage and in-memory. |
| `getSystemsetting(keyNameList: string[])` | Returns object keyed by `keyName`, each containing an array of matching setting items. Auto-loads from cache or re-fetches. |

### Setting item shape

```typescript
interface SystemSetting {
  keyName: string;
  keyValue: string;
  keyType: string;
  systemModule: string;
  active: string;
}
```

### Usage Example

```typescript
import { AppSystemsettingService } from '@/app-services/app-systemsetting.service';

@Component({...})
export class MyComponent {
  constructor(private settings: AppSystemsettingService) {}

  async ngOnInit() {
    const result = await this.settings.getSystemsetting(['MAX_UPLOAD_SIZE', 'DEFAULT_CURRENCY']);
    const maxUpload = result['MAX_UPLOAD_SIZE']?.[0]?.keyValue;
  }
}
```

---

## 7. Navigation Tracker — NavigationService

**File:** `app-navigation-tracker.ts`  
**Injection token:** `NavigationService`  
**Provided in:** `root`

### Purpose

Listens to Angular router `NavigationEnd` events and keeps track of the last successfully navigated URL.

### Methods

| Method | Description |
|---|---|
| `getPreviousUrl()` | Returns the URL of the previous successful navigation, or `null` if none. |

### Usage Example

```typescript
import { NavigationService } from '@/app-services/app-navigation-tracker';

@Component({...})
export class BackButtonComponent {
  constructor(private nav: NavigationService, private router: Router) {}

  goBack() {
    const prev = this.nav.getPreviousUrl();
    if (prev) this.router.navigateByUrl(prev);
  }
}
```

---

## 8. File Download — FileDownloadService

**File:** `file-download.service.ts`  
**Injection token:** `FileDownloadService`  
**Provided in:** `root`

### Purpose

Triggers a browser file download from a base64-encoded string. Convert to Blob, create an object URL, programmatically click a hidden anchor, then clean up.

### Methods

| Method | Description |
|---|---|
| `downloadBase64File(base64Data, fileName, contentType?)` | Decodes base64 → Blob → creates download link → triggers download → revokes object URL. `contentType` defaults to `'application/octet-stream'`. |

### Usage Example

```typescript
import { FileDownloadService } from '@/app-services/file-download.service';

@Component({...})
export class MyComponent {
  constructor(private downloader: FileDownloadService) {}

  onDownload(base64: string, name: string) {
    this.downloader.downloadBase64File(base64, name, 'application/pdf');
  }
}
```

---

## 9. Plan Type State — PlanTypeService

**File:** `plan-type.service.ts`  
**Injection token:** `PlanTypeService`  
**Provided in:** `root`

### Purpose

Simple shared state for the currently selected "plan type" string. Uses a `BehaviorSubject` so subscribers get the latest value immediately.

### API

| Member | Type | Description |
|---|---|---|
| `planType$` | `Observable<string>` | Subscribe to get reactive plan type changes. |
| `setPlanType(plan)` | Method | Push a new plan type value. |
| `getPlanType()` | Method | Get current value synchronously (non-reactive). |

### Usage Example

```typescript
import { PlanTypeService } from '@/app-services/plan-type.service';

// Component A — sets the plan type
this.planType.setPlanType('ANNUAL');

// Component B — reacts to changes
this.planType.planType$.subscribe(type => {
  console.log('Plan changed to:', type);
});
```

---

## 10. API Activity Helper — ApiActivityHelper

**File:** `activity-timer.helper.ts`  
**Not injectable** — static class, used directly.

### Purpose

Records and retrieves the timestamp of the last API call. Used by `AuthInterceptor` (on every request) and `AuthService` (to decide whether to renew token or show login popup).

### Methods

| Method | Description |
|---|---|
| `updateLastApiTime()` | Stores current ISO timestamp in `localStorage['LATime']`. |
| `getLastApiTime()` | Returns `Date` or `null` if missing or invalid. |

### Usage

```typescript
import { ApiActivityHelper } from '@/app-services/activity-timer.helper';

// Record activity
ApiActivityHelper.updateLastApiTime();

// Check last activity
const last = ApiActivityHelper.getLastApiTime();
```

---

## 11. Data Models — app-model.ts

**File:** `app-model.ts`

### LOVMaster

```typescript
class LOVMaster {
  group: string = '';
  text: string = '';
  value: string = '';
  active: string = '';
  dispOrder: number = 0;
  keyType: string = '';
}
```

Used as the request payload for `Frmwk/fetchLovs` and as the shape of each LOV item.

### SystemSetting

```typescript
class SystemSetting {
  keyName: string = '';
  keyValue: string = '';
  keyType: string = '';
  systemModule: string = '';
  active: string = '';
}
```

Used as the request payload for `Frmwk/configMasterList` and as the shape of each setting item.

---

## 12. Route Guards

All guards are functional (`CanActivateFn` / `CanMatchFn`) — not class-based.

| Guard | File | Type | Logic |
|---|---|---|---|
| **authGuard** | `guards/auth.guard.ts` | `CanMatchFn` | Calls `auth.checkAuthentication()`. If false, stores `attemptedUrl` + `attemptedState` and blocks navigation. |
| **authChildGuard** | `guards/auth-child.guard.ts` | `CanActivateChildFn` | Checks `auth.accessToken` existence. If missing, redirects to `/login`. |
| **authLoadGuard** | `guards/auth-load.guard.ts` | `CanMatchFn` | Same as `authGuard` but for lazy-loaded modules. Stores the full URL segment as `attemptedUrl`. |
| **noAuthGuard** | `guards/no-auth.guard.ts` | `CanActivateFn` | If token exists → blocks navigation (for login/register pages). |
| **roleGuard** | `guards/role.guard.ts` | `CanActivateFn` | Reads `route.data['role']` — currently a stub that always redirects to `/unauthorized`. Needs actual role-check implementation. |

### Route configuration example

```typescript
const routes: Routes = [
  {
    path: 'dashboard',
    canMatch: [authGuard],               // blocks unauthenticated users
    canActivateChild: [authChildGuard],  // protects child routes
    loadChildren: () => import('./dashboard/dashboard.module').then(m => m.DashboardModule),
  },
  {
    path: 'login',
    canActivate: [noAuthGuard],          // redirects if already logged in
    component: LoginComponent,
  },
];
```

---

## 13. Pipes

### customDate — `pipes/custom-date.pipe.ts`

| Attribute | Value |
|---|---|
| Name | `customDate` |
| Standalone | No — declared in module |
| Transform | `value: any` → `string \| null` |
| Format | `dd MMM yyyy HH:mm` (e.g. `12 Jun 2026 14:30`) |

```html
<span>{{ someDate | customDate }}</span>
```

### lov (DisplayLovText) — `pipes/display-lov-text.pipe.ts`

| Attribute | Value |
|---|---|
| Name | `lov` |
| Standalone | **Yes** |
| Transform | `values: string \| string[]`, `groups: string[]` → `string` |

Reads `appLovMaster` from localStorage and translates value codes to display text.

```html
<!-- Single value, single group -->
{{ 'PVT' | lov:['COMPANY_TYPE'] }}

<!-- Single value, multiple groups (first match wins) -->
{{ 'PVT' | lov:['COMPANY_TYPE','STATUS_TYPE'] }}

<!-- Multiple values, single group -->
{{ ['PVT','LLP'] | lov:['COMPANY_TYPE'] }}

<!-- Multiple values, multiple groups (index-based matching) -->
{{ ['PVT','ABC'] | lov:['COMPANY_TYPE','STATUS_TYPE'] }}
```

> **Important:** This pipe is `standalone: true`. In a module using it, add `DisplayLovText` to `imports` (Angular 15+). In standalone components, add it directly to `imports`.

---

## 14. Dependency Map

```
AuthService
  └─ WebApiService
  └─ AppLovService
  └─ ApiActivityHelper (static)

AuthInterceptor
  └─ ApiActivityHelper (static)

AppLovService
  └─ WebApiService

AppSystemsettingService
  └─ WebApiService

AppUserAuthorizationService
  └─ (none — reads localStorage only)

NavigationService
  └─ Angular Router

Guards (all)
  └─ AuthService
  └─ Router
  └─ NavigationService (authGuard only)

display-lov-text pipe
  └─ localStorage (no DI)

FileDownloadService
  └─ (none — pure utility)

PlanTypeService
  └─ (none — simple BehaviorSubject)
```

---

## Quick Start — Adding a New Module

1. **Inject `WebApiService`** for all API calls.
2. **Use `AuthService.signIn/signOut`** for login/logout.
3. **Protect routes** with `authGuard`, `noAuthGuard`, `authChildGuard`, or `authLoadGuard`.
4. **Load dropdown data** via `AppLovService.getLovByGrpCode()`.
5. **Read config values** via `AppSystemsettingService.getSystemsetting()`.
6. **Check edit/delete permissions** via `AppUserAuthorizationService.permissions()`.
7. **Display LOV text in templates** using the `lov` pipe.
8. **Format dates** using the `customDate` pipe.
9. **Share cross-component state** (like selected plan type) via `PlanTypeService`.
10. **Download files** via `FileDownloadService.downloadBase64File()`.
11. **Track previous route** via `NavigationService.getPreviousUrl()`.
