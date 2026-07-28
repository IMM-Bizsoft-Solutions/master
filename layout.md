# Layout System Documentation

## Overview

The layout uses **PrimeNG template system** (active) with a `'static'` menu mode (left sidebar). There is a second orphaned layout system (`LayoutComponent` + `SidebarComponent` + `TopbarComponent`) that is NOT used.

---

## Visual Structure

```
┌─────────────────────────────────────────────────────────────┐
│  LAYOUT WRAPPER (flex row)                                  │
│  ┌──────────────┬──────────────────────────────────────────┐│
│  │              │  LAYOUT CONTENT WRAPPER (flex column)     ││
│  │  SIDEBAR     │  ┌────────────────────────────────────┐  ││
│  │  (17rem)     │  │  TOPBAR                            │  ││
│  │              │  │  [☰]  Master Module    [👤 User]  │  ││
│  │  ┌────────┐  │  └────────────────────────────────────┘  ││
│  │  │[T NAME]│  │                                           ││
│  │  │ [📌]   │  │  ┌────────────────────────────────────┐  ││
│  │  ├────────┤  │  │  LAYOUT CONTENT                    │  ││
│  │  │ Sales  │  │  │  ┌──────────────────────────────┐  │  ││
│  │  │  └ Cust│  │  │  │  <router-outlet>             │  │  ││
│  │  │Expenses│  │  │  │  (page content)              │  │  ││
│  │  │  └ Vend│  │  │  └──────────────────────────────┘  │  ││
│  │  │ COA    │  │  └────────────────────────────────────┘  ││
│  │  │  └ Ledg│  │                                           ││
│  │  │Inventory│  └──────────────────────────────────────────┘│
│  │  │  └ Prod│                                              ││
│  │  │User Mgmt│                                             ││
│  │  │  └ LOV │                                             ││
│  │  │  └ Role│                                             ││
│  │  │  └ User│                                             ││
│  └──────────────┴──────────────────────────────────────────┘│
│                                                             │
│  OVERLAYS:  [Configurator]  [Search Dialog]  [Right Menu]   │
│             [Layout Mask]                                   │
└─────────────────────────────────────────────────────────────┘
```

---

## Component Tree & Data Flow

```
app-layout (app.layout.ts)
├── [app-sidebar] (app.sidebar.ts)
│   └── [app-menu] (app.menu.ts)
│       └── [app-menuitem] (app.menuitem.ts) — recursive
├── [app-topbar] (app.topbar.ts + app.topbar.html)
├── <router-outlet> (page content)
├── <app-configurator> (app.configurator.ts)
├── [app-search] (app.search.ts)
├── [app-rightmenu] (app.rightmenu.ts)
└── .layout-mask (overlay backdrop)

Data flow: All components inject LayoutService (layout.service.ts)
```

---

## Files by Category

### 1. Components (TypeScript + HTML)

| File | Selector | Purpose | Template Source |
|------|----------|---------|-----------------|
| `app.layout.ts` | `app-layout` | Root layout wrapper, menu toggle, outside click | `app.layout.html` |
| `app.sidebar.ts` | `[app-sidebar]` | Sidebar container with header, hover reveal, anchor pin | **Inline template** |
| `app.topbar.ts` | `[app-topbar]` | Top bar with hamburger, app name, user profile dropdown | `app.topbar.html` |
| `app.menu.ts` | `[app-menu]` | Menu model definition (Sales, Expenses, COA, etc.) | **Inline template** |
| `app.menuitem.ts` | `[app-menuitem]` | Individual menu item with expand/collapse animation, routing | **Inline template** |
| `app.configurator.ts` | `app-configurator` | Settings drawer for theme, color, menu mode | `app.configuration.html` |
| `app.search.ts` | `[app-search]` | Search dialog overlay | **Inline template** |
| `app.rightmenu.ts` | `[app-rightmenu]` | Right drawer panel with activity feed | **Inline template** |

### 2. Service

| File | Purpose | Key State |
|------|---------|-----------|
| `layout.service.ts` | Central state management for layout config & state | `layoutConfig` (preset, primary, menuMode, darkTheme), `layoutState` (sidebarActive, anchored, staticMenuDesktopInactive, etc.) |

### 3. SCSS Variables & Theme

| File | Scope | Key Variables |
|------|-------|---------------|
| `_sass_variables.scss` | Global | `$breakpoint: 992px`, `$sidebarShadow` |
| `variables/_common.scss` | `:root` | `--primary-color`, `--text-color`, `--surface-ground` (default: blue gradient), `--transition-duration` |
| `variables/_light.scss` | `:root` | `--surface-ground` (green gradient: `#e0f5e1`), `--menu-bg-color: #115500`, `--topbar-bg-color: #ffffff`, `--scrollbar-*` |
| `variables/_dark.scss` | `:root[class*='app-dark']` | Dark theme overrides for surface-card, popover, menu-bg |

