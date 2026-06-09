# Sidebar / Menu Layout Documentation

## Current Menu Structure

The sidebar menu is defined in `frontend/src/app/layout/components/app.menu.ts`.
It uses a **categorised main-menu → sub-menu** hierarchy:

```
📂 Sales              → Customer
📂 Expenses           → Vendor
📂 COA                → Ledger Group
📂 Inventory          → Product
📂 User Management    → LOV, User Role, User Master
```

---

## Related Files

| File | Purpose |
|------|---------|
| `layout/components/app.menu.ts` | Menu model (labels, icons, routes) |
| `layout/components/app.menuitem.ts` | Menu item component (expand/collapse, animations, routing) |
| `layout/components/app.sidebar.ts` | Sidebar wrapper (header, menu container, mouse events) |
| `layout/components/app.topbar.ts` | Topbar component (hamburger toggle, profile dropdown) |
| `layout/components/app.topbar.html` | Topbar template |
| `layout/components/app.layout.ts` | Main layout (sidebar + topbar + content, menu mode) |
| `layout/components/app.layout.html` | Layout template |
| `layout/service/layout.service.ts` | Layout state management (menu mode, toggle, theme) |
| `assets/layout/sidebar/_sidebar_vertical.scss` | Sidebar width, logo, menu styles |
| `assets/layout/sidebar/_sidebar_theme_core.scss` | Sidebar color variables |
| `assets/layout/_topbar.scss` | Topbar styles |
| `assets/layout/_responsive.scss` | Mobile/desktop breakpoints, collapse behavior |

---

