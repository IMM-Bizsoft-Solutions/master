# UI Theme & Configuration Duplication Guide

Complete guide to duplicate the **CAAiWeb UI design** (theme, colors, layout, configuration) to another Angular 19 project.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Project Setup](#project-setup)
3. [Theme Configuration](#theme-configuration)
4. [Color Palette](#color-palette)
5. [CSS Variables](#css-variables)
6. [Tailwind Configuration](#tailwind-configuration)
7. [Layout Structure](#layout-structure)
8. [Component Styling](#component-styling)
9. [i18n Setup](#i18n-setup)
10. [Complete File Reference](#complete-file-reference)
11. [Quick Start Checklist](#quick-start-checklist)

---

## Prerequisites

### Required npm Packages

```bash
npm install primeng@^19.1.4 @primeng/themes@^19.1.4 primeicons@^7.0.0 primeflex@^4.0.0 @ngx-translate/core@^16.0.4 @ngx-translate/http-loader@^16.0.1 tailwindcss@^3.4.17 tailwindcss-primeui@^0.5.1
```

### Package Details

| Package | Version | Purpose |
|---------|---------|---------|
| `primeng` | ^19.1.4 | UI component library |
| `@primeng/themes` | ^19.1.4 | Theme presets (Aura, Lara, Nora) |
| `primeicons` | ^7.0.0 | Icon library |
| `primeflex` | ^4.0.0 | Grid and utility CSS |
| `@ngx-translate/core` | ^16.0.4 | Internationalization |
| `tailwindcss` | ^3.4.17 | Utility CSS framework |
| `tailwindcss-primeui` | ^0.5.1 | PrimeNG + Tailwind integration |

### Angular Project Requirements

- Angular 19.0.0+
- Standalone components
- SCSS support enabled

---

## Project Setup

### 1. Initialize Tailwind CSS

```bash
npx tailwindcss init
```

### 2. Configure tailwind.config.js

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      animation: {
        'spin-slow': 'spin 3s linear infinite',
      },
      boxShadow: {
        'primary': '0 2px 4px rgba(52, 194, 21, 0.3)',
        'card': '0 1px 3px rgba(0, 0, 0, 0.1)',
      }
    },
  },
  plugins: [
    require('tailwindcss-primeui'),
  ],
}
```

---

## Theme Configuration

### App Config (app.config.ts)

Create `src/app.config.ts` with PrimeNG theme setup:

```typescript
import { HTTP_INTERCEPTORS, HttpClient, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { ApplicationConfig } from '@angular/core';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeng/themes/aura';
import { definePreset } from '@primeng/themes';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { provideTranslateService, TranslateLoader } from '@ngx-translate/core';
import { appRoutes } from './app.routes';

const MyPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '{blue.50}',
      100: '{blue.100}',
      200: '{blue.200}',
      300: '{blue.300}',
      400: '{blue.400}',
      500: '{blue.500}',
      600: '{blue.600}',
      700: '{blue.700}',
      800: '{blue.800}',
      900: '{blue.900}',
      950: '{blue.950}'
    },
    overlay: {
      modal: {
        borderRadius: '1.5rem'
      },
      popover: {
        borderRadius: '10px'
      }
    },
    colorScheme: {
      light: {
        surface: {
          0: 'color-mix(in srgb, {primary.950}, white 100%)',
          50: 'color-mix(in srgb, {primary.950}, white 95%)',
          100: 'color-mix(in srgb, {primary.950}, white 90%)',
          200: 'color-mix(in srgb, {primary.950}, white 80%)',
          300: 'color-mix(in srgb, {primary.950}, white 70%)',
          400: 'color-mix(in srgb, {primary.950}, white 60%)',
          500: 'color-mix(in srgb, {primary.950}, white 50%)',
          600: 'color-mix(in srgb, {primary.950}, white 40%)',
          700: 'color-mix(in srgb, {primary.950}, white 30%)',
          800: 'color-mix(in srgb, {primary.950}, white 20%)',
          900: 'color-mix(in srgb, {primary.950}, white 10%)',
          950: 'color-mix(in srgb, {primary.950}, white 5%)'
        }
      },
      dark: {
        surface: {
          0: 'color-mix(in srgb, var(--surface-ground), white 100%)',
          50: 'color-mix(in srgb, var(--surface-ground), white 95%)',
          100: 'color-mix(in srgb, var(--surface-ground), white 90%)',
          200: 'color-mix(in srgb, var(--surface-ground), white 80%)',
          300: 'color-mix(in srgb, var(--surface-ground), white 70%)',
          400: 'color-mix(in srgb, var(--surface-ground), white 60%)',
          500: 'color-mix(in srgb, var(--surface-ground), white 50%)',
          600: 'color-mix(in srgb, var(--surface-ground), white 40%)',
          700: 'color-mix(in srgb, var(--surface-ground), white 30%)',
          800: 'color-mix(in srgb, var(--surface-ground), white 20%)',
          900: 'color-mix(in srgb, var(--surface-ground), white 10%)',
          950: 'color-mix(in srgb, var(--surface-ground), white 5%)'
        }
      }
    }
  }
});

export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, "assets/i18n/", ".json");
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(
      appRoutes,
      withInMemoryScrolling({
        anchorScrolling: 'enabled',
        scrollPositionRestoration: 'top'
      })
    ),
    provideHttpClient(withInterceptorsFromDi()),
    provideTranslateService({
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpClient],
      },
      defaultLanguage: 'en',
    }),
    provideAnimationsAsync(),
    providePrimeNG({ 
      theme: { 
        preset: MyPreset, 
        options: { darkModeSelector: '.app-dark' } 
      }
    }),
  ]
};
```

### Theme Settings

| Setting | Value |
|---------|-------|
| Default Preset | Aura |
| Primary Color | Blue |
| Dark Mode Selector | `.app-dark` |
| Modal Border Radius | 1.5rem |
| Popover Border Radius | 10px |

---

## Color Palette

### Brand Colors (CSS Variables)

Add to `src/styles.scss`:

```scss
:root {
  /* Brand Colors */
  --brightGrn: #34c215;      /* Primary action buttons, highlights */
  --green: #115500;           /* Success states, active states */
  --darkGrn: #18590A;         /* Dark buttons, emphasis */
  --titleGrn: #68965E;        /* Titles, secondary emphasis */
  --iconClr: #BED9B8;         /* Icon backgrounds */
  
  /* Neutrals */
  --white: #ffffff;
  --halfWhite: rgba(255, 255, 255, 0.5);
  --content: #737373;         /* Content text */
  
  /* Utilities */
  --radius3: 3px;
  --radius10: 10px;
  --radius50: 50px;
  
  /* Overlays */
  --lgtBlack: rgba(0, 0, 0, 0.25);
  --lgtBlackNew: rgba(0, 0, 0, 0.4);
  --halfBlack: rgba(0, 0, 0, 0.5);
}
```

### Button Utility Classes

```scss
.white-btn {
  background: #ffffff;
  color: #115500;
  border: 1px solid #115500;
  padding: 0.5rem 1rem;
  border-radius: var(--radius3);
  cursor: pointer;
}

