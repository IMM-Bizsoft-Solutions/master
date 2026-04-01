# Frontend - Masters Module (Angular 19 + PrimeNG 19)

## Overview
Frontend handles UI for all masters using Angular 19 and PrimeNG 19.

## Features
- List view (table)
- Create/Edit forms
- Search & filter
- Validation
- Status toggle (Active/Inactive)

## PrimeNG Components

- p-table → listing
- p-inputText → text input
- p-dropdown → selection
- p-textarea → long text
- p-inputNumber → numeric fields
- p-checkbox → boolean
- p-button → actions
- p-dialog → modal forms
- p-toast → notifications
## Components
## Code Structure Rules

- Do NOT use inline templates in components
- Do NOT use inline styles in components
- Always separate files:

  - component.ts → logic
  - component.html → template
  - component.css → styles

- Always use:
  - templateUrl instead of template
  - styleUrls instead of styles

- Follow Angular naming conventions:
  - customers-form.component.ts
  - customers-form.component.html
  - customers-form.component.css

- Do NOT mix HTML/CSS inside TypeScript files
## Folder Structure

frontend/
 └── src/
     └── app/
         ├── core/                 # global services, interceptors
         ├── shared/               # reusable components
         ├── features/
         │   └── masters/
         │       ├── ledger-master/
         │       │   ├── ledger-list/
         │       │   ├── ledger-form/
         │       │   └── ledger.service.ts
         │       │
         │       ├── customer-vendor-master/
         │       │   ├── party-list/
         │       │   ├── party-form/
         │       │   └── party.service.ts
         │       │
         │       ├── product-item-master/
         │       │   ├── item-list/
         │       │   ├── item-form/
         │       │   └── item.service.ts
         │       │
         │       └── models/       # TypeScript interfaces
         │
         ├── app.routes.ts
         └── app.config.ts


## UX Rules
- Use PrimeNG for all UI
- Responsive desktop-first design
- Clear validation messages