**IMPORTANT — Background Color Cascade:**
1. `_common.scss` sets `--surface-ground` to **blue** gradient
2. `_light.scss` overrides it to **green** gradient (`#e0f5e1`)
3. `layout.service.ts:updateBodyBackground()` can override `--surface-ground` at runtime via JS
4. `_light.scss` is imported AFTER `_common.scss` in `layout.scss`, so green wins by default

### 4. SCSS — Layout Structure

| File | Targets | Purpose |
|------|---------|---------|
| `_main.scss` | `html`, `body` | Base font (Inter, 14px), body background via `var(--surface-ground)`, anti-aliasing |
| `_content.scss` | `.layout-wrapper` | Full viewport flex container |
| | `.layout-content-wrapper` | Flex: 1, scrollable content area |
| | `.layout-content-wrapper-inside` | Column flex container |
| | `.layout-content` | Padding, transparent background, min-height |
| `_topbar.scss` | `.layout-topbar` | **Static mode** topbar: padding, flex row, static position, centered with margin |
| | `.topbar-left` | Flex row align center |
| | `.menu-button` | 2.5rem circle button, hover bg transition |
| | `.topbar-menu` | Right side menu: flex row, profile-item |
| `topbar/_topbar_main.scss` | `.layout-topbar` | **Fixed position** topbar (alternate layout). Has `.layout-topbar-start`, `.layout-topbar-end`, search, notification items |
| `topbar/themes/_topbar_light.scss` | `.layout-topbar-light` | Light topbar colors: white bg, surface-100 button bg |
| `topbar/themes/_topbar_dark.scss` | `.layout-topbar-dark` | Dark topbar colors: surface-900 bg, surface-800 button bg |

### 5. SCSS — Sidebar

| File | Targets | Purpose |
|------|---------|---------|
| `sidebar/_sidebar.scss` | — | Imports all sidebar variants (vertical, slim, reveal, drawer, horizontal, compact, themes) |
| `sidebar/_sidebar_vertical.scss` | `.layout-sidebar` | **Active variant**: 17rem width, flex column, overflow hidden |
| | `.logo` | Centered flex, padding 1rem |
| | `.app-name` | **Green gradient text**: `#00be10 -> #044c00`, 1.5rem, font-weight 600, border-left separator |
| | `.layout-menu-container` | Scrollable, flex: 1, padding 0 1rem |
| | `.layout-menu`, `ul`, `a` | Menu item styles: flex, rounded-99px, gap, padding, transitions |
| | `li.active-menuitem` | Active state: expanded max-height 1000px, rotate submenu toggler |
| `sidebar/` (other) | Various | Slim, reveal, drawer, horizontal, compact modes (not currently used) |

### 6. SCSS — Utilities & Overlays

| File | Targets | Purpose |
|------|---------|---------|
| `_mask.scss` | `.layout-mask` | Semi-transparent overlay for mobile sidebar |
| `_utils.scss` | `.p-toast` | Toast notification position (top: 70px) |
| `_breadcrumb.scss` | `.layout-breadcrumb` | Breadcrumb flex row with gap |
| `_footer.scss` | `.layout-footer` | Footer with logo, app name, copyright |
| `_config.scss` | `.layout-config-button` | Settings gear button (fixed right, primary color) |
| | `.app-config-button` | Config button with animated border clip |
| `_responsive.scss` | `.layout-static-inactive` | **Desktop**: sidebar slides off-screen (margin-left: -17rem), hamburger icon changes |
| | `.layout-overlay` | Overlay mode: sidebar positioned absolute, transforms |
| | Mobile (`max-width: 991px`) | Topbar stacks vertically, sidebar slides from left, mobile-active shows it |

### 7. Global Styles

| File | Purpose |
|------|---------|
| `styles.scss` | Entry point, imports layout.scss + tailwind.css + primeicons + primeflex, defines CSS variables (`--brightGrn`, `--green`, etc.), button classes (`.grn-btn`, `.grn-outline-btn`), form-grid, PrimeNG overrides |

---

## Styles Map: Where to Apply Changes

### Page Background Color

**Problem**: The green background (`#e0f5e1`) is defined in `_light.scss` but can be overridden by PrimeNG theme.

**Fix options** (in priority order):
1. `_light.scss` (line 2) — Change `--surface-ground` value (already green)
2. `layout.service.ts` — Call `updateBodyBackground('green')` from `AppLayout` constructor (runtime JS override)
3. `styles.scss` — Set `--surface-ground: #e0f5e1` in `:root` (static fallback)

### Sidebar Styling

**`.app-name`** in `_sidebar_vertical.scss:31-48`:
- Green gradient text: `background: -webkit-linear-gradient(#00be10, #044c00)`
- Font: 1.5rem, 600 weight
- Has border-left separator
- Also has Tailwind classes in template: `text-4xl font-bold leading-normal`