.grn-btn {
  background: #34c215;
  color: #ffffff;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: var(--radius3);
  cursor: pointer;
}

.grn-outline-btn {
  background: transparent;
  color: #34c215;
  border: 1px solid #34c215;
  padding: 0.5rem 1rem;
  border-radius: var(--radius3);
  cursor: pointer;
  
  &:hover {
    background: #115500;
    color: #ffffff;
  }
}
```

### Complete Color Reference

| Variable | Hex Code | Usage |
|----------|----------|-------|
| `--brightGrn` | `#34c215` | Primary action buttons |
| `--green` | `#115500` | Success, active states |
| `--darkGrn` | `#18590A` | Dark emphasis |
| `--titleGrn` | `#68965E` | Titles |
| `--iconClr` | `#BED9B8` | Icon backgrounds |
| `--white` | `#ffffff` | White backgrounds |
| `--halfWhite` | `rgba(255, 255, 255, 0.5)` | Semi-transparent |
| `--content` | `#737373` | Body text |
| `--radius3` | `3px` | Small border radius |
| `--radius10` | `10px` | Medium border radius |
| `--radius50` | `50px` | Pill shape radius |

---

## CSS Variables

### src/styles.scss

```scss
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500&display=swap');

:root {
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  line-height: 1.2;
  font-weight: 300;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  
  /* Brand Colors */
  --brightGrn: #34c215;
  --green: #115500;
  --darkGrn: #18590A;
  --titleGrn: #68965E;
  --iconClr: #BED9B8;
  --white: #ffffff;
  --halfWhite: rgba(255, 255, 255, 0.5);
  --content: #737373;
  
  /* Utilities */
  --radius3: 3px;
  --radius10: 10px;
  --radius50: 50px;
  --lgtBlack: rgba(0, 0, 0, 0.25);
  --lgtBlackNew: rgba(0, 0, 0, 0.4);
  --halfBlack: rgba(0, 0, 0, 0.5);
}

* {
  box-sizing: border-box;
}

html {
  font-size: 14px;
}

body {
  margin: 0;
  padding: 0;
  overflow-x: hidden;
}

a {
  text-decoration: none;
  color: inherit;
}

/* Button Utilities */
.white-btn {
  background: #ffffff;
  color: #115500;
  border: 1px solid #115500;
  padding: 0.5rem 1rem;
  border-radius: var(--radius3);
  cursor: pointer;
}

.grn-btn {
  background: #34c215;
  color: #ffffff;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: var(--radius3);
  cursor: pointer;
}

.grn-outline-btn {
  background: transparent;
  color: #34c215;
  border: 1px solid #34c215;
  padding: 0.5rem 1rem;
  border-radius: var(--radius3);
  cursor: pointer;
  
  &:hover {
    background: #115500;
    color: #ffffff;
  }
}

/* Scrollbar Styling */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
}

::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #555;
}
```

