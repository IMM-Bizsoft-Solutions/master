# Angular Routing in This Project — Explained for Beginners

> **Read this if:** You're a fresher joining this project and need to understand how pages, URLs, layouts, guards, and menus work together.  
> **Time to read:** ~20 minutes.  
> **Goal:** By the end, you can trace any URL → component → layout → guard flow confidently.

---

## Table of Contents

1. [What is Routing? (The 30-Second Answer)](#1-what-is-routing-the-30-second-answer)
2. [The Two Types of Route Files](#2-the-two-types-of-route-files)
3. [Visual: The Complete Route Tree](#3-visual-the-complete-route-tree)
4. [Lazy Loading — What and Why](#4-lazy-loading--what-and-why)
5. [Layouts — The Shell Around Pages](#5-layouts--the-shell-around-pages)
6. [Route Guards — Who is Allowed?](#6-route-guards--who-is-allowed)
7. [How the Dynamic Menu Connects to Routes](#7-how-the-dynamic-menu-connects-to-routes)
8. [Route `data` — Passing Info to Components](#8-route-data--passing-info-to-components)
9. [The Complete Navigation Flow (Step by Step)](#9-the-complete-navigation-flow-step-by-step)
10. [What to Learn and in What Order](#10-what-to-learn-and-in-what-order)
11. [Task: Add a New Route (Practice Exercise)](#11-task-add-a-new-route-practice-exercise)
12. [Quick Reference Cheat Sheet](#12-quick-reference-cheat-sheet)

---

## 1. What is Routing? (The 30-Second Answer)

Routing = mapping a **URL** to a **component** (page).

```
User types in browser:
  http://localhost:4200/web/home
         │
         ▼
Angular checks its route table:
  "Is there a path called 'web'?"
    → YES
    → "Is there a child path called 'home'?"
      → YES → render HomeComponent
```

**The route table** is just an array of objects. Each object has:
- `path` — the URL segment
- `component` — what to render
- Optional: `canActivate`, `loadChildren`, `data`, etc.

---

## 2. The Two Types of Route Files

### 2.1 Default (CLI-Generated) File

**File:** `src/app.routes.ts`

This file is **created automatically** by Angular CLI when you run `ng new project-name`.  
It is loaded by `src/app.config.ts` via the line:
```ts
provideRouter(appRoutes, ...)
```

Think of it as the **front door** — Angular reads this file first to understand the URL structure.

```ts
// app.routes.ts (simplified)
export const appRoutes: Routes = [
  { path: '',         redirectTo: 'web/home' },
  { path: 'login',    redirectTo: 'auth/login' },
  { path: 'web',      component: AppLayout, loadChildren: ... },
  { path: 'app',      component: AppLayout, canActivate: [authGuard], loadChildren: ... },
  { path: 'auth',     component: AuthLayout, loadChildren: ... },
  { path: '**',       redirectTo: '/web/notfound' }
];
```

### 2.2 User-Created (Feature) Route Files

These are **hand-written by developers** to organize routes by feature area:

| File | Owner | What it contains |
|---|---|---|
| `src/app/pages/pages.routes.ts` | Developer | Public routes — home, chatbot, pvthome, llphome, notfound |
| `src/app/apps/apps.routes.ts` | Developer | Protected routes — user-role, lov-master, registrations, dashboard |
| `src/app/layout/auth.routes.ts` | Developer | Auth routes — login, signup, payment, forgot-pwd |

**Why split them?**
- So each feature can be **lazy-loaded** (loaded only when needed)
- So the root route file stays small and readable
- So teams can work on different features without merge conflicts

---

## 3. Visual: The Complete Route Tree

```
                    ┌──────────────────────┐
                    │   app.routes.ts       │  ← Root (always loaded)
                    └──────────┬───────────┘
                               │
          ┌────────────────────┼────────────────────┬──────────────────┐
          ▼                    ▼                    ▼                  ▼
    path: ''            path: 'web'           path: 'app'         path: 'auth'
    redirectTo:         component:            component:          component:
    '/web/home'         AppLayout             AppLayout           AuthLayout
                        ┌────────┐           ┌────────┐          ┌──────────┐
                        │ GUARD: │           │ GUARD: │          │ GUARD:   │
                        │ NONE   │           │ auth-  │          │ NONE     │
                        └────────┘           │ Guard  │          └──────────┘
                                              └────────┘
                        │                     │                    │
                        ▼                     ▼                    ▼
                  loadChildren           loadChildren          loadChildren
                        │                     │                    │
                        ▼                     ▼                    ▼
              pages.routes.ts          apps.routes.ts        auth.routes.ts
                        │                     │                    │
                        ▼                     ▼                    ▼
              ┌─────────────────┐   ┌──────────────────┐   ┌────────────────┐
              │ / → Home        │   │ /user-role       │   │ / → AuthLayout │
              │ /home → Home    │   │ /lov-master      │   │ /login         │
              │ /pvthome        │   │ /pvtregistrations│   │ /signup        │
              │ /chatbot        │   │ /dashboard       │   │ /forgot-pwd    │
              │ /error/notfound │   │ /plan-details    │   └────────────────┘
              │ /** → Notfound  │   │ ...and more      │
              └─────────────────┘   └──────────────────┘
```

### What this diagram is telling you:

| URL | What renders | Layout | Login required? |
|---|---|---|---|
| `/web/home` | `HomeComponent` | AppLayout (sidebar + topbar) | ❌ No |
| `/web/pvthome` | `PvtLtdHomeComponent` | AppLayout | ❌ No |
| `/app/user-role` | `UserRoleComponent` | AppLayout | ✅ Yes |
| `/app/pvtregistrations` | `RegistrationListComponent` | AppLayout | ✅ Yes |
| `/auth/login` | `LoginComponent` | AuthLayout (minimal) | ❌ No |
| `/auth/signup` | `SignupComponent` | AuthLayout | ❌ No |
| `/no-such-page` | `Notfound` (via redirect) | AppLayout | ❌ No |

---

## 4. Lazy Loading — What and Why

### The Problem

Without lazy loading, all components for all pages are downloaded at once:

```
app loads → downloads EVERYTHING → user waits 10 seconds
```

This is terrible for performance.

### The Solution

Lazy loading = **"Download only what the user needs right now."**

```ts
// app.routes.ts
{
  path: 'web',
  component: AppLayout,
  loadChildren: () => import('@/pages/pages.routes').then((m) => m.pagesRoutes)
}
```

**Translation:** "When the user visits `/web/*`, only then download the `pages.routes.ts` file and all its components."

### How it works in this project

```
User visits: http://localhost:4200/app/user-role
         │
         ▼
Downloads: app.routes.ts (small — 35 lines)
         │
         ▼
Checks: path 'app' → matches!
         │
         ▼
Runs: authGuard → token exists? YES
         │
         ▼
Downloads: apps.routes.ts + UserRoleComponent + all its imports
         │
         ▼
Renders: UserRoleComponent inside AppLayout
```

**What is NOT downloaded until needed:**
- `pages.routes.ts` + components (until user visits `/web/*`)
- `apps.routes.ts` + components (until user visits `/app/*`)
- `auth.routes.ts` + login/signup (until user visits `/auth/*`)

---

## 5. Layouts — The Shell Around Pages

### What is a layout?

A layout is a component with a `<router-outlet></router-outlet>` inside it.  
The layout provides the **shell** (header, sidebar, footer).  
The `<router-outlet>` is where the **page content** appears.

### This project has 2 layouts:

```
AppLayout (app.layout.ts)
┌──────────────────────────────────────────┐
│  Topbar (logo, user, search)            │
├──────────────┬───────────────────────────┤
│              │                          │
│  Sidebar     │  <router-outlet>         │
│  (Menu)      │  (page content goes here)│
│              │                          │
│              │                          │
├──────────────┴───────────────────────────┤
│  Config button                           │
└──────────────────────────────────────────┘


AuthLayout (app.authlayout.ts)
┌──────────────────────────────────────────┐
│                                          │
│  <router-outlet>                         │
│  (login/signup/payment goes here)        │
│                                          │
│                              [config]    │
└──────────────────────────────────────────┘
```

### Why share AppLayout for both `/web` and `/app`?

Because **both public pages and authenticated pages need the same shell** (topbar, sidebar, search).  
The **menu content changes** though — that's handled separately (see section 7).

### Why have a separate AuthLayout?

Login/signup pages should NOT show the sidebar or topbar.  
They're full-screen, focused experiences — just a form in the middle of the page.

### How the layout + page work together

```
URL: /web/pvthome
         │
         ▼
Angular renders: AppLayout (the shell)
         │
AppLayout template has:  <router-outlet></router-outlet>
         │
         ▼
Router checks: inside /web/*, the path is 'pvthome'
         │
         ▼
Renders: PvtLtdHomeComponent inside that <router-outlet>

Final screen:
┌──────────────────────────────────────────┐
│  Topbar                                  │
├──────────────┬───────────────────────────┤
│  Sidebar     │  PvtLtdHomeComponent      │
│  (menu)      │  (the actual page)        │
└──────────────┴───────────────────────────┘
```

---

## 6. Route Guards — Who is Allowed?

### What is a guard?

A guard is a **checkpoint** that runs before Angular loads a route.  
It returns `true` (allow) or `false` (block).

### In this project

| Guard | File | Where it's used | What it does |
|---|---|---|---|
| `authGuard` | `guards/auth.guard.ts` | `/app/*` routes | Checks if user has a token. If not, blocks navigation and saves the URL for redirect after login. |
| `authLoadGuard` | `guards/auth-load.guard.ts` | ❌ Not used | Same as authGuard but uses `CanMatchFn` pattern |
| `authChildGuard` | `guards/auth-child.guard.ts` | ❌ Not used | Protects child routes specifically |
| `noAuthGuard` | `guards/no-auth.guard.ts` | ❌ Not used | Blocks logged-in users from login page |
| `roleGuard` | `guards/role.guard.ts` | ❌ Not used | Checks user role (admin vs normal) |

### Only `authGuard` is actually wired

```ts
// app.routes.ts — line 25
{
  path: 'app',
  component: AppLayout,
  canActivate: [authGuard],      // ← this line!
  loadChildren: () => import(...)
}
```

### How authGuard works (step by step)

```ts
export const authGuard: CanMatchFn = (route, segments) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.checkAuthentication()) {   // Does token exist?
    return true;                        // YES → allow navigation
  } else {
    auth.attemptedUrl = segments.url;  // NO → save the URL they tried to visit
    return false;                       // Block navigation
  }
};
```

Then after login:
```ts
// AuthService.signIn()
const res = await this.signIn(userInput);
if (res.status) {
  // Redirect to where they originally tried to go
  this.router.navigateByUrl(res.returnUrl || '/dashboard');
}
```

### Why `CanMatchFn` instead of `CanActivateFn`?

| Guard Type | When it runs | Problem |
|---|---|---|
| `CanActivate` | After route is matched, before component loads | The lazy chunk is already downloaded (wasted bandwidth) |
| `CanMatch` | **Before** route is matched | The lazy chunk is NEVER downloaded if guard fails |

**`CanMatch` is better for lazy-loaded routes** because it prevents downloading the entire feature module if the user isn't allowed.

---

## 7. How the Dynamic Menu Connects to Routes

This is one of the most important concepts to understand in this project.

### Step 1: Login Fetches Menu Data

When a user logs in, `AuthService.afterLogin()` calls:
```
GET /Login/userRoleBasedMenu
```

The API returns data like this:

```json
{
  "appModules": [
    {
      "moduleName": "Master",
      "mainMenus": [
        {
          "mainMenuName": "User Management",
          "mainMenuIcon": "pi pi-users",
          "subMenus": [
            {
              "subMenuName": "User Role",
              "subMenuIcon": "pi pi-shield",
              "screenUrl": "app/user-role",       ← KEY FIELD
              "allowEdit": "Y",
              "allowDelete": "N"
            }
          ]
        }
      ]
    }
  ]
}
```

This entire object is stored in `localStorage` under the key **`LUser`**.

### Step 2: Menu Component Reads the Data

`AppMenu.customMenu()` reads `LUser.MenuList.appModules`:

```ts
private customMenu() {
  const modules = JSON.parse(localStorage.getItem('LUser')).MenuList.appModules;
  
  modules.forEach(module => {
    // Create menu items with routerLink: ['/' + sub.screenUrl]
    // Example: ['/app/user-role']
  });
}
```

### Step 3: User Clicks Menu Item

User clicks "User Role" in the sidebar.  
Angular navigates to `/app/user-role`.

### Step 4: Router Must Have Matching Path

```ts
// apps.routes.ts
{ path: 'user-role', component: UserRoleComponent }  // ← must exist!
```

**If this path doesn't exist in `apps.routes.ts`**, the menu item leads to a blank page or 404.

### The Contract

```
Backend returns screenUrl: "app/user-role"
                                      │
                                      ▼
Menu creates routerLink: ['/app/user-role']
                                      │
                                      ▼
Angular navigates to: /app/user-role
                                      │
                                      ▼
apps.routes.ts must have: path: 'user-role'
```

**The developer and backend team must agree on these URLs.**  
If backend changes `screenUrl` without telling the frontend team → broken navigation.

---

## 8. Route `data` — Passing Info to Components

### The problem

You have 4 registration types: PVT, LLP, OPC, NGO.  
Each needs the same UI but a slightly different API call.  
Do you create 4 separate components?

### The solution: one component + route data

```ts
// apps.routes.ts
{ path:'pvtregistrations', data: {screenCode: "MNU_PVT_REGISTRATION"}, component: RegistrationListComponent },
{ path:'llpregistrations', data: {screenCode: "MNU_LLP_REGISTRATION"}, component: RegistrationListComponent },
{ path:'opcregistrations', data: {screenCode: "MNU_OPC_REGISTRATION"}, component: RegistrationListComponent },
{ path:'ngoregistrations', data: {screenCode: "MNU_NGO_REGISTRATION"}, component: RegistrationListComponent },
```

### How the component reads the data

```ts
import { ActivatedRoute } from '@angular/router';

@Component({...})
export class RegistrationListComponent {
  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    // Read the screenCode from the route's data
    const screenCode = this.route.snapshot.data['screenCode'];
    // "MNU_PVT_REGISTRATION" or "MNU_LLP_REGISTRATION" etc.
    
    // Use it in API call
    this.api.post('Registration/GetList', { screenCode });
  }
}
```

### Why this pattern is powerful

- **One component** handles 4 route paths
- Adding a 5th registration type = add 1 route + 1 backend entry. No new component needed.
- **Less code, less bugs, easier maintenance.**

---

## 9. The Complete Navigation Flow (Step by Step)

Let's trace what happens when a user clicks "User Role" in the sidebar:

```
1. User clicks "User Role" in sidebar menu
         │
         ▼
2. Menu item has: routerLink="/app/user-role"
         │
         ▼
3. Angular Router sees URL change to /app/user-role
         │
         ▼
4. Router opens app.routes.ts
         │
         ▼
5. It checks each root path:
   ├── path: ''          → doesn't match
   ├── path: 'login'     → doesn't match
   ├── path: 'web'       → doesn't match
   ├── path: 'app'       → MATCHES!
   │      │
   │      ▼
   │ 6. AuthGuard fires (CanMatchFn)
   │      │
   │      ├── Token exists? → YES → continue
   │      │
   │      ▼
   │ 7. Angular lazy-loads apps.routes.ts
   │      │
   │      ▼
   │ 8. Angular matches 'user-role' inside apps.routes.ts
   │      │
   │      ▼
   │ 9. Angular checks: does this path need any guard?
   │    → No guard on this path → continue
   │      │
   │      ▼
   │ 10. Angular renders AppLayout (shell)
   │      │
   │      ▼
   │ 11. Inside AppLayout, <router-outlet> renders UserRoleComponent
   │      │
   │      ▼
   │ 12. User sees the User Role page
   │
   └── path: 'auth'      → no match
       path: '**'        → not reached (already matched)
```

### What if the user is NOT logged in?

```
Step 6 changes:
   │ 6. AuthGuard fires (CanMatchFn)
   │      │
   │      ├── Token exists? → NO
   │      │
   │      ▼
   │ 7. Instead of loading the page:
   │    • saves the URL (attemptedUrl = "app/user-role")
   │    • blocks navigation
   │    • AuthService.activateLogin = true (shows login popup)
   │
   │ 8. User logs in via popup
   │      │
   │      ▼
   │ 9. AuthService.signIn() succeeds
   │      │
   │      ▼
   │ 10. Redirects to attemptedUrl = "/app/user-role"
   │      │
   │      ▼
   │ 11. Now token exists → guard allows → page loads
```

---

## 10. What to Learn and in What Order

### Week 1 — Foundation

| Topic | Where to look | What to do |
|---|---|---|
| **What is a component?** | Any `*.component.ts` file | Read the template, class, and styles |
| **What is a route?** | `app.routes.ts` | Read all 35 lines. Know every path. |
| **How do layouts work?** | `app.layout.ts` + `app.layout.html` | Find `<router-outlet>` in the template |
| **Router outlet** | Every `.html` file with `<router-outlet>` | This is where pages render |

**Exercise:** Open `app.routes.ts`, pick any path, and trace it to its component. Do this for 5 different paths.

### Week 2 — Core Patterns

| Topic | Where to look | What to do |
|---|---|---|
| **Lazy loading** | `app.routes.ts` lines 20, 26, 32 | Notice `loadChildren: () => import(...)` |
| **Route guards** | `guards/auth.guard.ts` | Read the guard logic. Then see it wired in `app.routes.ts:25` |
| **Dynamic menu** | `app.menu.ts` | Read `customMenu()` method. Notice how `screenUrl` becomes `routerLink` |
| **Route data** | `apps.routes.ts` lines 32-35 | Notice `data: {screenCode: ...}` pattern |

**Exercise:** Read `apps.routes.ts`. Pick a route with `data` and find the component that reads it.

### Week 3 — Deeper Understanding

| Topic | Where to look | What to do |
|---|---|---|
| **Auth flow (full cycle)** | `auth.service.ts` → `auth.interceptor.ts` → `auth.guard.ts` | Trace how login → token → API call → guard all connect |
| **Signals** (`signal()`) | `auth.service.ts` `authenticated` signal | See how `AppMenu` reacts to it via `effect()` |
| **Pipes** | `pipes/display-lov-text.pipe.ts` | Understand how templates transform data |
| **Route params vs data** | `apps.routes.ts` | Understand the difference between `:id` params and `data` |

---

## 11. Task: Add a New Route (Practice Exercise)

Walk through this mentally to test your understanding:

### Goal
Add a new page at `/app/audit-trail` that shows audit log data.

### Step 1 — Create the component
Create a component or just find an existing simple one to reuse mentally.

### Step 2 — Add the route
In `apps.routes.ts`:
```ts
{ path: 'audit-trail', component: AuditTrailComponent }
```

### Step 3 — Add to menu
The backend team must add a subMenu with:
```json
{
  "subMenuName": "Audit Trail",
  "subMenuIcon": "pi pi-history",
  "screenUrl": "app/audit-trail"
}
```

### Step 4 — Test
- Login → menu should show "Audit Trail"
- Click it → navigates to `/app/audit-trail`
- `AuditTrailComponent` renders inside AppLayout

**Questions to ask yourself:**
- Which layout renders around my new page?
- Is the guard checking for login?
- Why does it automatically appear in the menu?
- What happens if I type `/app/audit-trail` directly in the URL?

---

## 12. Quick Reference Cheat Sheet

### Route Configuration Structure

```ts
// A single route object can have:
{
  path: 'dashboard',          // URL segment
  component: DashboardComponent,  // What to render
  canActivate: [authGuard],   // Guards (checkpoints)
  data: { role: 'admin' },    // Metadata passed to component
  children: [ ... ],          // Child routes
  loadChildren: () => import(...)  // Lazy load (alternative to children)
}
```

### File Locations

| File | What it defines |
|---|---|
| `src/app.routes.ts` | Root routes (entry point) |
| `src/app/pages/pages.routes.ts` | Public pages under `/web/*` |
| `src/app/apps/apps.routes.ts` | Protected pages under `/app/*` |
| `src/app/layout/auth.routes.ts` | Auth pages under `/auth/*` |

### URL → File Mapping

| URL starts with | Route file that handles it | Layout |
|---|---|---|
| `/web/*` | `pages.routes.ts` | AppLayout |
| `/app/*` | `apps.routes.ts` | AppLayout |
| `/auth/*` | `auth.routes.ts` | AuthLayout |

### Guard → Route Mapping

| Guard | Type | Wired to |
|---|---|---|
| `authGuard` | `CanMatchFn` | `/app/*` (line 25 of app.routes.ts) |
| `authLoadGuard` | `CanMatchFn` | Not wired |
| `authChildGuard` | `CanActivateChildFn` | Not wired |
| `noAuthGuard` | `CanActivateFn` | Not wired |
| `roleGuard` | `CanActivateFn` | Not wired |

### Key Files to Read

| File | Priority | Lines to focus on |
|---|---|---|
| `app.routes.ts` | 🔴 Must-read | All 35 lines |
| `apps.routes.ts` | 🔴 Must-read | All 37 lines |
| `auth.guard.ts` | 🟡 Important | All 27 lines |
| `app.menu.ts` | 🟡 Important | Lines 77-110 (customMenu) |
| `auth.service.ts` | 🟡 Important | Lines 40-76 (signIn/afterLogin) |
| `app.config.ts` | 🟢 Nice-to-know | Lines 78-101 (providers) |

### Common Confusions (Avoid These)

| Confusion | Reality |
|---|---|
| "`app.routes.ts` is in the app folder" | ❌ No — it's at `src/app.routes.ts` (root of `src/`) |
| "Feature routes are NgModules" | ❌ No — they're just `Routes` arrays, not modules |
| "All guards are used" | ❌ No — only `authGuard` is wired |
| "Login is only a route" | ❌ No — login is also a popup overlay in `AppComponent` |
| "The menu is hardcoded" | ❌ No — it comes from the backend API after login |

---

## Summary

```
app.routes.ts  ───────►  Defines the 4 major URL groups
    │
    ├── /web/*     ──►  Public pages (no login needed)
    ├── /app/*     ──►  Protected pages (authGuard checks token)
    ├── /auth/*    ──►  Login/signup (minimal layout)
    └── /**        ──►  404 / Notfound
                            
Each group:
    │
    ├── Uses a layout  ──►  AppLayout or AuthLayout
    ├── Lazy loads     ──►  Only download code when needed
    └── Renders component  ──►  Inside <router-outlet>
```

**You now understand how every page in this app is connected from URL → layout → guard → component.**

---

> **Next steps:** Open the actual files and read them alongside this guide. The code is the real teacher — this doc just gives you the map. If something still doesn't click, pick one concept and ask. We'll go deeper.
