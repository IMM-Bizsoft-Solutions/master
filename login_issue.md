# Login Screen Issues, Resolutions & Architectural Approach

This document outlines the issues identified, our overall implementation plan, and the architectural approach taken to fix the authentication flow.

---

## 1. Overall Architectural Approach & Implementation Plan

To ensure security, code maintainability, and standard Angular UX patterns, the following approach was taken:

```mermaid
graph TD
    A[Unauthenticated Request] -->|Auth Guard Checks Token| B{Token Exists?}
    B -->|No| C[Redirect to /auth/login]
    B -->|Yes| D[Allow Navigation to Main Modules]
    C -->|Successful Login| E[Save JWT to LocalStorage & Navigate]
    E --> D
```

1. **API Centralization**: Created environment files (`environment.ts` and `environment.prod.ts`) to avoid hardcoding `http://localhost:8000/api` URLs in individual service files.
2. **Main Route Protection**: Introduced a functional `authGuard` registered at the root layout router-outlet level, instantly securing all core modules (`/ledgers`, `/items`, `/customers`, etc.).
3. **Modal to Page Transition**: Refactored the authentication components to render as styled card pages within the `AuthLayout` rather than popping up inside modal wrappers.
4. **Standalone Alignment**: Removed legacy Angular NgModule files (`login.module.ts`) and configured the standalone components with their direct PrimeNG and Angular router/form imports.
5. **Forgot/Reset Route Alignment**: Mapped `/auth/forgot-pwd` to a brand-new `ForgotPasswordComponent` which requests the reset token, and `/auth/confirm-password` to the `ResetPasswordComponent` which handles the password update form (matching the query parameters sent by the backend email link).

---

## 2. Specific Login Screen Issues & Resolutions

### A. Dialog Modal to Centered Page Card UX
- **The Issue**: The `LoginComponent` template used a `<p-dialog>` modal wrapper. Since `AuthLayout` is a full-page layout centering its children, this caused the login box to render as a tiny popup modal with a dark backdrop inside an empty screen. Closing the dialog left the user on a blank page with no UI.
- **The Resolution**:
  - Removed the `<p-dialog>` wrapper from `login.component.html`.
  - Implemented a centered card container using PrimeFlex and Tailwind-compatible utility classes. The login screen is now a full page card that sits nicely within the `AuthLayout`.
  - Integrated `<p-toast>` within the template to allow the display of messages from `MessageService`.

### B. Standalone Component Configuration & Compilation Conflicts
- **The Issue**:
  - The login component was marked as `standalone: true` in `login.component.ts`, but its imports array only contained `CommonModule`. It was using PrimeNG elements (`<p-dialog>`, `<p-button>`, `pInputText`) and `[(ngModel)]` without importing their respective Angular or PrimeNG modules, leading to silent template failures.
  - A redundant `login.module.ts` declared `LoginComponent` in its NgModule, which is a direct syntax conflict in Angular since standalone components cannot be declared in NgModules.
- **The Resolution**:
  - Added all necessary standalone imports in `login.component.ts`:
    - `FormsModule` (for `[(ngModel)]`)
    - `RouterModule` (for `routerLink` transitions)
    - `InputTextModule` (for `pInputText`)
    - `ButtonModule` (for `pButton`)
    - `ToastModule` (for `<p-toast>`)
    - `TranslateModule` (for localization filters)
  - Removed `NO_ERRORS_SCHEMA` from the component config to ensure compilation issues are caught at build-time.
  - Deleted the conflicting `login.module.ts` file.

### C. Hardcoded API URL
- **The Issue**: The service endpoint `http://localhost:8000/api/auth` was hardcoded inside `login.component.ts`.
- **The Resolution**:
  - Created development and production environment configuration files under `src/environments/`.
  - Modified `login.component.ts` to import `environment` and construct the login route using `environment.apiUrl`.

### D. Redirect for Authenticated Users
- **The Issue**: If a user was already logged in, visiting `/auth/login` would display the login form anyway.
- **The Resolution**:
  - Added an `ngOnInit` hook in `login.component.ts` that checks if the `access_token` key is present in `localStorage`. If found, it automatically redirects the user to the protected `/ledgers` home route.