---

## Tailwind Configuration

### src/tailwind.css

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer components {
  .card {
    @apply bg-white rounded-lg shadow-card p-4;
  }
  
  .landing-container {
    @apply container mx-auto px-4 max-w-7xl;
  }
  
  .badge {
    @apply px-3 py-1 rounded-full text-sm bg-surface-100;
  }
  
  .button-primary {
    @apply flex items-center gap-2 shadow-primary px-4 py-2 rounded;
  }
  
  .button {
    @apply px-4 py-2 rounded transition-colors hover:bg-surface-200;
  }
  
  .pattern {
    background: linear-gradient(
      135deg,
      rgba(255, 255, 255, 0.2) 0%,
      rgba(255, 255, 255, 0) 60%
    );
    backdrop-filter: blur(30px);
    -webkit-backdrop-filter: blur(30px);
    border: 1px solid rgba(255, 255, 255, 0.3);
  }
}
```

### src/tailwind.config.js

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#e0e7f5',
          100: '#c4cfea',
          200: '#a5c2e0',
          300: '#87b5d5',
          400: '#6aa8cb',
          500: '#4d9bc1',
          600: '#308eb7',
          700: '#137fad',
          800: '#0070a3',
          900: '#00619c',
          950: '#004d7a',
        },
        brightGrn: '#34c215',
        green: '#115500',
        darkGrn: '#18590A',
        titleGrn: '#68965E',
        iconClr: '#BED9B8',
      },
      animation: {
        'spin-slow': 'spin 3s linear infinite',
        'fade-in': 'fadeIn 0.3s ease-in-out',
      },
      boxShadow: {
        'primary': '0 2px 4px rgba(52, 194, 21, 0.3)',
        'card': '0 1px 3px rgba(0, 0, 0, 0.1)',
        'modal': '0 4px 20px rgba(0, 0, 0, 0.15)',
      },
      borderRadius: {
        'radius3': '3px',
        'radius10': '10px',
        'radius50': '50px',
      },
    },
  },
  plugins: [
    require('tailwindcss-primeui'),
  ],
}
```

---

## Layout Structure

### 3-Layer Architecture