**`.sidebar-header`**: No specific CSS — uses children `.logo` and `.layout-sidebar-anchor`

**To add hamburger to sidebar header**: 
- `app.sidebar.ts` — Add `<a>` with class `menu-button` calling `layoutService.onMenuToggle()`
- The `.menu-button` styles come from `_topbar.scss:22-50` (2.5rem circle button)
- Move `.menu-button` styles out of `_topbar.scss` scope to be shared, OR duplicate in sidebar scss

### Topbar Styling

**`.topbar-app-name`**: No specific CSS defined — inherits `color: var(--text-color)` from `.layout-topbar`

**`.menu-button`**: Defined in `_topbar.scss:22-50` under `.layout-topbar` scope. If used outside topbar (e.g., in sidebar), styles won't apply. Need to either:
- Move `.menu-button` out of `.layout-topbar` scope
- Add `@extend` or copy styles to sidebar location

### Sidebar Toggle Behavior

**Current**: `layout.service.ts:onMenuToggle()` toggles `staticMenuDesktopInactive` → CSS class `.layout-static-inactive` slides entire sidebar off-screen (`margin-left: -17rem` in `_responsive.scss:4-7`)

**To collapse only menu items** (keep header visible):
1. Add local `menuCollapsed` signal in `app.sidebar.ts`
2. Toggle menu container visibility with `*ngIf` or `[hidden]`
3. Change icon between `pi pi-bars` and `pi pi-chevron-left`

---

## Functionality by Component

### AppLayout (`app.layout.ts`)

| Method | Purpose |
|--------|---------|
| `containerClass()` | Computes CSS classes for layout-wrapper based on config + state |
| `hideMenu()` | Resets overlay/mobile states, cleans up listeners |
| `outsideClickListener()` | Closes menu when clicking outside sidebar |
| `blockBodyScroll()` / `unblockBodyScroll()` | Prevents body scroll when mobile menu open |

**Layout HTML** (`app.layout.html`):
```html
<div class="layout-wrapper" [ngClass]="containerClass()">
    <div app-sidebar></div>
    <div class="layout-content-wrapper">
        <div class="layout-content-wrapper-inside">
            <div app-topbar></div>
            <div class="layout-content">
                <router-outlet></router-outlet>
            </div>
        </div>
    </div>
    <app-configurator />
    <div app-search></div>
    <div app-rightmenu></div>
    <div class="layout-mask animate-fadein"></div>
</div>
```

**containerClass() output:**
- `layout-static` / `layout-overlay` / `layout-slim` / etc. — based on `menuMode`
- `layout-static-inactive` — sidebar hidden on desktop
- `layout-mobile-active` — sidebar visible on mobile
- `layout-overlay-active` — overlay menu open
- `layout-sidebar-active` / `layout-sidebar-anchored` — hover reveal states

### AppSidebar (`app.sidebar.ts`)

| Method | Purpose |
|--------|---------|
| `onMouseEnter()` | Activates sidebar on hover (for reveal mode) |
| `onMouseLeave()` | Deactivates sidebar after 300ms |
| `anchor()` | Toggles anchored state (pins sidebar open) |

**Template structure:**
```html
<div class="layout-sidebar">
    <div class="sidebar-header">
        <a class="logo" [routerLink]="['/']">
            <span class="app-name">[TEST NAME]</span>
        </a>
        <button class="layout-sidebar-anchor" (click)="anchor()"></button>
    </div>
    <div #menuContainer class="layout-menu-container">
        <div app-menu></div>
    </div>
</div>
```

### AppTopbar (`app.topbar.ts` + `app.topbar.html`)

| Method | Purpose |
|--------|---------|
| `onMenuButtonClick()` | Toggles menu (calls `layoutService.onMenuToggle()`) |
| `toggleMenu()` | Toggles user profile dropdown visibility |
| `hideMenu()` | Hides profile dropdown |
| `onEscape()` / `onClickOutside()` | Closes dropdown on escape key or outside click |

**Template structure:**
```html
<div class="layout-topbar">
    <div class="topbar-left">
        <a class="menu-button" (click)="onMenuButtonClick()"><i class="pi pi-bars"></i></a>
        <span class="topbar-app-name">Master Module</span>
    </div>
    <div class="topbar-right">
        <ul class="topbar-menu">
            <li class="profile-item">
                <p-avatar />  <!-- User avatar -->
                <!-- Profile/Settings dropdown -->
            </li>
        </ul>
    </div>
</div>
```

### AppMenu (`app.menu.ts`)

Menu model structure:
```
Sales         → Customer
Expenses      → Vendor
COA           → Ledger Group
Inventory     → Product
User Management → LOV, User Role, User Master
```

