# Sakai-ng Setup & Fix Guide
> **Template Version:** sakai-ng v21 (Angular 21 + PrimeNG 21)  
> **Date:** April 2026  
> **Problem:** Downloaded from GitHub zip — not working properly

---

## 🔴 ROOT CAUSE — Why Your Zip Doesn't Work

The **#1 reason** this template breaks when downloaded as a ZIP:

```
sakai-ng-master/
└── src/
    └── assets/   ← THIS FOLDER IS EMPTY IN THE ZIP ❌
```

Looking at `.gitmodules` file inside your zip:
```
[submodule "src/assets"]
    path = src/assets
    url = https://github.com/cetincakiroglu/sakai-assets
```

**`src/assets` is a Git Submodule** — a separate GitHub repository linked inside the main repo.  
When you download a ZIP from GitHub, **submodules are NOT included**. They come as empty folders.

But `angular.json` expects these two files to exist:
```json
"styles": [
    "src/assets/styles.scss",   ← MISSING ❌
    "src/assets/tailwind.css"   ← MISSING ❌
]
```

So when you run `ng serve`, it crashes immediately because these files don't exist.

---

## ✅ THE CORRECT WAY — Clone with Submodules

**Never use ZIP for this project. Always use Git clone:**

```bash
# Method 1 — Clone everything at once (recommended)
git clone --recurse-submodules https://github.com/primefaces/sakai-ng.git

# Method 2 — If you already cloned without submodules
git clone https://github.com/primefaces/sakai-ng.git
cd sakai-ng
git submodule update --init --recursive
```

After cloning, verify the assets folder is NOT empty:
```bash
ls src/assets/
# You should see: styles.scss, tailwind.css, layout/ folder, etc.
```

---

## 📦 Full Setup Steps (After Correct Clone)

```bash
# Step 1: Clone with submodules
git clone --recurse-submodules https://github.com/primefaces/sakai-ng.git
cd sakai-ng

# Step 2: Check your Node.js version — Angular 21 needs Node 20+
node -v   # Must be v20.x or v22.x

# If Node version is wrong, use nvm to switch:
nvm install 20
nvm use 20

# Step 3: Install dependencies
npm install

# Step 4: Run
ng serve
# Open http://localhost:4200
```

---

## ⚠️ Version Requirements — READ THIS CAREFULLY

This template is **Angular 21** — it uses very new features. Your machine must meet these requirements:

| Tool | Required Version | How to Check |
|---|---|---|
| Node.js | **v20.x or v22.x** | `node -v` |
| npm | **v9+ or v10+** | `npm -v` |
| Angular CLI | **v21** | `ng version` |
| TypeScript | **5.9.x** (auto-installed) | — |

### Install/Update Angular CLI to v21:
```bash
# Uninstall old version
npm uninstall -g @angular/cli

# Install v21
npm install -g @angular/cli@21

# Verify
ng version
```

---

## 🆚 Sakai v21 vs Your CAAiWeb — Big Differences

This is very important! The sakai-ng template you downloaded (v21) is **completely different** from the layout used in your CAAiWeb project. Here's the comparison:

| Feature | sakai-ng-master (v21) | Your CAAiWeb |
|---|---|---|
| Angular version | Angular **21** | Angular ~17/18 |
| PrimeNG version | PrimeNG **21** | PrimeNG ~17 |
| Theming system | `@primeuix/themes` (Aura preset) | Old `primeng/config` |
| Tailwind version | **Tailwind v4** | Tailwind v3 |
| Tailwind config | `@tailwindcss/postcss` | `tailwind.config.js` |
| CSS approach | CSS Variables + Tailwind | SCSS + PrimeFlex |
| Change detection | `provideZonelessChangeDetection()` | Zone.js |
| Components style | Standalone (no NgModule) | NgModule based |
| Path alias | `@/*` → `src/*` | `@/` → `src/` |
| Assets | Git **submodule** | Included in repo |

> **My recommendation:** Since your CAAiWeb already works on an older Sakai version, **don't mix the two**. Use CAAiWeb's layout as your base template for new pages — it's already set up correctly for your team's stack.

---

## 📁 Project Structure of sakai-ng v21

Understanding the folder layout:

```
sakai-ng/
├── src/
│   ├── main.ts                          ← bootstrap (no AppModule!)
│   ├── app.component.ts                 ← just <router-outlet>
│   ├── app.config.ts                    ← providers (replaces AppModule)
│   ├── app.routes.ts                    ← root routes
│   │
│   ├── app/
│   │   ├── layout/
│   │   │   ├── component/
│   │   │   │   ├── app.layout.ts        ← layout shell (sidebar + topbar + router-outlet)
│   │   │   │   ├── app.topbar.ts        ← top navigation bar
│   │   │   │   ├── app.sidebar.ts       ← left sidebar
│   │   │   │   ├── app.menu.ts          ← sidebar menu items (EDIT THIS for your nav)
│   │   │   │   ├── app.menuitem.ts      ← single menu item logic
│   │   │   │   ├── app.footer.ts        ← footer
│   │   │   │   └── app.configurator.ts  ← theme switcher panel
│   │   │   └── service/
│   │   │       └── layout.service.ts    ← sidebar state management
│   │   │
│   │   └── pages/
│   │       ├── dashboard/               ← example dashboard page
│   │       ├── empty/                   ← TEMPLATE for new pages ← START HERE
│   │       ├── crud/                    ← example CRUD with p-table
│   │       ├── auth/                    ← login, error, access pages
│   │       └── uikit/                   ← all PrimeNG component demos
│   │
│   └── assets/                          ← Git submodule (styles live here)
│       ├── styles.scss                  ← main stylesheet
│       ├── tailwind.css                 ← tailwind entry
│       └── layout/                      ← all layout SCSS files
│
├── angular.json
├── package.json
├── tsconfig.json
└── .postcssrc.json                      ← Tailwind v4 PostCSS config
```

---

## 🔧 How the App Bootstraps (No AppModule!)

This is Angular 21 **standalone** style — no `app.module.ts`:

```typescript
// src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app.component';
import { appConfig } from './app.config';

bootstrapApplication(AppComponent, appConfig);
```

```typescript
// src/app.config.ts — this replaces AppModule providers
export const appConfig: ApplicationConfig = {
    providers: [
        provideRouter(appRoutes, ...),
        provideHttpClient(withFetch()),
        provideZonelessChangeDetection(),   // ← no Zone.js! uses signals
        providePrimeNG({
            theme: {
                preset: Aura,              // ← PrimeNG Aura theme
                options: { darkModeSelector: '.app-dark' }
            }
        })
    ]
};
```

---

## 🟢 How to Add Your Own Page (Step-by-Step)

### Step 1: Create the component file
```bash
# Inside the sakai-ng folder
ng generate component app/pages/user-master --standalone --flat
```

Or manually create: `src/app/pages/user-master/user-master.component.ts`

```typescript
// src/app/pages/user-master/user-master.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';

@Component({
    selector: 'app-user-master',
    standalone: true,                           // ← MUST be standalone in v21
    imports: [
        CommonModule, TableModule, ButtonModule,
        InputTextModule, IconFieldModule, InputIconModule
    ],
    template: `
        <div class="card">
            <div class="flex justify-between items-center mb-4">
                <div class="font-semibold text-xl">User Manager</div>
                <p-button label="+ Add User" icon="pi pi-plus" (onClick)="addUser()" />
            </div>

            <p-table
                #dt
                [value]="users"
                dataKey="id"
                [rows]="10"
                [rowHover]="true"
                [showGridlines]="true"
                [paginator]="true"
            >
                <ng-template pTemplate="caption">
                    <div class="flex justify-between items-center">
                        <button pButton label="Clear"
                            class="p-button-outlined"
                            icon="pi pi-filter-slash"
                            (click)="dt.clear()">
                        </button>
                        <p-iconfield iconPosition="left">
                            <p-inputicon><i class="pi pi-search"></i></p-inputicon>
                            <input pInputText type="text"
                                placeholder="Search..."
                                (input)="dt.filterGlobal($any($event.target).value, 'contains')" />
                        </p-iconfield>
                    </div>
                </ng-template>

                <ng-template pTemplate="header">
                    <tr>
                        <th>User Name</th>
                        <th>Email</th>
                        <th>Created Date</th>
                        <th>Action</th>
                    </tr>
                </ng-template>

                <ng-template pTemplate="body" let-user>
                    <tr>
                        <td>{{ user.userName }}</td>
                        <td>{{ user.userEmail }}</td>
                        <td>{{ user.createdDate | date: 'dd/MM/yyyy HH:mm' }}</td>
                        <td>
                            <button pButton
                                icon="pi pi-ellipsis-v"
                                class="p-button-rounded p-button-text"
                                (click)="openActions(user)">
                            </button>
                        </td>
                    </tr>
                </ng-template>

                <ng-template pTemplate="emptymessage">
                    <tr><td colspan="4">No users found.</td></tr>
                </ng-template>
            </p-table>
        </div>
    `
})
export class UserMasterComponent implements OnInit {
    users: any[] = [];

    ngOnInit() {
        // Replace with real API call
        this.users = [
            { id: 1, userName: 'alice@gmail.com', userEmail: 'alice@gmail.com', createdDate: new Date() },
            { id: 2, userName: 'bob@gmail.com',   userEmail: 'bob@gmail.com',   createdDate: new Date() }
        ];
    }

    addUser() { /* open dialog */ }
    openActions(user: any) { /* context menu */ }
}
```