```
┌─────────────────────────────────────────────────┐
│  LAYER 1: TOPBAR                                │
│  - Logo, Search, User Profile, Notifications    │
├──────────────┬──────────────────────────────────┤
│              │                                   │
│  LAYER 2:   │     LAYER 3: CONTENT AREA        │
│  SIDEBAR     │                                   │
│              │     Your Component Shows Here    │
│  - Navigation│                                  │
│  - Menu      │     ┌──────────────────────┐     │
│  - Icons     │     │   Page Title         │     │
│              │     │   ─────────────────   │     │
│              │     │   [Table/Form/Data]   │     │
│              │     │                       │     │
│              │     └──────────────────────┘     │
│              │                                   │
└──────────────┴──────────────────────────────────┘
```

### Layout Directory Structure

```
src/assets/layout/
├── _sass_variables.scss          # Breakpoints, widths
├── layout.scss                   # Main layout styles
├── layout-dark.scss              # Dark mode layout
└── variables/
    ├── _common.scss              # Shared variables
    ├── _light.scss               # Light theme
    └── _dark.scss                # Dark theme
```

### Sidebar Directory

```
src/assets/layout/sidebar/
├── sidebar.component.html
├── sidebar.component.scss
├── sidebar.module.ts
├── _menu.scss
├── _menu_light.scss
├── _menu_dark.scss
└── themes/
    ├── _theme.scss
    ├── _menu_light.scss
    └── _menu_dark.scss
```

### Topbar Directory

```
src/assets/layout/topbar/
├── topbar.component.html
├── topbar.component.scss
├── topbar.module.ts
└── themes/
    ├── _topbar_light.scss
    └── _topbar_dark.scss
```

### Layout Variables

#### _sass_variables.scss

```scss
// Breakpoints
$breakpoint: 992px;

// Sidebar
$sidebarWidth: 280px;
$sidebarMobileWidth: 70px;
```

#### _common.scss

```scss
:root {
  --topbar-height: 60px;
  --sidebar-width: 280px;
  --sidebar-mobile-width: 70px;
  --breakpoint: 992px;
}
```

#### _light.scss

```scss
:root {
  --surface-background: #f8f9fa;
  --surface-card: #ffffff;
  --text-color: #495057;
  --text-color-secondary: #6c757d;
  --surface-border: #dee2e6;
}
```

#### _dark.scss

```scss
.app-dark {
  --surface-background: #121212;
  --surface-card: #1e1e1e;
  --text-color: #e4e4e7;
  --text-color-secondary: #a1a1aa;
  --surface-border: #3f3f46;
}
```

### Sidebar Theme

#### _theme.scss (Light Mode)

```scss
:root {
  --d-sidebar-bg-color: #ffffff;
  --d-sidebar-bg-color-alt: #ffffff;
  --d-sidebar-border: 1px solid var(--surface-border);
  --d-app-name-color: var(--p-surface-950);
  --d-menu-separator-border: 1px solid var(--p-surface-300);
  --d-menuitem-root-text-color: var(--p-surface-700);
  --d-menuitem-text-color: var(--p-surface-500);
  --d-menuitem-text-hover-color: var(--p-surface-300);
  --d-menuitem-hover-bg: rgba(255, 255, 255, 0.64);
  --d-menuitem-active-bg: #ffffff;
  --d-menuitem-active-text-color: var(--p-surface-950);
  --d-menuitem-focus-shadow: 0 0 0 0.2rem rgba(255, 255, 255, 0.1);
}
```

#### _theme.scss (Dark Mode)

```scss
.app-dark {
  --d-sidebar-bg-color: var(--p-surface-950);
  --d-sidebar-bg-color-alt: var(--p-surface-950);
  --d-sidebar-border: 1px solid var(--p-surface-700);
  --d-app-name-color: var(--p-surface-0);
  --d-menu-separator-border: 1px solid var(--p-surface-700);
  --d-menuitem-root-text-color: rgba(255, 255, 255, 0.48);
  --d-menuitem-text-color: rgba(255, 255, 255, 0.48);
  --d-menuitem-text-hover-color: rgba(255, 255, 255, 0.75);
  --d-menuitem-hover-bg: rgba(255, 255, 255, 0.06);
  --d-menuitem-active-bg: rgba(255, 255, 255, 0.12);
  --d-menuitem-active-text-color: #ffffff;
  --d-menuitem-focus-shadow: 0 0 0 1px var(--p-primary-50);
}
```

### Topbar Theme

#### _topbar_light.scss

