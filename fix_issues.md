# Master Module - Authentication Fixes

This document outlines the recent fixes and architectural updates applied to the authentication flow, specifically addressing bugs in the password reset process, frontend routing, and backend hashing mechanics.

## 1. Frontend Routing and Email Links
**Files Modified:**
- `backend/app/services/email_service.py`
- `frontend/src/app/layout/auth.routes.ts`
- `frontend/src/app/layout/components/confirm-password/confirm-password.component.ts`

**What was changed:**
- Updated the backend email template to generate a link pointing to `/auth/confirm-password?u={user_id}&t={token}` instead of just `/reset-password`.
- Renamed the route path from `'reset-password'` to `'confirm-password'` in `auth.routes.ts` (still mapped to `ResetPasswordComponent`).
- Updated the fallback redirect in `ConfirmPasswordComponent` to navigate to `/auth/confirm-password`.

**Why it was changed:**
The generated email link was missing the `/auth/` parent path, leading to 404 errors. Furthermore, to align with the desired UX flow, the route name was explicitly updated to "confirm-password" to match the user's intent.

## 2. Frontend Dependency Injection Fix
**File Modified:**
- `frontend/src/app/layout/components/reset-password/reset-password.component.ts`

**What was changed:**
- Added `MessageService` to the `providers` array in the `@Component` decorator.

**Why it was changed:**
The browser console was throwing a `NullInjectorError: No provider for _MessageService!`. Because `ResetPasswordComponent` is a standalone component, it requires its dependencies to be explicitly provided. Adding the provider fixed the crash and allowed PrimeNG toast notifications to work.

## 3. Backend Pydantic Serialization Crash (500 Error -> CORS Error)
**File Modified:**
- `backend/app/routers/auth.py`

**What was changed:**
- Changed the `response_model` from `LoginResponse` to `SimpleResponse` for both the `/verify-token` and `/reset-password` endpoints.
- Updated the return statements to use `SimpleResponse` instead of `LoginResponse`.

**Why it was changed:**
The backend was crashing with a 500 Internal Server Error, which the browser misrepresented as a CORS error. The root cause was a Pydantic `ValidationError`: the endpoints were returning simple success messages or dicts, but FastAPI was trying to validate them against the `LoginResponse` schema (which strictly requires a `user` object and an `access_token` inside the `result` field). Switching to `SimpleResponse` safely resolves the serialization mismatch.

## 4. Passlib / Bcrypt Compatibility Bug
**File Modified:**
- `backend/app/core/security.py`

**What was changed:**
- Completely removed the unmaintained `passlib` library dependency.
- Rewrote `verify_password` and `get_password_hash` to use the standard `bcrypt` library directly.

**Why it was changed:**
When attempting to hash a new password during the reset flow, the server crashed with `ValueError: password cannot be longer than 72 bytes, truncate manually if necessary`. This is a well-known bug caused by `passlib` attempting to run a legacy internal safety check (`detect_wrap_bug`) that is entirely incompatible with modern `bcrypt` (v4.0.0+) and Python 3.12+. Replacing `passlib` with direct `bcrypt` calls resolves the crash while maintaining identical security hashing standards.

## Note on Architecture (Frontend vs Backend Hashing)
As discussed during the session, it was confirmed that **sending the plain text password from the UI over an encrypted HTTPS connection and hashing it in the backend API is the correct, industry-standard approach.** Hashing on the frontend provides no additional security and creates vulnerabilities (since a stolen frontend hash could be directly submitted to the API).
