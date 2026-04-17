# CAAiWeb — Page Layer Structure Explained
> **Project:** CAAiWeb (Angular + PrimeNG Sakai Template)  
> **Page Analysed:** User Manager (`/app/user-master`)  
> **For:** Junior Developer Reference Guide  
> **Source:** Read directly from `CAAiWeb.zip` source code

---

## Table of Contents
1. [Big Picture — What Template is This?](#big-picture)
2. [Full Layer Stack Diagram](#layer-stack)
3. [Layer 1 — Green Sidebar (`layout-sidebar`)](#layer-1)
4. [Layer 2 — Layout Wrapper & Topbar](#layer-2)
5. [Layer 3 — White Card (`.card` class)](#layer-3)
6. [Layer 4 — PrimeNG Table (`<p-table>`)](#layer-4)
7. [Global Styles & CSS Variables](#global-styles)
8. [Module Imports Required](#module-imports)
9. [How to Replicate in a New Project](#replicate)
10. [Common Mistakes to Avoid](#mistakes)

---

## 1. Big Picture — What Template is This? {#big-picture}

This project is built on top of the **PrimeNG Sakai Admin Template**.

Sakai is a **pre-built admin dashboard layout** from PrimeNG. It gives you for free:
- A collapsible **left sidebar** with menu
- A **topbar** (header with logo + avatar)
- A `.card` CSS class for white content panels
- Dark mode support via CSS variables
- Responsive breakpoints

> **Key lesson:** The User Manager page itself only contains the `<p-table>` code. All the surrounding green sidebar, topbar, and white card layers came from the Sakai template — not written by the developer from scratch.

---

## 2. Full Layer Stack Diagram {#layer-stack}

```
index.html
└── <app-root>  (app.component)
      └── <app-layout>  (layout/components/app.layout.html)
            │
            ├── .layout-sidebar   ← LAYER 1: Green sidebar (left, 17rem wide)
            │     ├── logo + app name ("Sankaranarayanane & Co")
            │     └── app-menu (navigation links)
            │
            └── .layout-content-wrapper   ← right side of screen
                  │
                  ├── .layout-topbar       ← LAYER 2: Top horizontal bar
                  │     ├── menu toggle button
                  │     ├── logo
                  │     └── avatar / profile dropdown
                  │
                  └── .layout-content     ← padding: 2rem 0 0
                        └── <router-outlet>
                              └── UserMasterComponent
                                    │
                                    └── <div class="card">    ← LAYER 3: White card
                                          ├── title + Add User button
                                          └── <p-table>       ← LAYER 4: PrimeNG Table
                                                ├── caption (Clear + Search)
                                                ├── header row (columns + filters)
                                                ├── body rows (expand + action buttons)
                                                └── paginator
```

---

## 3. Layer 1 — Green Sidebar {#layer-1}

**File:** `src/assets/layout/sidebar/_sidebar_vertical.scss`  
**File:** `src/assets/layout/variables/_light.scss`

### HTML Structure
```html
<!-- src/app/layout/components/app.layout.html -->
<div class="layout-wrapper" [ngClass]="containerClass()">
    <div app-sidebar></div>              <!-- ← Green sidebar lives here -->
    <div class="layout-content-wrapper">
        <div class="layout-content-wrapper-inside">
            <div app-topbar></div>
            <div class="layout-content">
                <router-outlet></router-outlet>
            </div>
        </div>
    </div>
</div>
```

### Where the Green Color Comes From

**CSS Variables defined in `_light.scss`:**
```scss
:root {
    --menu-bg-color: var(--p-primary-700);      /* deep green background */
    --menu-bg-color-alt: var(--p-primary-900);  /* darker green for alternate sections */
}
```

**Sidebar width and base shape from `_sidebar_vertical.scss`:**
```scss
.layout-sidebar {
    width: 17rem;          /* fixed 272px wide */
    height: 100%;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    transition: margin 0.4s cubic-bezier(0.05, 0.74, 0.2, 0.99);
}
```

**Brand name gradient text (the "Sankaranarayanane & Co" green text):**
```scss
.app-name {
    font-size: 1.5rem;
    font-weight: 600;
    background: -webkit-linear-gradient(#00be10, #044c00);  /* light to dark green */
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;   /* makes only the gradient show */
    text-shadow: 0px 2px 1px rgba(0, 0, 0, 0.1);
}
```

> **Why does the text look gradient?** The trick is `-webkit-background-clip: text` + `-webkit-text-fill-color: transparent`. The gradient is applied as a background, then the text "clips" it so only the gradient inside the letters shows.

---

## 4. Layer 2 — Topbar {#layer-2}

**File:** `src/app/layout/components/app.topbar.html`  
**File:** `src/assets/layout/_topbar.scss`

### HTML
```html
<div class="layout-topbar">
    <div class="topbar-left">
        <a class="menu-button" (click)="onMenuButtonClick()">
            <i class="pi pi-chevron-left"></i>   <!-- toggle sidebar -->
        </a>
        <img class="horizontal-logo" src="/layout/images/logo-white.svg" />
    </div>

    <div class="topbar-right">
        <ul class="topbar-menu">
            <!-- Login button (shown when NOT authenticated) -->
            <li *ngIf="!isAuthenticated()">
                <a class="right-sidebar-login" (click)="onLogIn()">
                    <span>Login/Sign Up</span>
                </a>
            </li>

            <!-- Avatar + dropdown (shown when authenticated) -->
            <li class="profile-item">
                <a (click)="toggleMenu()">
                    <p-avatar *ngIf="isAuthenticated()">
                        <img src="/layout/images/profile.jpg" />
                    </p-avatar>
                </a>
                <!-- Dropdown menu appears here when clicked -->
            </li>
        </ul>
    </div>
</div>
```

### Key CSS
```scss
/* _topbar.scss */
.layout-topbar {
    padding: 0.75rem 0.5rem;
    width: calc(100% - 4rem);   /* leaves space for sidebar */
    margin: 0 auto;
    z-index: 999;
    display: flex;
    align-items: center;
    justify-content: space-between;
}
```

---

## 5. Layer 3 — White Card {#layer-3}

**File:** `src/app/apps/user-master/user-master.component.html` (line 1–3)

This is the most important thing to understand — **you did not write this CSS from scratch**. It is the built-in `.card` class from the Sakai template.

### HTML
```html
<!-- user-master.component.html -->
<div class="space-y-4">
    <div class="card">        <!-- ← THIS single class gives the white rounded card -->

        <div class="flex justify-between">
            <div class="font-semibold text-xl mb-4">User Manager</div>
            <p-button label="+ Add User" icon="pi pi-plus" (onClick)="addUser()" />
        </div>

        <p-table ...>
        </p-table>

    </div>
</div>
```

### What `.card` class does (from Sakai theme internals)
```scss
.card {
    background: var(--surface-card);  /* = rgba(255, 255, 255, 0.64) — semi-transparent white */
    border-radius: 12px;              /* ← the curved corners you see */
    padding: 1.5rem;
    box-shadow: 0 1px 4px rgba(0,0,0,0.08);
    margin-bottom: 1rem;
}
```

**Where `--surface-card` is defined** — in `src/assets/layout/variables/_light.scss`:
```scss
:root {
    --surface-card: rgba(255, 255, 255, 0.64);  /* slightly transparent white */
}
```

> **To use this in your new project:** Just add `class="card"` to any `<div>`. That's it. As long as you have the Sakai layout imported, the styling is automatic.

---

## 6. Layer 4 — PrimeNG Table {#layer-4}

**File:** `src/app/apps/user-master/user-master.component.html`

This is the full `<p-table>` with all its features explained:

### Complete Table Template
```html
<p-table
    #dt                                          <!-- template reference for calling .clear() etc -->
    [value]="users"                              <!-- array of user objects from .ts file -->
    dataKey="id"                                 <!-- unique key per row (for expand/select) -->
    [rows]="10"                                  <!-- 10 rows per page -->
    [rowHover]="true"                            <!-- row highlights on mouse hover -->
    [showGridlines]="true"                       <!-- shows border lines between cells -->
    [paginator]="true"                           <!-- shows << 1 2 3 >> at bottom -->
    [globalFilterFields]="['userName','userEmail','gender','dob','createdDate']"
    responsiveLayout="scroll"                    <!-- horizontal scroll on small screens -->
    selectionMode="single"
    (onRowExpand)="listExpended($event)"         <!-- fires when > expand chevron is clicked -->
    rowExpandMode="single"                       <!-- only 1 row can be expanded at a time -->
>
```

### Caption Section (Clear button + Search box)
```html
<ng-template pTemplate="caption">
    <div class="flex justify-between items-center flex-col sm:flex-row">
        <!-- Clear all filters button -->
        <button pButton
            label="Clear"
            class="p-button-outlined mb-2"
            icon="pi pi-filter-slash"
            (click)="clear(dt)">          <!-- passes #dt reference to clear filters -->
        </button>

        <!-- Global search input -->
        <p-iconfield iconPosition="left" class="ml-auto">
            <p-inputicon>
                <i class="pi pi-search"></i>
            </p-inputicon>
            <input pInputText type="text"
                (input)="onGlobalFilter($event)"
                placeholder="Search Username" />
        </p-iconfield>
    </div>
</ng-template>
```

### Header Row (columns with per-column filter icons)
```html
<ng-template pTemplate="header">
    <tr>
        <th style="min-width: 12rem">
            <div class="flex justify-between items-center">
                User Name
                <!-- The funnel icon that opens filter popup -->
                <p-columnFilter type="text" field="userName" display="menu"
                    placeholder="Search by name">
                </p-columnFilter>
            </div>
        </th>
        <!-- repeat same pattern for Email, Gender, D.O.B, Created Date -->
        <th style="min-width: 6rem">Action</th>
    </tr>
</ng-template>
```

### Body Row (data + expand + 3-dot action)
```html
<ng-template pTemplate="body" let-user let-expanded="expanded">
    <tr>
        <td>
            <!-- Expand/collapse chevron button -->
            <p-button
                [pRowToggler]="user"
                severity="secondary"
                [rounded]="true"
                [icon]="expanded ? 'pi pi-chevron-down' : 'pi pi-chevron-right'" />
            {{ user.userName }}
        </td>
        <td>{{ user.userEmail }}</td>
        <td>{{ user.gender }}</td>
        <td>{{ user.dob | date }}</td>
        <td>{{ user.createdDate | date: 'dd/MM/yyyy HH:mm' }}</td>
        <td>
            <!-- 3-dot context menu trigger -->
            <button pButton
                icon="pi pi-ellipsis-v"
                class="p-button-rounded p-button-text"
                (click)="getUserContextMenu($event, cm, user)">
            </button>
        </td>
    </tr>
</ng-template>
```

### Expanded Row (sub-table showing user roles)
```html
<ng-template #expandedrow let-item>
    <tr>
        <td [attr.colspan]="6">
            <!-- Nested table showing roles for this user -->
            <p-table [value]="item.userRolemaps" dataKey="roleName">
                <ng-template pTemplate="header">
                    <tr><th>Selected Role Names</th></tr>
                </ng-template>
                <ng-template pTemplate="body" let-role>
                    <tr><td>{{ role.roleName }}</td></tr>
                </ng-template>
            </p-table>
        </td>
    </tr>
</ng-template>
```

### Context Menu & Toast (at the bottom of the template)
```html
<!-- Right-click / 3-dot context menu -->
<p-contextMenu #cm [model]="userActionsMenu" [appendTo]="'body'"></p-contextMenu>

<!-- Toast notification (for success/error messages) -->
<p-toast></p-toast>

<!-- Delete confirmation dialog -->
<p-confirmDialog
    key="DeleteUser"
    header="Are you sure you want to delete?"
    rejectLabel="No"
    acceptLabel="Yes"
    icon="pi pi-exclamation-triangle">
</p-confirmDialog>
```

---

## 7. Global Styles & CSS Variables {#global-styles}

**File:** `src/styles.scss`

```scss
/* Imports */
@use './tailwind.css';                  /* Tailwind utility classes (flex, grid etc.) */
@use './assets/layout/layout.scss';     /* Sakai layout styles (sidebar, topbar, card) */
@use 'primeicons/primeicons.css';       /* pi pi-search, pi pi-user icons */
@use 'primeflex/primeflex.css';         /* PrimeFlex utility classes */

/* Global font */
* {
    font-family: "Inter", sans-serif;
    font-weight: 300;
}

/* Custom CSS variables used throughout */
:root {
    --content:      #737373;
    --brightGrn:    #34c215;   /* bright green (buttons) */
    --green:        #115500;   /* medium green */
    --darkGrn:      #18590A;   /* dark green (sidebar bg) */
    --titleGrn:     #68965E;   /* muted green (headings) */
    --iconClr:      #BED9B8;   /* light green (icons) */
    --white:        #ffffff;
    --radius3:      3px;
    --radius10:     10px;
    --radius50:     50px;
}

/* The main content wrapper (white rounded box used on public pages) */
.im-mainwrap {
    background: var(--white);
    border-radius: 10px 10px 0 0;
    width: 95%;
    box-shadow: rgba(115,115,115,0.2) 0px 0 10px 5px;
    margin: 0 auto;
    top: -35px;             /* pulls content up to overlap the green section above */
    overflow: auto;
    min-height: calc(100vh - 427px);
}
```

---

## 8. Module Imports Required {#module-imports}

For everything in this page to work, these PrimeNG modules must be imported in your Angular module or component:

```typescript
// In your feature module or app.module.ts
import { TableModule }       from 'primeng/table';
import { ButtonModule }      from 'primeng/button';
import { InputTextModule }   from 'primeng/inputtext';
import { IconFieldModule }   from 'primeng/iconfield';
import { InputIconModule }   from 'primeng/inputicon';
import { ContextMenuModule } from 'primeng/contextmenu';
import { ToastModule }       from 'primeng/toast';
import { ConfirmDialogModule }from 'primeng/confirmdialog';
import { AvatarModule }      from 'primeng/avatar';
import { RippleModule }      from 'primeng/ripple';
import { TooltipModule }     from 'primeng/tooltip';

// Services
import { ConfirmationService } from 'primeng/api';
import { MessageService }      from 'primeng/api';

@NgModule({
    imports: [
        TableModule, ButtonModule, InputTextModule,
        IconFieldModule, InputIconModule,
        ContextMenuModule, ToastModule, ConfirmDialogModule,
        AvatarModule, RippleModule, TooltipModule
    ],
    providers: [ConfirmationService, MessageService]
})
```

---

## 9. How to Replicate in a New Project {#replicate}

Follow these steps to build the **same page layout** in a new project:

### Step 1 — Install PrimeNG Sakai Template
```bash
# The Sakai template gives you the sidebar + topbar + .card class
# Download from: https://primeng.org/templates/sakai
# Or use PrimeNG free starter
npm install primeng primeicons primeflex
```

### Step 2 — Create your page component
```bash
ng generate component apps/my-new-page
```

### Step 3 — Your component HTML — wrap in `.card`
```html
<!-- my-new-page.component.html -->
<div class="space-y-4">
    <div class="card">                         <!-- white rounded card — FREE from Sakai -->

        <div class="flex justify-between">
            <div class="font-semibold text-xl mb-4">My Page Title</div>
            <p-button label="+ Add Item" icon="pi pi-plus" (onClick)="addItem()" />
        </div>

        <p-table
            #dt
            [value]="myItems"
            dataKey="id"
            [rows]="10"
            [rowHover]="true"
            [showGridlines]="true"
            [paginator]="true"
        >
            <ng-template pTemplate="caption">
                <button pButton label="Clear" icon="pi pi-filter-slash"
                    class="p-button-outlined" (click)="dt.clear()">
                </button>
            </ng-template>

            <ng-template pTemplate="header">
                <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Action</th>
                </tr>
            </ng-template>

            <ng-template pTemplate="body" let-item>
                <tr>
                    <td>{{ item.name }}</td>
                    <td>{{ item.email }}</td>
                    <td>
                        <button pButton icon="pi pi-ellipsis-v"
                            class="p-button-rounded p-button-text"
                            (click)="openMenu($event, item)">
                        </button>
                    </td>
                </tr>
            </ng-template>
        </p-table>

    </div>
</div>

<p-contextMenu #cm [model]="actionMenu" appendTo="body"></p-contextMenu>
<p-toast></p-toast>
```

### Step 4 — Component TypeScript
```typescript
// my-new-page.component.ts
import { Component, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { MenuItem, MessageService, ConfirmationService } from 'primeng/api';

@Component({
    selector: 'app-my-new-page',
    templateUrl: './my-new-page.component.html',
})
export class MyNewPageComponent implements OnInit {

    @ViewChild('dt') dt!: Table;

    myItems: any[] = [];
    actionMenu: MenuItem[] = [];

    constructor(
        private messageService: MessageService,
        private confirmationService: ConfirmationService
    ) {}

    ngOnInit() {
        this.loadData();
        this.actionMenu = [
            { label: 'Edit',   icon: 'pi pi-pencil', command: () => this.editItem() },
            { label: 'Delete', icon: 'pi pi-trash',  command: () => this.deleteItem() }
        ];
    }

    loadData() {
        // call your API service here
        this.myItems = [
            { id: 1, name: 'Alice', email: 'alice@example.com' },
            { id: 2, name: 'Bob',   email: 'bob@example.com' }
        ];
    }

    openMenu(event: Event, item: any) {
        // store selected item then show context menu
    }

    editItem()   { /* your logic */ }
    deleteItem() { /* your logic */ }
    addItem()    { /* your logic */ }
}
```

---

## 10. Common Mistakes to Avoid {#mistakes}

| Mistake | What Goes Wrong | Fix |
|---|---|---|
| Forgetting `class="card"` | Table floats with no background or border-radius | Wrap `<p-table>` in `<div class="card">` |
| Not providing `dataKey` on `<p-table>` | Row expand / selection breaks | Always set `dataKey="id"` or your unique field |
| Missing `ConfirmationService` in providers | `p-confirmDialog` throws error at runtime | Add to `providers: [ConfirmationService]` |
| Missing `MessageService` in providers | `p-toast` throws error at runtime | Add to `providers: [MessageService]` |
| Using `::ng-deep` globally | Styles leak to all components | Scope it inside your component with `:host ::ng-deep` |
| Not importing `TableModule` | `p-table` shows as unknown element | Import in your module or `imports[]` of standalone component |
| Overriding `--menu-bg-color` wrong | Sidebar loses its green | Set it in `:root` inside `_light.scss`, not in component CSS |

---

## Quick Reference Cheatsheet

```
Green sidebar color    → --menu-bg-color in _light.scss
Brand name gradient    → -webkit-linear-gradient(#00be10, #044c00) in _sidebar_vertical.scss
White card             → class="card" (Sakai built-in)
Card background color  → --surface-card: rgba(255,255,255,0.64) in _light.scss
Table gridlines        → [showGridlines]="true" on <p-table>
Expand row chevron     → [pRowToggler] + pi-chevron-right / pi-chevron-down
3-dot action button    → icon="pi pi-ellipsis-v" + <p-contextMenu>
Column filter icon     → <p-columnFilter display="menu"> inside <th>
Global search          → [globalFilterFields] + (input)="onGlobalFilter($event)"
Paginator              → [paginator]="true" [rows]="10" on <p-table>
```

---

*Generated from analysis of CAAiWeb.zip source code — April 2026*