```scss
:root {
  --topbar-bg: #ffffff;
  --topbar-menu-button-bg: var(--p-surface-100);
  --topbar-menu-button-hover-bg: var(--p-surface-200);
  --topbar-item-text-color: var(--text-color);
  --topbar-item-hover-bg: var(--p-surface-200);
}
```

#### _topbar_dark.scss

```scss
.app-dark {
  --topbar-bg: var(--p-surface-900);
  --topbar-menu-button-bg: var(--p-surface-800);
  --topbar-menu-button-hover-bg: var(--p-surface-700);
  --topbar-item-text-color: var(--p-surface-0);
  --topbar-item-hover-bg: var(--p-surface-700);
}
```

---

## Component Styling

### Component SCSS Patterns

#### Card Component

```scss
.card {
  background: var(--surface-card);
  border-radius: var(--radius10);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.card-title {
  font-size: 1.25rem;
  font-weight: 500;
  color: var(--text-color);
}
```

#### Form Fields

```scss
.p-field {
  margin-bottom: 1.5rem;
}

.p-field label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 400;
  color: var(--text-color);
}

.p-inputtext {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--surface-border);
  border-radius: var(--radius3);
  
  &:focus {
    outline: none;
    border-color: var(--brightGrn);
    box-shadow: 0 0 0 2px rgba(52, 194, 21, 0.2);
  }
}
```

#### Table Styling

```scss
.p-datatable {
  .p-datatable-header {
    background: var(--surface-card);
    border: none;
    padding: 1rem;
  }
  
  .p-datatable-thead > tr > th {
    background: var(--surface-100);
    color: var(--text-color);
    font-weight: 500;
    padding: 1rem;
  }
  
  .p-datatable-tbody > tr {
    background: var(--surface-card);
    
    &:hover {
      background: var(--surface-50);
    }
  }
  
  .p-datatable-tbody > tr > td {
    padding: 1rem;
    border-bottom: 1px solid var(--surface-border);
  }
}
```

#### Button Styles

```scss
.button-container {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 1rem;
  gap: 0.5rem;
}

.p-button {
  &.p-button-success {
    background: var(--brightGrn);
    border-color: var(--brightGrn);
  }
  
  &.p-button-secondary {
    background: var(--p-surface-100);
    border-color: var(--p-surface-200);
    color: var(--text-color);
  }
}
```

---

## i18n Setup

### Create Translation Files

```
src/assets/i18n/
├── en.json
└── [locale].json
```

### en.json Example

```json
{
  "APP": {
    "NAME": "Application Name",
    "HOME": "Home",
    "PROFILE": "Profile",
    "SETTINGS": "Settings",
    "LOGOUT": "Logout"
  },
  "ROLE_MASTER": {
    "ROLE-MASTER": "Role Master",
    "MNG_RLE_MASTER": "Manage Role Master",
    "ROLE_CODE": "Role Code",
    "ROLE_NAME": "Role Name",
    "ASSOCIATED": "Associated Features",
    "SCREEN_ACCESS_NAME": "Feature Name",
    "ROLE_DELETE_ACCESS": "Delete",
    "ROLE_EDIT_ACCESS": "Edit",
    "ROLE_VIEW_ACCESS": "View",
    "ROLE_DEL_MSG": "Role User Deleted successfully.",
    "ROLE_EMPTY_MSG": "RoleCode, RoleName is Empty",
    "SELECT_ONE": "Please select at least one permission",
    "ROLE_SUCCESS": "Role created successfully",
    "SEARCH_ROLE": "Search Role"
  },
  "BUTTONS": {
    "ADD": "Add",
    "EDIT": "Edit",
    "DELETE": "Delete",
    "SAVE": "Save",
    "CANCEL": "Cancel",
    "SEARCH": "Search",
    "RESET": "Reset"
  },
  "MESSAGES": {
    "SUCCESS": "Success",
    "ERROR": "Error",
    "WARNING": "Warning",
    "INFO": "Info",
    "CONFIRM_DELETE": "Are you sure you want to delete this item?",
    "NO_RECORDS": "No records found"
  }
}
```

---

## Complete File Reference

### Files to Copy