Each item: `{ label, icon, items: [{ label, icon, routerLink }] }`

### AppMenuitem (`app.menuitem.ts`)

| Feature | Details |
|---------|---------|
| Submenu animation | Angular animation: `collapsed` ↔ `expanded` (400ms cubic-bezier) |
| Active state | Set via route matching (`updateActiveStateFromRoute()`) or click |
| Submenu animation logic | Root items always `expanded` in static mode; non-root toggle on click |
| Slim/Horizontal modes | Submenus use `visible`/`hidden` states instead of expand/collapse |
| `itemClick()` | Toggles active, executes commands, navigates routes, resets on mobile |

### LayoutService (`layout.service.ts`)

**Config defaults:**
```typescript
{
    preset: 'Aura',
    primary: 'green',
    surface: null,
    darkTheme: false,
    menuMode: 'static'
}
```

**State defaults:**
```typescript
{
    staticMenuDesktopInactive: false,
    overlayMenuActive: false,
    staticMenuMobileActive: false,
    sidebarActive: false,
    anchored: false,
    // + configSidebarVisible, rightMenuVisible, searchBarActive, etc.
}
```

| Method | Purpose |
|--------|---------|
| `onMenuToggle()` | Toggles sidebar: desktop → `staticMenuDesktopInactive`, mobile → `staticMenuMobileActive` |
| `updateBodyBackground(color)` | Sets `--surface-ground` CSS variable on `:root` from `bodyBackgroundPalette` |
| `toggleDarkMode()` | Toggles `app-dark` class on `<html>` |
| `reset()` | Emits reset event to close all submenus |
| `onOverlaySubmenuOpen()` | Emits overlay open event for outside click listener |

---

## CSS Class State Machine

Classes on `.layout-wrapper` control the entire layout:

```
layout-wrapper
├── layout-static          ← Default menu mode
├── layout-static-inactive ← Desktop: sidebar hidden (margin-left: -17rem)
├── layout-mobile-active   ← Mobile: sidebar visible (slide from left)
├── layout-sidebar-active  ← Hover reveal: sidebar expanded
├── layout-sidebar-anchored ← Hover reveal: pinned open
├── layout-overlay-active  ← Overlay mode: menu open + mask visible
├── layout-overlay
├── layout-slim
├── layout-horizontal
├── layout-compact
├── layout-reveal
└── layout-drawer
```

---

## Mobile vs Desktop Breakpoints

**Breakpoint**: `992px` (defined in `_sass_variables.scss`)

| | Desktop (≥992px) | Mobile (<992px) |
|---|---|---|
| Sidebar | Fixed left, inline | Absolute, hidden by default (translateX(-100%)) |
| Sidebar toggle | Slides off-screen (`margin-left: -17rem`) | Slides in (`translateX(0)`) |
| `menu-button` icon | `\e901` (arrow) when inactive | `\e91d` (bars) |
| Topbar | Inline flex row | Stacked flex column |
| Search width | (default) | 75vw |

---

## Sidebar Collapse Behavior Options

### Option A: Slide entire sidebar off-screen (current default)
- Button: `<a class="menu-button">` calling `onMenuToggle()`
- CSS: `.layout-static-inactive .layout-sidebar { margin-left: -17rem; }`
- Icon: changes automatically via `_responsive.scss`

### Option B: Collapse only menu items (keep header)
- Add `menuCollapsed` signal in `app.sidebar.ts`
- Toggle menu container with `*ngIf="!menuCollapsed()"`
- Change icon: `pi pi-bars` ↔ `pi pi-chevron-left`
- No CSS changes needed

### Option C: Slim sidebar (show only icons)
- Set `menuMode: 'slim'` in config
- Uses separate SCSS: `sidebar/_sidebar_slim.scss`
- Shows menu icons only, expands on hover

---

## How to Modify the Layout

### Change App Name
1. **Sidebar**: `app.sidebar.ts:14` — Change `[TEST NAME]` text
2. **Topbar**: `app.topbar.html:6` — Change `Master Module` text

### Add Menu Item
1. `app.menu.ts` — Add entry to `model` array
2. Ensure route exists in `app.routes.ts`

### Change Background Color
1. `_light.scss:2` — Change `--surface-ground` value
2. OR `layout.service.ts:59` — Change the hex in `bodyBackgroundPalette.light.green`

### Fix Background Not Applying
If PrimeNG theme overrides the background at runtime:
- Add `this.layoutService.updateBodyBackground('green')` in `app.layout.ts` constructor (line 35)

### Add Hamburger to Sidebar Header
1. `app.sidebar.ts` — Add `<a class="menu-button">` in `.sidebar-header`
2. Move `.menu-button` styles from `_topbar.scss` to be global (not nested under `.layout-topbar`)
3. Add `this.layoutService.onMenuToggle()` click handler