## Menu Model (app.menu.ts)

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
        label: 'Inventory',
        icon: 'pi pi-fw pi-box',
        items: [
            { label: 'Product', icon: 'pi pi-fw pi-tag', routerLink: ['/items'] }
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

---

## Menu Item Behavior (app.menuitem.ts)

Root-level items (Sales, Expenses, etc.) render in two parts:

1. **Static label** — `<div class="layout-menuitem-root-text">` shows the group name as an uppercase section header
2. **Clickable anchor** — `<a>` tag with icon, label, and expand toggler (hidden via CSS for root items in vertical sidebar)

### Expand/Collapse Logic

```typescript
get submenuAnimation() {
    if (this.layoutService.isDesktop() &&
        (this.layoutService.isHorizontal() || this.layoutService.isSlim() || this.layoutService.isCompact())) {
        return this.active ? 'visible' : 'hidden';
    } else {
        return this.root ? 'expanded' : this.active ? 'expanded' : 'collapsed';
    }
}
```

- **Root items in `static` mode**: Always `expanded` (sub-items always visible)
- **Non-root items**: Toggle between `expanded` / `collapsed` on click

### Active State

```typescript
@HostBinding('class.active-menuitem')
get activeClass() {
    return this.active && !this.root;  // Root items excluded from active class
}
```

---

## Sidebar Component (app.sidebar.ts)

### Template Structure

```html
<div class="layout-sidebar" (mouseenter)="onMouseEnter()" (mouseleave)="onMouseLeave()">
    <div class="sidebar-header">
        <a class="logo" [routerLink]="['/']">
            <span class="app-name">[TEST NAME]</span>
        </a>
        <button class="layout-sidebar-anchor" (click)="anchor()"></button>
    </div>
    <div class="layout-menu-container">
        <div app-menu></div>
    </div>
</div>
```

### Key Methods

| Method | Purpose |
|--------|---------|
| `onMouseEnter()` | Activates sidebar on hover (for reveal/drawer modes) |
| `onMouseLeave()` | Deactivates sidebar after 300ms delay |
| `anchor()` | Pins/unpins sidebar (toggle `anchored` state) |

---

## Topbar Component (app.topbar.html)

### Current Template Structure

```html
<div class="layout-topbar">
    <div class="topbar-left">
        <a class="menu-button" (click)="onMenuButtonClick()">
            <i class="pi pi-bars"></i>        <!-- ☰ hamburger toggle -->
        </a>
        <span class="topbar-app-name">Master Module</span>
    </div>
    <div class="topbar-right">
        <ul class="topbar-menu">
            <li class="profile-item">
                <p-avatar />                  <!-- User avatar (US) -->
                <!-- Profile/Settings dropdown -->
            </li>
        </ul>
    </div>
</div>
```

### Toggle Method (app.topbar.ts)

```typescript
onMenuButtonClick() {
    this.layoutService.onMenuToggle();  // Delegates to LayoutService
}
```

---

## Layout Mode (app.layout.ts)

### Current Mode: `static` (left sidebar)

The `menuMode` defaults to `'static'` from `layout.service.ts`:

```typescript
// layout.service.ts
_config: layoutConfig = {
    preset: 'Aura',
    primary: 'green',
    surface: null,
    darkTheme: false,
    menuMode: 'static',    // ← Left sidebar mode
};
```

### Container CSS Classes

```typescript
containerClass = computed(() => ({
    'layout-static': layoutConfig.menuMode === 'static',
    'layout-static-inactive': layoutState.staticMenuDesktopInactive && menuMode === 'static',
    'layout-mobile-active': layoutState.staticMenuMobileActive,
    // ... other modes
}));
```

### Menu Toggle Behavior (layout.service.ts)

```typescript
onMenuToggle() {
    if (this.isDesktop()) {
        // Toggle staticMenuDesktopInactive → sidebar slides out via margin-left: -17rem
    } else {
        // Toggle staticMenuMobileActive → sidebar slides in from left
    }
}
```

---

## Sidebar CSS (_sidebar_vertical.scss)

```scss
.layout-sidebar {
    width: 17rem;
    transition: margin 0.4s cubic-bezier(0.05, 0.74, 0.2, 0.99),
                transform 0.4s cubic-bezier(0.05, 0.74, 0.2, 0.99);
}

// Root menu items: uppercase section headers
.layout-root-menuitem > .layout-menuitem-root-text {
    font-size: 0.75rem;
    text-transform: uppercase;
    font-weight: 500;
}

// Root item <a> tags are hidden in vertical sidebar
.layout-root-menuitem > a {
    display: none;
}
```

---

## Collapse Behavior (_responsive.scss)

### Desktop (min-width: breakpoint)

```scss
.layout-static-inactive {
    .layout-sidebar {
        margin-left: -17rem;    // Slides sidebar off-screen
    }
}
```

### Mobile (max-width: breakpoint - 1)

```scss
.layout-sidebar {
    position: absolute;
    z-index: 999;
    transform: translateX(-100%);    // Hidden by default
}
.layout-mobile-active .layout-sidebar {
    transform: translateX(0);        // Slides in when active
}
```

---

## Color Variables (Sidebar Theme)

| Variable | Purpose |
|----------|---------|
| `--d-sidebar-bg-color` | Sidebar background |
| `--d-app-name-color-new` | App name text color |
| `--d-menuitem-text-color-new` | Menu item text |
| `--d-menuitem-active-text-color` | Active item text |
| `--d-menuitem-active-bg` | Active item background |
| `--d-menuitem-text-hover-color` | Hover text color |
| `--d-menuitem-root-text-color` | Section header text |
| `--d-menu-separator-border` | Menu separator line |

---

## Route Mapping

| Menu Item | Route | Component |
|-----------|-------|-----------|
| Customer | `/customers` | `CustomerListComponent` |
| Vendor | `/vendors` | `VendorComponent` |
| Ledger Group | `/ledger-groups` | `LedgerGroupComponent` |
| Product | `/items` | `ItemListComponent` |
| LOV | `/lov` | `LovMasterComponent` |
| User Role | `/user-role` | `RoleListComponent` |
| User Master | `/user-master` | `UserListComponent` |

---

## How to Add a New Menu Item

1. Add route in `app.routes.ts`
2. Add menu entry in `app.menu.ts` under the appropriate group:

```typescript
{
    label: 'Group Name',
    icon: 'pi pi-fw pi-icon-name',
    items: [
        { label: 'New Item', icon: 'pi pi-fw pi-icon', routerLink: ['/new-route'] }
    ]
}
```

## How to Add a New Menu Group

Add a new object to the `model` array in `app.menu.ts`:

```typescript
{
    label: 'New Group',
    icon: 'pi pi-fw pi-folder',
    items: [
        { label: 'Sub Item', icon: 'pi pi-fw pi-file', routerLink: ['/sub-route'] }
    ]
}
```