| Category | Source Path | Destination | Purpose |
|----------|-------------|-------------|---------|
| Config | `src/app.config.ts` | `src/app.config.ts` | PrimeNG theme setup |
| Styles | `src/styles.scss` | `src/styles.scss` | Global CSS variables |
| Tailwind | `src/tailwind.config.js` | `src/tailwind.config.js` | Tailwind configuration |
| Tailwind CSS | `src/tailwind.css` | `src/tailwind.css` | Tailwind directives |
| Layout | `src/assets/layout/` | `src/assets/layout/` | All layout SCSS files |
| Translations | `src/assets/i18n/en.json` | `src/assets/i18n/en.json` | i18n strings |
| Components | `src/app/layout/` | `src/app/layout/` | Layout components (topbar, sidebar) |

### Files to Modify

| File | Modification |
|------|-------------|
| `src/app.routes.ts` | Add application routes |
| `src/environments/environment.ts` | Add API base URL |
| `angular.json` | Add styles array for SCSS files |

### angular.json Styles Configuration

```json
{
  "$schema": "./node_modules/@angular/cli/lib/config/schema.json",
  "projects": {
    "your-project": {
      "architect": {
        "build": {
          "options": {
            "styles": [
              "node_modules/primeicons/primeicons.css",
              "node_modules/primeng/resources/primeng.min.css",
              "src/styles.scss",
              "src/tailwind.css"
            ]
          }
        }
      }
    }
  }
}
```

---

## Quick Start Checklist

- [ ] 1. Install npm packages
- [ ] 2. Initialize Tailwind CSS
- [ ] 3. Copy `tailwind.config.js`
- [ ] 4. Copy `tailwind.css`
- [ ] 5. Copy `styles.scss`
- [ ] 6. Update `app.config.ts` with PrimeNG theme
- [ ] 7. Create `src/assets/layout/` structure with all SCSS files
- [ ] 8. Copy translation files to `src/assets/i18n/`
- [ ] 9. Update `angular.json` styles array
- [ ] 10. Copy layout components (`src/app/layout/`)
- [ ] 11. Configure routes in `app.routes.ts`
- [ ] 12. Test theme application

---

## Available Theme Presets

| Preset | Description |
|--------|-------------|
| **Aura** | Modern, soft design (default) |
| **Lara** | Clean, professional design |
| **Nora** | Minimal, elegant design |

### Available Primary Colors

`noir`, `emerald`, `green`, `lime`, `orange`, `amber`, `yellow`, `teal`, `cyan`, `sky`, `blue`, `indigo`, `violet`, `purple`, `fuchsia`, `pink`, `rose`

### Changing Primary Color

To change the primary color, update the `primary` object in `MyPreset`:

```typescript
const MyPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '{green.50}',   // Change from {blue.50}
      100: '{green.100}',
      // ... update all values
    }
  }
});
```

---

## Troubleshooting

### Theme Not Applied
- [ ] Check `darkModeSelector` matches your class
- [ ] Verify PrimeNG styles are loaded in `angular.json`
- [ ] Ensure styles are imported in correct order

### Colors Not Showing
- [ ] Ensure CSS variables are defined in `:root`
- [ ] Check SCSS compilation is working
- [ ] Verify variable names match (case-sensitive)

### Layout Issues
- [ ] Verify layout SCSS files are imported
- [ ] Check breakpoint variables match Tailwind config
- [ ] Ensure layout component structure is correct

### Common Issues

| Issue | Solution |
|-------|----------|
| Styles not loading | Check angular.json styles array order |
| Dark mode not working | Verify `.app-dark` class is applied |
| PrimeNG components unstyled | Import PrimeNG theme in app.config.ts |
| Icons not showing | Import primeicons.css in angular.json |

---

## Additional Resources

### Related Documentation
- [PrimeNG Themes](https://primeng.org/themes)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Angular i18n](https://angular.io/guide/i18n-overview)

### Version Information

| Package | Version Used |
|---------|--------------|
| Angular | ^19.0.0 |
| PrimeNG | ^19.1.4 |
| @primeng/themes | ^19.1.4 |
| Tailwind CSS | ^3.4.17 |
| PrimeIcons | ^7.0.0 |
