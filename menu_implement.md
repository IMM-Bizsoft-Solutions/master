# Sidebar Menu Restructure — Main Menu with Sub-Menus

## Background

Currently the sidebar uses a **single "Masters" group** that flat-lists every module (Ledger, Customer, Vendor, Item, LOV, User Role, User Master). The user wants a **categorised main-menu** on the left sidebar where each main menu item expands to show its sub-menu items.

### Desired Menu Structure

```
📂 Sales
   └─ 👥 Customer

📂 Expenses
   └─ 🚚 Vendor

📂 COA  (Chart of Accounts)
   └─ 📊 Ledger Group

📂 User Management
   ├─ 📋 LOV
   ├─ 🛡️ User Role
   └─ 👤 User Master
```

> [!NOTE]
> The app already uses a **PrimeNG-based sidebar template** (`AppLayout` → `AppSidebar` → `AppMenu` → `AppMenuitem`) with built-in expand/collapse animations. We will reuse this existing infrastructure — no new components needed.

---

## Dual Layout System Detected

> [!IMPORTANT]
> There are **two competing layout systems** in this project:
>
> | System | Files | Currently used by routes? |
> |--------|-------|--------------------------|
> | **PrimeNG template** | `components/app.layout.ts`, `app.sidebar.ts`, `app.menu.ts`, `app.menuitem.ts` | ✅ Yes — `app.routes.ts` loads `AppLayout` |
> | **Simple custom** | `layout.component.ts`, `sidebar/sidebar.component.ts`, `topbar/topbar.component.ts` | ❌ No — orphaned, not referenced by routes |
>
> The routes use `AppLayout` (PrimeNG template system). The simple `LayoutComponent` + `SidebarComponent` + `TopbarComponent` are **unused duplicates**.

---

## Open Questions

> [!IMPORTANT]
> **Q1: Menu Mode — Static (always visible) or Horizontal (top bar)?**
> Currently app.layout.ts **hardcodes** `menuMode = 'horizontal'` (line 116), which renders the menu as a **top horizontal bar**, not a left sidebar. To get a proper **left-side sidebar**, we need to remove this override so it uses the default `'static'` mode from layout.service.ts (line 39), which gives us a proper **left-side sidebar** with expand/collapse sub-menus.

> [!IMPORTANT]
> **Q2: Product/Item Master — where should it go?**
> Your requested structure covers Sales, Expenses, COA, and User Management. The existing **Product/Item Master** (`/items`) route is not included. Options:
> - Add it under **Sales** (alongside Customer)
> - Add it under a new **Inventory** main menu
> - Remove it from the menu for now
> - Other suggestion?

> [!IMPORTANT]
> **Q3: Remove unused layout files?**
> The orphaned simple layout system (`layout.component.ts`, `sidebar/sidebar.component.ts`, `topbar/topbar.component.ts`, `index.ts`) is not used. Should I **delete** these files to avoid confusion, or leave them?

> [!IMPORTANT]
> **Q4: App name in sidebar header**
> The sidebar header currently shows `[TEST NAME]` (see app.sidebar.ts line 14). What name should be displayed? (e.g., "IMM Bizsoft", "Master Module", etc.)

---

## Proposed Changes

### Component: Menu Definition

#### [MODIFY] app.menu.ts

Replace the current flat `Masters` menu model with the new categorised hierarchy:

```typescript
model: any[] = [
    {
        label: 'Sales',
        icon: 'pi pi-fw pi-shopping-cart',
        items: [
            { label: 'Customer', icon: 'pi pi-fw pi-users', routerLink: ['/customers'] }
        ]
    },
    {
        label: 'Expenses',
        icon: 'pi pi-fw pi-wallet',
        items: [
            { label: 'Vendor', icon: 'pi pi-fw pi-truck', routerLink: ['/vendors'] }
        ]
    },
    {
        label: 'COA',
        icon: 'pi pi-fw pi-chart-bar',
        items: [
            { label: 'Ledger Group', icon: 'pi pi-fw pi-sitemap', routerLink: ['/ledger-groups'] }
        ]
    },
    {
        label: 'User Management',
        icon: 'pi pi-fw pi-cog',
        items: [
            { label: 'LOV', icon: 'pi pi-fw pi-list', routerLink: ['/lov'] },
            { label: 'User Role', icon: 'pi pi-fw pi-shield', routerLink: ['/user-role'] },
            { label: 'User Master', icon: 'pi pi-fw pi-user', routerLink: ['/user-master'] }
        ]
    }
];
```

- Removes the old flat `Masters` group and `Account > Login` entry
- Each main menu is a collapsible group with its own icon
- Sub-items use their existing `routerLink` paths (no route changes needed)

---

### Component: Layout Mode Fix

#### [MODIFY] app.layout.ts

**Line 116** currently forces `menuMode = 'horizontal'`:
```diff
- layoutConfig.menuMode = 'horizontal'
```
Remove this line so the layout uses the default `'static'` mode from layout.service.ts (line 39), which gives us a proper **left-side sidebar** with expand/collapse sub-menus.

---

### Component: Sidebar Header

#### [MODIFY] app.sidebar.ts

Update the placeholder app name from `[TEST NAME]` to the actual application name (pending answer to Q4).

---

### Component: Routes (No changes needed)

#### [NO CHANGE] app.routes.ts

All existing routes (`/customers`, `/vendors`, `/ledger-groups`, `/lov`, `/user-role`, `/user-master`, `/items`) remain unchanged. The menu restructure is purely a UI reorganisation — we are only changing how items appear in the sidebar, not their URL paths.

---

### Component: Cleanup (Optional — depends on Q3)

#### [DELETE] layout.component.ts
#### [DELETE] sidebar.component.ts
#### [DELETE] topbar.component.ts
#### [DELETE] index.ts

These files are orphaned (not referenced by any route or import in the active codebase).

---

## Summary of Changes

| File | Change | Effort |
|------|--------|--------|
| `app.menu.ts` | Replace menu model with 4-group hierarchy | Small |
| `app.layout.ts` | Remove `menuMode = 'horizontal'` override | 1 line |
| `app.sidebar.ts` | Update `[TEST NAME]` to real app name | 1 line |
| Orphaned files (4) | Delete if approved | Optional |

> [!TIP]
> This is a **low-risk change** — we're only modifying the menu data model and removing a layout mode override. The existing `AppMenuitem` component already handles nested expand/collapse with animations, so no new component code is needed.

---

## Verification Plan

### Manual Verification
1. Run `ng serve` and open the app
2. Verify left sidebar shows 4 main menu items: **Sales**, **Expenses**, **COA**, **User Management**
3. Click each main menu → verify sub-menus expand with animation
4. Click each sub-menu item → verify correct page loads
5. Verify the sidebar collapses/expands properly on mobile (hamburger menu)
6. Verify active route highlighting works on nested items
