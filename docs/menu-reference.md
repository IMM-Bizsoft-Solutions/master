# Menu Reference

## Menu Data (Structure / Items)
- **`services/auth.service.ts`** — `featureMenuMap`, `moduleIconMap`, `getMenuItems()` builds menu tree from permissions

## UI Components
- **`layout/components/app.menu.ts`** — Menu model component, receives items from AuthService and renders
- **`layout/components/app.menuitem.ts`** — Menu item expand/collapse, animations, active state, routing
- **`layout/components/app.sidebar.ts`** — Sidebar wrapper, header, menu container, anchor pin
- **`layout/components/app.topbar.html`** — Topbar template, hamburger, profile menu
- **`layout/components/app.topbar.ts`** — Topbar component, menu toggle, logout
- **`layout/components/app.layout.ts`** — Main layout, sidebar + topbar + content, menu mode

## State / Styles
- **`layout/service/layout.service.ts`** — Layout state (menu mode, toggle, theme, sidebar state)
- **`assets/layout/sidebar/_sidebar_vertical.scss`** — Sidebar width (17rem), logo, menu items, active pill styles
- **`assets/layout/sidebar/_sidebar_theme_core.scss`** — Sidebar color CSS variables
- **`assets/layout/_topbar.scss`** — Topbar styles
- **`assets/layout/_responsive.scss`** — Mobile/desktop breakpoints, collapse behavior

## Routes
- **`apps/apps.routes.ts`** — All routes that menu items link to

## Quick Reference: Brand Text

| Label | File:Line | Current Value |
|-------|-----------|---------------|
| Client Name (topbar) | `app.topbar.html:6` | `CLIENT NAME` |
| Company Name (sidebar) | `app.sidebar.ts:15` | `Company name` |