### Step 2: Add route to app.routes.ts
```typescript
// src/app.routes.ts
import { UserMasterComponent } from './app/pages/user-master/user-master.component';

export const appRoutes: Routes = [
    {
        path: '',
        component: AppLayout,
        children: [
            { path: '', component: Dashboard },
            { path: 'user-master', component: UserMasterComponent },  // ← ADD THIS
            // ...
        ]
    },
    // ...
];
```

### Step 3: Add to sidebar menu
```typescript
// src/app/layout/component/app.menu.ts
// Find the model array and add your page:
this.model = [
    {
        label: 'Administration',
        items: [
            {
                label: 'User Manager',
                icon: 'pi pi-fw pi-users',
                routerLink: ['/user-master']      // ← ADD THIS
            }
        ]
    },
    // ... existing items
];
```

### Step 4: Navigate and test
```
http://localhost:4200/user-master
```

---

## 🔑 Key Things Different in v21 vs Older Versions

### 1. Path alias `@/` means `src/`
```typescript
// Instead of long relative paths like:
import { LayoutService } from '../../../layout/service/layout.service';

// v21 uses:
import { LayoutService } from '@/app/layout/service/layout.service';
```
This works because `tsconfig.json` has:
```json
"paths": { "@/*": ["src/*"] }
```

### 2. All components MUST be standalone
```typescript
// ✅ Correct in v21
@Component({
    standalone: true,
    imports: [TableModule, ButtonModule, ...]
})
```
No `NgModule` anywhere. All imports go directly into the component decorator.

### 3. PrimeNG theming is completely new
```typescript
// Old way (v17 and below):
import { MessageService } from 'primeng/api';
// configure in styles

// New way (v21) — in app.config.ts:
import Aura from '@primeuix/themes/aura';
providePrimeNG({ theme: { preset: Aura } })
```

### 4. Tailwind v4 — no `tailwind.config.js`
```json
// .postcssrc.json — this IS the Tailwind config now
{
    "plugins": {
        "@tailwindcss/postcss": {}
    }
}
```
No `tailwind.config.js` file. Tailwind v4 auto-detects your HTML/TS files.

### 5. Signals instead of Zone.js
```typescript
// Old way:
@Input() title: string = '';

// New way in v21 (signals):
title = input<string>('');
count = signal(0);
doubled = computed(() => this.count() * 2);
```

---

## 🛠 Common Errors & Fixes

| Error | Cause | Fix |
|---|---|---|
| `Cannot find module 'src/assets/styles.scss'` | Assets submodule missing | Clone with `--recurse-submodules` |
| `Node version not supported` | Node too old | Update to Node 20+ |
| `NG0304: 'p-table' is not a known element` | Module not imported | Add `TableModule` to component `imports: []` |
| `provideZonelessChangeDetection is not a function` | Angular < 18 | Need Angular 18+ for zoneless |
| `Cannot find module '@primeuix/themes/aura'` | npm install not run | Run `npm install` |
| `@tailwindcss/postcss not found` | Old PostCSS config | Run `npm install`, check `.postcssrc.json` |
| `Error: Property 'xxx' does not exist` | strict TypeScript | Add proper type to your model interface |

---

## 📋 Quick Checklist Before `ng serve`

```
[ ] Cloned with --recurse-submodules (NOT downloaded as zip)
[ ] node -v shows v20 or v22
[ ] npm install completed with no errors
[ ] src/assets/ folder is NOT empty (has styles.scss)
[ ] ng version shows Angular CLI 21.x
```

---

## 💡 My Recommendation for Your Situation

Since your **CAAiWeb project already uses an older Sakai version that works**, here is the best path forward for new projects:

**Option A — Copy CAAiWeb's layout (easiest)**
1. Copy the `src/app/layout/` folder from CAAiWeb to your new project
2. Copy `src/assets/layout/` SCSS from CAAiWeb
3. Use the same Angular + PrimeNG version as CAAiWeb
4. Add your new page following the pattern in `CAAiWeb_LayerExplanation.md`

**Option B — Use sakai-ng v21 fresh (modern)**
1. Clone correctly with `--recurse-submodules`
2. Meet all version requirements (Node 20+, Angular CLI 21)
3. Learn the new standalone component pattern
4. New syntax is cleaner but requires more learning

> For a junior developer with less than 1 year experience, **Option A is safer** — less new concepts at once. Migrate to v21 patterns gradually after you're comfortable with the basics.

---

*Guide generated from analysis of sakai-ng-master.zip — April 2026*
