# FRONTEND-PATTERN.md

## Project: CAAiWeb - Angular 19 Enterprise Application

**Version**: 1.0 | **Last Updated**: April 2026 | **Framework**: Angular 19 + PrimeNG 19

---

## TABLE OF CONTENTS

1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Directory Structure](#3-directory-structure)
4. [Theming & Color Patterns](#4-theming--color-patterns)
5. [UI Component Patterns](#5-ui-component-patterns)
6. [Service Patterns](#6-service-patterns)
7. [Route Configuration Patterns](#7-route-configuration-patterns)
8. [Form & Validation Patterns](#8-form--validation-patterns)
9. [API Integration Patterns](#9-api-integration-patterns)
10. [Translation Patterns](#10-translation-patterns)
11. [State Management](#11-state-management)
12. [Authentication & Guards](#12-authentication--guards)
13. [LOV (List of Values) Pattern](#13-lov-list-of-values-pattern)
14. [File Upload Pattern](#14-file-upload-pattern)
15. [Dashboard Pattern](#15-dashboard-pattern)
16. [Landing Page Pattern](#16-landing-page-pattern)
17. [Dialog/Popup Pattern](#17-dialogpopup-pattern)
18. [List Component Pattern](#18-list-component-pattern)
19. [Manage Component Pattern](#19-manage-component-pattern)
20. [CSS Styling Patterns](#20-css-styling-patterns)
21. [Responsive Design](#21-responsive-design)
22. [Create Duplicate Module Guide](#22-create-duplicate-module-guide)
23. [PrimeNG Module Reference](#23-primeng-module-reference)
24. [Translation Keys Reference](#24-translation-keys-reference)
25. [Checklist for New Module](#25-checklist-for-new-module)

---

## 1. PROJECT OVERVIEW

**CAAiWeb** is an enterprise Angular 19 application for company registration management. It supports multiple company types (Pvt Ltd, LLP, OPC, NGO) with:

- Public landing pages
- User authentication (login, signup, payment)
- Admin dashboard with charts
- Company registration management (CRUD operations)
- User & role management
- Dynamic theming (light/dark mode)
- Multi-language support

---

## 2. TECH STACK

| Category | Technology | Version |
|----------|------------|---------|
| Framework | Angular | 19.0.0 |
| UI Library | PrimeNG | 19.1.4 |
| Icons | PrimeIcons | 7.0.0 |
| Styling | SCSS + Tailwind CSS | 3.4.17 |
| Charts | Chart.js | 4.3.0 |
| Translation | ngx-translate | 16.0.4 |
| Build Tool | Angular CLI | 19.0.6 |
| State | Angular Signals | Native |
| Forms | Template-driven + Reactive | Native |

---

## 3. DIRECTORY STRUCTURE

```
src/
├── app/
│   ├── app-services/                    # Core services (root-level)
│   │   ├── guards/                     # Route guards
│   │   │   ├── auth.guard.ts
│   │   │   ├── auth-load.guard.ts
│   │   │   ├── auth-child.guard.ts
│   │   │   ├── no-auth.guard.ts
│   │   │   └── role.guard.ts
│   │   ├── pipes/                      # Custom pipes
│   │   │   ├── custom-date.pipe.ts
│   │   │   └── display-lov-text.pipe.ts
│   │   ├── activity-timer.helper.ts
│   │   ├── app-lov.service.ts
│   │   ├── app-login-service.ts
│   │   ├── app-model.ts
│   │   ├── app-navigation-tracker.ts
│   │   ├── app-systemsetting-service.ts
│   │   ├── app-user-authorization.service.ts
│   │   ├── app-web-api-service.ts
│   │   ├── auth.interceptor.ts
│   │   ├── auth.service.ts
│   │   ├── file-download.service.ts
│   │   └── plan-type.service.ts
│   │
│   ├── apps/                           # Authenticated modules
│   │   ├── dashboard/
│   │   ├── lov-master/
│   │   ├── plan-details/
│   │   ├── registration/               # Registration module
│   │   │   ├── registration-list.component.ts
│   │   │   ├── company.model.ts
│   │   │   ├── pvt-ltd-registration/
│   │   │   ├── llp-registration/
│   │   │   ├── opc-registration/
│   │   │   └── ngo-registration/
│   │   ├── system-setting/
│   │   ├── user-master/
│   │   └── user-role/
│   │
│   ├── layout/                         # Layout & auth components
│   │   ├── auth.routes.ts
│   │   ├── components/
│   │   │   ├── app.authlayout.ts
│   │   │   ├── app.breadcrumb.ts
│   │   │   ├── app.configurator.ts
│   │   │   ├── app.landinglayout.ts
│   │   │   ├── app.layout.ts
│   │   │   ├── app.menu.ts
│   │   │   ├── app.sidebar.ts
│   │   │   ├── app.topbar.ts
│   │   │   ├── confirm-password/
│   │   │   ├── google-sso-login/
│   │   │   ├── login/
│   │   │   ├── payment/
│   │   │   ├── reset-password/
│   │   │   ├── signup/
│   │   │   └── ui/
│   │   └── service/
│   │       └── layout.service.ts
│   │
│   ├── pages/                          # Public landing pages
│   │   ├── pages.routes.ts
│   │   ├── benefits/
│   │   ├── footer/
│   │   ├── header/
│   │   ├── heropov/                   # Hero carousel
│   │   ├── home/
│   │   ├── homeintro/
│   │   ├── keyfeatures/
│   │   ├── llp-home/
│   │   ├── ngo-home/
│   │   ├── opc-home/
│   │   ├── pvt-ltd-home/
│   │   └── sspov/
│   │
│   ├── lib/
│   ├── app.component.ts
│   ├── app.config.ts                   # PrimeNG theme config
│   └── app.routes.ts
│
├── assets/
│   ├── layout/                         # Layout SCSS
│   │   ├── layout.scss
│   │   ├── _main.scss
│   │   ├── _topbar.scss
│   │   ├── _sidebar.scss
│   │   ├── variables/
│   │   │   ├── _common.scss
│   │   │   ├── _light.scss
│   │   │   └── _dark.scss
│   │   └── ...
│   ├── demo/
│   └── i18n/
│       └── en.json
│
├── environments/
│   ├── environment.ts
│   └── environment.prod.ts
│
├── styles.scss                          # Global styles
├── tailwind.css
├── index.html
└── main.ts
```

---

## 4. THEMING & COLOR PATTERNS

### 4.1 Color Palette Summary

| Purpose | Light Mode | Dark Mode | CSS Variable |
|---------|-----------|-----------|--------------|
| Primary | `#3B82F6` | Blue variants | `var(--p-primary-color)` |
| Background | Gradient `#e0e7f5` | `#000C23` | `var(--surface-ground)` |
| Card | `rgba(255,255,255,0.64)` | `rgba(255,255,255,0.08)` | `var(--surface-card)` |
| Menu BG | `#1D4ED8` (primary-700) | Transparent | `var(--menu-bg-color)` |
| CTA Green | `#34c215` | Same | `--brightGrn` |
| CTA Hover | `#115500` | Same | `--green` |
| Text Body | `#737373` | Same | `--content` |
| Text Title | `#68965E` | Same | `--titleGrn` |
| Border | `var(--p-content-border-color)` | Same | `--surface-border` |

### 4.2 Global CSS Variables

**File**: `src/styles.scss:17-35`

```scss
:root {
    // Custom Application Colors
    --content: #737373;           // Body text color
    --brightGrn: #34c215;        // Primary CTA buttons
    --green: #115500;            // Button hover state
    --darkGrn: #18590A;          // Dark green accents
    --titleGrn: #68965E;         // Heading text color
    --iconClr: #BED9B8;         // Icon background color
    --white: #ffffff;
    --halfWhite: rgba(255, 255, 255, 0.5);
    
    // Utility Classes
    --radius3: 3px;
    --radius10: 10px;
    --radius50: 50px;
    --lgtBlack: rgba(0, 0, 0, 0.25);
    --lgtBlackNew: rgba(0, 0, 0, 0.4);
    --halfBlack: rgba(0, 0, 0, 0.5);
    --ease3s: all ease 0.3s;
}
```

### 4.3 Button Classes

```scss
.white-btn { 
    background: #ffffff !important; 
    color: #115500 !important; 
}

.grn-btn { 
    background: #34c215 !important; 
    color: #ffffff !important; 
}

.grn-outline-btn { 
    background: transparent; 
    border: 2px solid #34c215 !important; 
    text-decoration: none; 
    border-radius: 3px; 
    padding: 6px 20px; 
    transition: all ease 0.3s;
}
.grn-outline-btn:hover { 
    background: #115500 !important; 
    color: #ffffff !important; 
}
```

### 4.4 PrimeNG Theme Configuration

**File**: `src/app.config.ts:14-72`

```typescript
const MyPreset = definePreset(Aura, {
    semantic: {
        primary: {
            50: '{blue.50}',
            100: '{blue.100}',
            200: '{blue.200}',
            300: '{blue.300}',
            400: '{blue.400}',
            500: '{blue.500}',      // Main primary color
            600: '{blue.600}',
            700: '{blue.700}',
            800: '{blue.800}',
            900: '{blue.900}',
            950: '{blue.950}'
        },
        overlay: {
            modal: { borderRadius: '1.5rem' },
            popover: { borderRadius: '10px' }
        },
        colorScheme: {
            light: { surface: {...} },
            dark: { surface: {...} }
        }
    }
});
```

### 4.5 Layout Service Color Palette

**File**: `src/app/layout/service/layout.service.ts:55-96`

```typescript
bodyBackgroundPalette = {
    light: {
        noir: 'linear-gradient(180deg, #F4F4F5 0%, rgba(212, 212, 216, 0.12) 100%)',
        blue: 'linear-gradient(180deg, #e0e7f5 0%, rgba(170, 194, 239, 0.06) 111.26%)',
        green: 'linear-gradient(180deg, #e0f5e1 0%, rgba(170, 239, 172, 0.06) 111.26%)',
        violet: 'linear-gradient(180deg, #e9e0f5 0%, rgba(198, 170, 239, 0.06) 111.26%)',
        orange: 'linear-gradient(180deg, #f5e9e0 0%, rgba(239, 199, 170, 0.06) 111.26%)',
        rose: 'linear-gradient(180deg, #f5e0e3 0%, rgba(239, 170, 180, 0.06) 111.26%)',
        cyan: 'linear-gradient(180deg, #e0f2f5 0%, rgba(170, 229, 239, 0.06) 111.26%)',
        pink: 'linear-gradient(180deg, #f5e0eb 0%, rgba(239, 170, 205, 0.06) 111.26%)',
        red: 'linear-gradient(180deg, #f5e0e0 0%, rgba(239, 170, 170, 0.06) 111.26%)',
        amber: 'linear-gradient(180deg, #f5ede0 0%, rgba(239, 214, 170, 0.06) 111.26%)',
        yellow: 'linear-gradient(180deg, #f5f0e0 0%, rgba(239, 222, 170, 0.06) 111.26%)',
        lime: 'linear-gradient(180deg, #edf5e0 0%, rgba(212, 239, 170, 0.06) 111.26%)',
        emerald: 'linear-gradient(180deg, #e0f5ee 0%, rgba(170, 239, 216, 0.06) 111.26%)',
        teal: 'linear-gradient(180deg, #e0f5f3 0%, rgba(170, 239, 231, 0.06) 111.26%)',
        sky: 'linear-gradient(180deg, #e0eef5 0%, rgba(170, 217, 239, 0.06) 111.26%)',
        purple: 'linear-gradient(180deg, #ebe0f5 0%, rgba(206, 170, 239, 0.06) 111.26%)',
        fuchsia: 'linear-gradient(180deg, #f2e0f5 0%, rgba(230, 170, 239, 0.06) 111.26%)',
        indigo: 'linear-gradient(180deg, #e0e1f5 0%, rgba(170, 171, 239, 0.06) 111.26%)'
    },
    dark: {
        noir: '#09090b',
        blue: '#000C23',
        green: '#00231B',
        violet: '#0E0023',
        orange: '#231500',
        rose: '#230023',
        cyan: '#001E23',
        pink: '#230012',
        red: '#230000',
        amber: '#231600',
        yellow: '#231B00',
        lime: '#152300',
        emerald: '#002318',
        teal: '#00231F',
        sky: '#001823',
        purple: '#120023',
        fuchsia: '#1F0023',
        indigo: '#000123'
    }
}
```

---

## 5. UI COMPONENT PATTERNS

### 5.1 Component File Structure

```
component-name/
├── component-name.component.ts          # Main TypeScript
├── component-name.component.html        # Template
├── component-name.component.scss        # Styles
└── component-name.component.spec.ts     # Unit tests (optional)
```

### 5.2 Standalone Component Pattern

```typescript
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-component-name',
    standalone: true,
    imports: [
        CommonModule,
        ButtonModule,
        TableModule,
        FormsModule
    ],
    templateUrl: './component-name.component.html',
    styleUrl: './component-name.component.scss'
})
export class ComponentName {
    // Component logic
}
```

### 5.3 Component with Change Detection

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
    selector: 'app-optimized',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    // ...
})
export class OptimizedComponent {
    // Use signals for reactive state
}
```

### 5.4 Selector Patterns

```typescript
// Regular component
@Component({
    selector: 'app-my-component',
    // ...
})

// Attribute selector for layout
@Component({
    selector: '[app-sidebar]',
    // ...
})

// Multiple selectors
@Component({
    selector: '[app-menu], [app-menuitem]',
    // ...
})
```

---

## 6. SERVICE PATTERNS

### 6.1 Web API Service

**File**: `src/app/app-services/app-web-api-service.ts`

```typescript
@Injectable({ providedIn: 'root' })
export class WebApiService {
    private serviceURL = environment.serviceUrl;
    public loadingCounter: number = 0;

    constructor(
        private httpClient: HttpClient,
        private spinner: NgxSpinnerService
    ) {}

    private showHideProgress(show: boolean): void {
        if (show) {
            this.loadingCounter++;
            this.spinner.show();
        } else {
            this.loadingCounter--;
            if (this.loadingCounter <= 0) {
                this.loadingCounter = 0;
                this.spinner.hide();
            }
        }
    }

    async post<T = any>(url: string, data: any): Promise<T> {
        this.showHideProgress(true);
        try {
            return await firstValueFrom(
                this.httpClient.post<T>(this.serviceURL + url, data)
            );
        } finally {
            this.showHideProgress(false);
        }
    }

    async get<T = any>(url: string): Promise<T> {
        this.showHideProgress(true);
        try {
            return await firstValueFrom(
                this.httpClient.get<T>(this.serviceURL + url)
            );
        } finally {
            this.showHideProgress(false);
        }
    }

    async getBlob(url: string): Promise<Blob> {
        this.showHideProgress(true);
        try {
            return await firstValueFrom(
                this.httpClient.get(url, { responseType: 'blob' })
            );
        } finally {
            this.showHideProgress(false);
        }
    }

    async postBlob(url: string, data: any): Promise<Blob> {
        this.showHideProgress(true);
        try {
            return await firstValueFrom(
                this.httpClient.post(url, data, { responseType: 'blob' })
            );
        } finally {
            this.showHideProgress(false);
        }
    }

    postObserver<T = any>(url: string, data: any): Observable<T> {
        return this.httpClient.post<T>(this.serviceURL + url, data);
    }

    getObserver<T = any>(url: string): Observable<T> {
        return this.httpClient.get<T>(this.serviceURL + url);
    }
}
```

### 6.2 Auth Service Pattern

**File**: `src/app/app-services/auth.service.ts`

```typescript
@Injectable({ providedIn: 'root' })
export class AuthService {
    activateLogin = signal(false);
    authenticated = signal<boolean>(this.accessToken?.length > 0 ? true : false);

    constructor(
        private _webApiservice: WebApiService,
        public _router: Router,
        public lovService: AppLovService
    ) {}

    set accessToken(token: string) {
        localStorage.setItem('accessToken', token);
    }

    get accessToken(): string {
        return localStorage.getItem('accessToken') ?? '';
    }

    async signIn(userInput: any) {
        const response = await this._webApiservice.post('Login/ValidateLogin', userInput);
        if (response.status == 'SUCCESS' && response.result) {
            await this.afterLogin(response.result);
            return { status: true, returnUrl: this.attemptedUrl };
        }
        return { status: false, message: response?.message };
    }

    async afterLogin(userData: any) {
        this.accessToken = userData.token;
        await this.setAppContext(userData, false);
        this.authenticated.set(true);
    }

    signOut() {
        localStorage.clear();
        this.authenticated.set(false);
        this._router.navigateByUrl('/');
    }

    checkAuthentication(): boolean {
        if (this.accessToken == '') {
            this.loginPop(true);
            return false;
        }
        this.authenticated.set(true);
        return true;
    }
}
```

### 6.3 LOV Service Pattern

**File**: `src/app/app-services/app-lov.service.ts`

```typescript
@Injectable({ providedIn: 'root' })
export class AppLovService {
    LovList: any[] = [];

    async setLovInLocal() {
        let lovMaster = new LOVMaster();
        lovMaster.active = 'Y';
        await this._webApiservice.post('Frmwk/fetchLovs', lovMaster)
            .then((a) => (this.LovList = a.result));
        localStorage.setItem('appLovMaster', JSON.stringify(this.LovList));
    }

    async getLovByGrpCode(grpList: any) {
        if (this.LovList.length == 0 || this.LovList == null) {
            let lovData = localStorage.getItem('appLovMaster');
            let Lov = lovData ? JSON.parse(lovData) : null;
            if (Lov == null || Lov.length == 0) {
                await this.setLovInLocal();
            } else {
                this.LovList = Lov;
            }
        }

        let obj: any = {};
        this.LovList.forEach((a) => {
            if (grpList.includes(a.group)) {
                if (!obj[a.group]) {
                    obj[a.group] = [];
                }
                obj[a.group].push(a);
                obj[a.group] = obj[a.group].sort((a: any, b: any) => 
                    a.dispOrder - b.dispOrder);
            }
        });
        return obj;
    }

    getLovItemDescription(group: string, value: string, property: string = 'text') {
        let lovData = localStorage.getItem('appLovMaster');
        let Lov = lovData ? JSON.parse(lovData) : null;
        if (Lov != null && Lov.length > 0) {
            let data = Lov.filter((a: any) => a.group === group && a.value === value);
            if (data.length > 0) {
                return data[0][property];
            }
        }
        return value;
    }
}
```

### 6.4 System Setting Service

```typescript
@Injectable({ providedIn: 'root' })
export class AppSystemsettingService {
    constructor(private _webApiservice: WebApiService) {}

    async getSystemsetting(keyNames: string[]) {
        const res = await this._webApiservice.post('Frmwk/GetSystemSettingByKeys', keyNames);
        const result: Record<string, any[]> = {};
        
        if (res.result) {
            res.result.forEach((item: any) => {
                const key = item.keyName;
                if (!result[key]) {
                    result[key] = [];
                }
                result[key].push(item);
            });
        }
        return result;
    }
}
```

### 6.5 Layout Service

**File**: `src/app/layout/service/layout.service.ts`

```typescript
@Injectable({ providedIn: 'root' })
export class LayoutService {
    _config: layoutConfig = {
        preset: 'Aura',
        primary: 'green',
        surface: null,
        darkTheme: false,
        menuMode: 'static',
    };

    layoutConfig = signal<layoutConfig>(this._config);
    layoutState = signal<LayoutState>(this._state);

    isDarkTheme = computed(() => this.layoutConfig().darkTheme);
    isSidebarActive = computed(() => 
        this.layoutState().overlayMenuActive || 
        this.layoutState().staticMenuMobileActive || 
        this.layoutState().overlaySubmenuActive);

    updateLayoutState(newState: Partial<any>) {
        this.layoutState.update((prev) => ({ ...prev, ...newState }));
    }

    toggleDarkMode(config?: layoutConfig): void {
        const _config = config || this.layoutConfig();
        if (_config.darkTheme) {
            document.documentElement.classList.add('app-dark');
        } else {
            document.documentElement.classList.remove('app-dark');
        }
    }
}
```

---

## 7. ROUTE CONFIGURATION PATTERNS

### 7.1 Main App Routes

**File**: `src/app/apps/apps.routes.ts`

```typescript
import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
import { RegistrationListComponent } from './registration/registration-list.component';
import { ManagePvtLtdRegistrationComponent } from './registration/pvt-ltd-registration/manage/manage-pvtltd-registration.component';
import { UserRoleComponent } from './user-role/user-role.component';

export const appRoutes: Routes = [
    { path: 'dashboard', component: DashboardComponent },
    
    // Registration routes with screenCode data
    { 
        path: 'pvtregistrations',
        data: { screenCode: 'MNU_PVT_REGISTRATION' },
        component: RegistrationListComponent 
    },
    { 
        path: 'llpregistrations',
        data: { screenCode: 'MNU_LLP_REGISTRATION' },
        component: RegistrationListComponent 
    },
    { 
        path: 'opcregistrations',
        data: { screenCode: 'MNU_OPC_REGISTRATION' },
        component: RegistrationListComponent 
    },
    { 
        path: 'ngoregistrations',
        data: { screenCode: 'MNU_NGO_REGISTRATION' },
        component: RegistrationListComponent 
    },
    
    // Manage routes
    { path: 'managepvtregistration', component: ManagePvtLtdRegistrationComponent },
    { path: 'manage-llp-registration', component: ManageLlpRegistrationComponent },
    { path: 'manageopcregistration', component: ManageOpcRegistrationComponent },
    { path: 'managengoregistration', component: ManageNgoRegistrationComponent },
    
    // User management
    { path: 'user-role', component: UserRoleComponent },
    { path: 'manage-user-role', component: ManageUserRoleComponent },
    { path: 'user-master', component: UserMasterComponent },
    { path: 'manage-user-master', component: ManageUserMasterComponent },
    
    // LOV & Settings
    { path: 'lov-master', component: LovMasterComponent },
    { path: 'manage-lov-master', component: ManageLovMasterComponent },
    { path: 'system-setting', component: SystemSettingComponent },
];
```

### 7.2 Page Routes

**File**: `src/app/pages/pages.routes.ts`

```typescript
import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { PvtLtdHomeComponent } from './pvt-ltd-home/pvt-ltd-home.component';
import { LlpHomeComponent } from './llp-home/llp-home.component';
import { NgoHomeComponent } from './ngo-home/ngo-home.component';
import { OpcHomeComponent } from './opc-home/opc-home.component';
import { Notfound } from './notfound/notfound';

export const pagesRoutes: Routes = [
    { path: '', component: HomeComponent },
    { path: 'home', component: HomeComponent },
    { path: 'pvthome', component: PvtLtdHomeComponent },
    { path: 'llphome', component: LlpHomeComponent },
    { path: 'ngohome', component: NgoHomeComponent },
    { path: 'opchome', component: OpcHomeComponent },
    { path: 'error', component: Notfound },
    { path: '**', component: Notfound }
];
```

### 7.3 Auth Routes

**File**: `src/app/layout/auth.routes.ts`

```typescript
import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { AuthLayout } from './components/app.authlayout';
import { SignupComponent } from './components/signup/signup.component';
import { PaymentComponent } from './components/payment/payment.component';
import { ConfirmPasswordComponent } from './components/confirm-password/confirm-password.component';

export const authRoutes: Routes = [
    { path: '', component: AuthLayout },
    { path: 'login', component: LoginComponent },
    { path: 'signup', component: SignupComponent },
    { path: 'payment', component: PaymentComponent },
    { path: 'forgot-pwd', component: ConfirmPasswordComponent }
];
```

---

## 8. FORM & VALIDATION PATTERNS

### 8.1 Template-driven Form

```html
<form #userForm="ngForm" (ngSubmit)="onSubmit()" novalidate>
    <div class="flex flex-col">
        <label>{{ 'SIGNUP.FIRST_NAME' | translate }}</label>
        <input 
            pInputText 
            [(ngModel)]="user.firstName" 
            name="firstName" 
            #firstName="ngModel"
            (keypress)="allowOnlyText1($event)"
            [class.p-invalid]="firstName.invalid && (firstName.touched || userForm.submitted)"
            required
            class="w-full" 
        />
        <p-message 
            *ngIf="firstName.invalid && (firstName.touched || userForm.submitted)" 
            severity="error" 
            variant="simple" 
            size="small">
            {{ 'SIGNUP.VALIDATION.FIRST_NAME_REQUIRED' | translate }}
        </p-message>
    </div>
</form>
```

### 8.2 Dropdown with Validation

```html
<p-dropdown
    [options]="countries"
    [(ngModel)]="country"
    name="country"
    #countryCtrl="ngModel"
    optionLabel="text"
    optionValue="value"
    placeholder="Select Country"
    [ngClass]="{ 'ng-invalid ng-dirty': userForm.submitted && countryCtrl.invalid }"
    required
    class="w-full">
</p-dropdown>
```

### 8.3 Component Validation

```typescript
@Component({...})
export class FormComponent {
    isFieldInvalid(field: string): boolean {
        if (!this.formSubmitted) return false;
        const value = this.user[field];
        
        if (field === 'email') {
            return !value || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
        }
        
        return !value;
    }

    validateForm(): boolean {
        this.formSubmitted = true;
        
        const fields = ['firstName', 'lastName', 'email'];
        const invalidFields = fields.filter(f => this.isFieldInvalid(f));
        
        if (invalidFields.length > 0) {
            this.messageService.add({
                severity: 'error',
                summary: 'Validation Error',
                detail: `${this.getFieldLabel(invalidFields[0])} is required`
            });
            return false;
        }
        return true;
    }

    async onSubmit() {
        if (!this.validateForm()) return;
        // Submit logic
    }
}
```

### 8.4 Input Masking Helpers

```typescript
// Number only
allowOnlyNumber(event: KeyboardEvent): void {
    if (!/[0-9]/.test(event.key) && 
        !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.key)) {
        event.preventDefault();
    }
}

// Text only
allowOnlyText(event: KeyboardEvent): void {
    if (!/^[a-zA-Z\s]$/.test(event.key) && 
        !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.key)) {
        event.preventDefault();
    }
}

// Credit card formatting
CardNoFormat(event: Event): void {
    const input = event.target as HTMLInputElement;
    var value = input.value.replace(/\D/g, '');
    if (value.length > 16) value = value.slice(0, 16);
    const formattedValue = value.replace(/(\d{4})(?=\d)/g, '$1-');
    input.value = formattedValue;
}

// Expiry date formatting
Expiry(event: Event): void {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, '');
    if (value.length >= 3) value = value.slice(0, 2) + '/' + value.slice(2, 4);
    input.value = value;
}
```

### 8.5 Stepper Form Validation

```typescript
onStepChange(stepIndex: any): Boolean {
    if (stepIndex === 2) {
        if (this.company.choicesOfName.length > 0) {
            return true;
        }
    } else if (stepIndex === 3) {
        if (this.company.directorsInfo.length > 0) {
            for (const director of this.company.directorsInfo) {
                if (!director.title) {
                    return false;
                }
            }
            return true;
        }
    }
    return false;
}

nextStep(activateCallback: Function) {
    let index = this.activeStepIndex + 1;
    let isValid = true;
    
    this.inputs.forEach((input) => {
        input.control.markAsTouched();
        if (input.invalid) {
            isValid = false;
        }
    });

    if (!isValid) {
        this.messageService.add({ 
            severity: 'warn', 
            summary: 'Mandatory', 
            detail: 'Please fill all required fields' 
        });
        return;
    }

    if (this.onStepChange(index) && this.activeStepIndex < 3) {
        activateCallback();
        this.activeStepIndex = index;
    }
}
```

---

## 9. API INTEGRATION PATTERNS

### 9.1 API Service Usage

```typescript
// GET request
async loadData() {
    const res = await this._webApiservice.get('Endpoint/getData');
    if (res.status === 'SUCCESS') {
        this.data = res.result;
    }
}

// POST request
async saveData(data: any) {
    const res = await this._webApiservice.post('Endpoint/saveData', data);
    if (res.status === 'SUCCESS') {
        this.messageService.add({ 
            severity: 'success', 
            summary: 'Success', 
            detail: 'Data saved successfully' 
        });
        return true;
    }
    return false;
}

// GET with parameter
async getById(id: number) {
    const res = await this._webApiservice.get('Endpoint/getById/' + id);
    return res;
}

// File download
async downloadFile(documentId: string) {
    const res = await this._webApiservice.get('Document/getAppDocumentById/' + documentId);
    if (res.status === 'SUCCESS') {
        this.fileDownloadService.downloadBase64File(
            res.result.base64Content, 
            fileName, 
            fileType
        );
    }
}
```

### 9.2 File Upload Pattern

```typescript
async onUpload(event: any, fu: any, mode: string = 'COMPANY', index: number = 0): Promise<void> {
    if (!this.documentfor) {
        this.messageService.add({
            severity: 'warn',
            summary: 'Mandatory',
            detail: 'Please select document type'
        });
        return;
    }

    const file = event.files[0];
    const maxSize = parseInt(this.fileMaxSize[0].keyValue) * 1024 * 1024;

    if (file.size > maxSize) {
        this.messageService.add({
            severity: 'warn',
            summary: 'File Too Large',
            detail: `Maximum file size is ${this.fileMaxSize[0].keyValue} MB`
        });
        fu.clear();
        return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
        const base64 = reader.result?.toString().split(',')[1];
        
        const saveDocument = {
            content: base64,
            Base64Content: base64
        };

        const res = await this._webApiservice.post('Document/saveDocument', saveDocument);
        
        if (res.status == 'SUCCESS') {
            this.messageService.add({ 
                severity: 'info', 
                summary: 'Success', 
                detail: 'File uploaded successfully' 
            });
            
            const doc = {
                fileName: file.name,
                documentFor: this.documentfor,
                documentType: file.type,
                size: `${file.size}`,
                referenceId: res.result,
                active: 'Y'
            };

            if (mode === 'DIRECTOR') {
                this.company.directorsInfo[index].directorDocs.push(doc);
            } else {
                this.company.companyDocs.push(doc);
            }
            
            fu.clear();
        }
    };
    reader.readAsDataURL(file);
}
```

### 9.3 File Download Service

```typescript
@Injectable({ providedIn: 'root' })
export class FileDownloadService {
    downloadBase64File(base64Data: string, fileName: string, fileType: string) {
        const byteCharacters = atob(base64Data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: fileType });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = fileName;
        link.click();
        URL.revokeObjectURL(link.href);
    }
}
```

---

## 10. TRANSLATION PATTERNS

### 10.1 Component Usage

```typescript
import { TranslateModule, TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-example',
    imports: [TranslateModule],
    providers: [TranslatePipe]  // Add TranslatePipe here
})
export class ExampleComponent {
    constructor(private translate: TranslatePipe) {}

    showMessage() {
        this.messageService.add({
            severity: 'success',
            summary: this.translate.transform('APP_SUCCESS'),
            detail: 'Operation completed'
        });
    }
}
```

### 10.2 Template Usage

```html
<!-- Simple translation -->
<span>{{ 'APP_EDIT' | translate }}</span>

<!-- With parameter -->
<span>{{ 'FILE_SIZE_MAIXMUM' | translate:{ max: '5' } }}</span>

<!-- Conditional -->
<div *ngIf="status === 'ACTIVE'">{{ 'STATUS_ACTIVE' | translate }}</div>
```

### 10.3 Translation JSON Structure

**File**: `src/assets/i18n/en.json`

```json
{
    "APP_SUCCESS": "Action performed successfully",
    "APP_EDIT": "Edit",
    "APP_DELETE": "Delete",
    "APP_SAVE": "Save",
    "APP_CANCEL": "Cancel",
    "APP_ADD": "Add",
    "APP_ACTION": "Actions",
    "APP_CONFIRMATION": "Confirmation",
    "APP_DELETE_CONF": "Are you sure that you want to delete?",
    
    "LOGIN.VALIDATION": "Validation",
    "LOGIN.PLEASE_ENTER_USER_PWD": "Please enter username and password",
    "LOGIN.LOGIN_SUCCESS": "Login Successful",
    "LOGIN.LOGIN_FAILED": "Login Failed",
    
    "SIGNUP.FIRST_NAME": "First Name",
    "SIGNUP.LAST_NAME": "Last Name",
    "SIGNUP.EMAIL": "Email",
    "SIGNUP.VALIDATION.EMAIL_REQUIRED": "Email is required",
    
    "COMPANY_REGISTRATION.MANDATORY_FIELD_EMPTY_ALERT": "Please fill all mandatory fields"
}
```

---

## 11. STATE MANAGEMENT

### 11.1 Signal-based State

```typescript
@Component({...})
export class MyComponent {
    // Simple signal
    count = signal(0);
    
    // Computed signal
    doubleCount = computed(() => this.count() * 2);
    
    // Signal with object
    user = signal<User>({ name: '', email: '' });
    
    // Update signal
    increment() {
        this.count.update(c => c + 1);
    }
    
    // Update nested property
    updateUserName(name: string) {
        this.user.update(u => ({ ...u, name }));
    }
}
```

### 11.2 BehaviorSubject Pattern

```typescript
@Injectable({ providedIn: 'root' })
export class PlanTypeService {
    private SelectedplanType = new BehaviorSubject<string>('');
    public planType$ = this.SelectedplanType.asObservable();

    setPlanType(plan: string) {
        this.SelectedplanType.next(plan);
    }

    getPlanType(): string {
        return this.SelectedplanType.getValue();
    }
}
```

---

## 12. AUTHENTICATION & GUARDS

### 12.1 Auth Guard

**File**: `src/app/app-services/guards/auth.guard.ts`

```typescript
export const authGuard: CanMatchFn = (route: Route, segments: any) => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const navService = inject(NavigationService);

    if (auth.checkAuthentication()) {
        return true;
    } else {
        const previousUrl = navService.getPreviousUrl();
        const navigation = router.getCurrentNavigation();
        const state = navigation?.extras?.state ?? {};
        auth.attemptedUrl = segments.url;
        auth.attemptedState = state;
        return false;
    }
};
```

### 12.2 Auth Load Guard

```typescript
export const authLoadGuard: CanMatchFn = (route: Route, segments: any) => {
    const auth = inject(AuthService);
    const router = inject(Router);

    if (auth.checkAuthentication()) {
        return true;
    } else {
        auth.attemptedUrl = segments.url;
        return false;
    }
};
```

### 12.3 Route Protection

```typescript
{ 
    path: 'dashboard', 
    component: DashboardComponent,
    canMatch: [authGuard]
},
{ 
    path: 'user-role', 
    component: UserRoleComponent,
    canMatch: [authGuard]
}
```

### 12.4 Auth Interceptor

**File**: `src/app/app-services/auth.interceptor.ts`

```typescript
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        if (this.shouldSkipInterception(req)) {
            return next.handle(req);
        }

        const token = localStorage.getItem('accessToken');

        if (token) {
            req = req.clone({
                headers: req.headers.set('Authorization', `Bearer ${token}`)
            });
            ApiActivityHelper.updateLastApiTime();
        }

        return next.handle(req).pipe(
            catchError((error: HttpErrorResponse) => {
                if (error.status === 401) {
                    // Handle unauthorized
                }
                return throwError(() => error);
            })
        );
    }

    private shouldSkipInterception(req: HttpRequest<any>): boolean {
        const skipUrls = ['/Login/ValidateLogin', '/Login/resetPassword', 'assets/i18n/en.json'];
        return skipUrls.some((url) => req.url.includes(url));
    }
}
```

---

## 13. LOV (LIST OF VALUES) PATTERN

### 13.1 Loading LOV Data

```typescript
async loadScreenInfo() {
    // Define required LOV groups
    const lovGroupNames = [
        'VISASTATUS', 
        'OCCUPATIONTYPES', 
        'OCCUPATIONAREAS', 
        'ROCLOCATIONS', 
        'DOCUPLOADLIST', 
        'NATIONAL',
        'BUSINESSCATEGORY'
    ];

    this.lovService.getLovByGrpCode(lovGroupNames).then((res: any) => {
        this.visaStatus = res['VISASTATUS'];
        this.occupationTypes = res['OCCUPATIONTYPES'];
        this.rocLocations = res['ROCLOCATIONS'];
        this.docUploadList = res['DOCUPLOADLIST'];
        this.countries = res['NATIONAL'];
        this.serviceTypes = res['BUSINESSCATEGORY'];
    });
}
```

### 13.2 Using LOV in Dropdown

```html
<p-dropdown
    [options]="rocLocations"
    [(ngModel)]="company.addressInfo.rocOffice"
    optionLabel="text"
    optionValue="value"
    placeholder="Select ROC Office"
    class="w-full">
</p-dropdown>
```

### 13.3 Getting LOV Description

```typescript
// Get text description
const statusText = this.lovService.getLovItemDescription('APPLICATION_STATUS', 'SUBMITTED');

// Get custom property
const statusDesc = this.lovService.getLovItemDescription('APPLICATION_STATUS', 'SUBMITTED', 'description');
```

---

## 14. FILE UPLOAD PATTERN

### 14.1 PrimeNG FileUpload Template

```html
<p-fileupload
    #fu
    mode="basic"
    chooseLabel="Choose"
    chooseIcon="pi pi-upload"
    name="demo[]"
    accept=".pdf,.doc,.docx,.jpg,.png"
    customUpload="true"
    (uploadHandler)="onUpload($event, fu)">
</p-fileupload>

<p-button label="Upload" (onClick)="fu.upload()" severity="secondary"></p-button>
```

### 14.2 Document List Display

```html
<p-table [value]="company.companyDocs" [tableStyle]="{ width: '100%' }">
    <ng-template pTemplate="header">
        <tr>
            <th>{{ 'DOCUMENT_NAME' | translate }}</th>
            <th>{{ 'FILE_NAME' | translate }}</th>
            <th>{{ 'APP_ACTION' | translate }}</th>
        </tr>
    </ng-template>
    <ng-template pTemplate="body" let-doc>
        <tr>
            <td>{{ doc.documentLabel }}</td>
            <td>{{ doc.fileName }}</td>
            <td>
                <i class="pi pi-download" (click)="onDownloadDoc(doc)"></i>
                <i class="pi pi-times" (click)="removeCompanyDoc(doc, 'COMPANY')"></i>
            </td>
        </tr>
    </ng-template>
</p-table>
```

---

## 15. DASHBOARD PATTERN

### 15.1 Dashboard Component

**File**: `src/app/apps/dashboard/dashboard.component.ts`

```typescript
@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [ChartModule, FluidModule, CommonModule, ButtonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './dashboard.component.html',
    styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {
    charts: ChartConfig[] = [];

    async ngOnInit() {
        const companyTypes = await this._applovService.getLovByGrpCode(['COMPANY_TYPE']);

        this.charts = [
            { title: 'Company OverAll', chartType: "pie", endpoint: 'Dashboard/getCompanyChart', data: null, options: null },
            { title: 'Company Status (All)', chartType: "pie", endpoint: 'Dashboard/getCompanyStatusChart', data: null, options: null },
            ...companyTypes['COMPANY_TYPE'].map((type: any) => ({
                title: `${type.text} Status`,
                chartType: "pie",
                endpoint: 'Dashboard/getCompanyStatusChart',
                params: { typeName: type.value },
                data: null,
                options: null
            }))
        ];

        this.refreshData();
    }

    async refreshData() {
        await Promise.all(this.charts.map(chart => this.loadChart(chart)));
        this._cd.markForCheck();
    }

    private async loadChart(chart: ChartConfig) {
        const url = chart.params?.typeName
            ? `${chart.endpoint}/${chart.params.typeName}`
            : chart.endpoint;

        const response = await this._webApiService.get(url);
        if (response?.status === 'SUCCESS') {
            const documentStyle = getComputedStyle(document.documentElement);

            chart.data = {
                labels: response.result.labels,
                datasets: [{
                    data: response.result.data,
                    backgroundColor: [
                        documentStyle.getPropertyValue('--p-cyan-500'),
                        documentStyle.getPropertyValue('--p-orange-500'),
                        documentStyle.getPropertyValue('--p-gray-500'),
                        documentStyle.getPropertyValue('--p-pink-500'),
                        documentStyle.getPropertyValue('--p-green-500'),
                    ]
                }]
            };
        }
    }
}
```

---

## 16. LANDING PAGE PATTERN

### 16.1 Landing Page Component

**File**: `src/app/pages/home/home.component.ts`

```typescript
import { Component } from '@angular/core';
import {BenefitsComponent} from '../benefits/benefits.component';
import {FooterComponent} from '../footer/footer.component';
import {HeropovComponent} from '../heropov/heropov.component';
import {HomeintroComponent} from '../homeintro/homeintro.component';
import {KeyfeaturesComponent} from '../keyfeatures/keyfeatures.component';
import {SspovComponent} from '../sspov/sspov.component';

@Component({
    selector: 'app-home',
    imports: [
        BenefitsComponent,
        FooterComponent,
        HeropovComponent,
        HomeintroComponent,
        KeyfeaturesComponent,
        SspovComponent
    ],
    templateUrl: './home.component.html',
    styleUrl: './home.component.scss'
})
export class HomeComponent {
    title = 'Home';
}
```

### 16.2 Hero Component with Carousel

**File**: `src/app/pages/heropov/heropov.component.ts`

```typescript
@Component({
    selector: 'app-heropov',
    imports: [CarouselModule],
    templateUrl: './heropov.component.html',
    styleUrl: './heropov.component.scss'
})
export class HeropovComponent {
    slides = [
        {
            index: 1,
            img: "/appimgs/hero-slide1.jpg",
            title: "AI Expert for CA Offices",
            subhead: "Welcome to a world where AI transforms CA offices..."
        },
        {
            index: 2,
            img: "/appimgs/hero-slide2.jpg",
            title: "Your Trusted Partner",
            subhead: "The next big leap in AI is here..."
        }
    ];
}
```

```html
<p-carousel [value]="slides" [showNavigators]="false" [numVisible]="1" [numScroll]="1" [circular]="true" autoplayInterval="3000">
    <ng-template let-slide #item>
        <div class="slide">
            <div class="im-hero-slide">
                <img src="{{ slide.img }}" alt="" width="100%">
                <div class="im-hero-slide-content">
                    <h2 [innerHTML]="slide.title"></h2>
                    <p [innerHTML]="slide.subhead"></p>
                    <div class="im-hero-slide-btns">
                        <a href="" class="white-btn">Register</a>
                        <a href="" class="grn-btn">Contact Us</a>
                    </div>
                </div>
            </div>
        </div>
    </ng-template>
</p-carousel>
```

---

## 17. DIALOG/POPUP PATTERN

### 17.1 Dialog Component

**File**: `src/app/layout/components/login/login.component.html`

```html
<p-dialog 
    *ngIf="visible" 
    header="Login" 
    [modal]="true" 
    [(visible)]="visible" 
    [style]="{ width: '25rem' }" 
    [breakpoints]="{ '768px': '75vw', '575px': '90vw' }" 
    [draggable]="false" 
    [resizable]="false">
    
    <div class="im-formrow">
        <label for="username" class="font-semibold w-24">Username</label>
        <input pInputText id="username" class="flex-auto" [(ngModel)]="username" autocomplete="off" />
    </div>
    
    <div class="im-formrow im-formrow-btns">
        <p-button label="Login" (click)="onSubmit()" icon="pi pi-sign-in"></p-button>
        <p-button label="Cancel" severity="secondary" icon="pi pi-times" (click)="closeLoginWindow()"></p-button>
    </div>
</p-dialog>
```

### 17.2 Signup Dialog with Form

**File**: `src/app/layout/components/signup/signup.component.html`

```html
<form #userForm="ngForm" (ngSubmit)="register()" novalidate>
    <p-dialog 
        header="Sign Up" 
        [(visible)]="visible" 
        [style]="{ width: '35rem' }" 
        [modal]="true">
        
        <div class="grid grid-cols-2 gap-4 w-full mt-2">
            <div class="flex flex-col">
                <label>{{ 'SIGNUP.FIRST_NAME' | translate }}</label>
                <input 
                    pInputText 
                    [(ngModel)]="user.firstName" 
                    name="firstName" 
                    #firstName="ngModel"
                    [class.p-invalid]="firstName.invalid && (firstName.touched || userForm.submitted)"
                    required 
                    class="w-full" 
                />
                <p-message *ngIf="firstName.invalid && (firstName.touched || userForm.submitted)" severity="error" variant="simple" size="small">
                    {{ 'SIGNUP.VALIDATION.FIRST_NAME_REQUIRED' | translate }}
                </p-message>
            </div>
        </div>

        <div class="flex justify-end gap-2 col-span-2 w-full mt-4">
            <button pButton type="submit" label="Register" icon="pi pi-check"></button>
            <button pButton type="button" label="Cancel" severity="secondary" icon="pi pi-times" (click)="closeSignupPopup(true)"></button>
        </div>
    </p-dialog>
</form>
```

### 17.3 Sidebar Pattern

```html
<p-sidebar 
    [(visible)]="sidebarVisible"
    position="right"
    styleClass="w-7"
    [dismissible]="false"
    [modal]="true">
    
    <ng-template pTemplate="header">
        <span>{{ selectedCompany?.companyName }}</span>
    </ng-template>
    
    <app-view-company [companyId]="selectedCompany?.id"></app-view-company>
</p-sidebar>
```

---

## 18. LIST COMPONENT PATTERN

### 18.1 Registration List Component

**File**: `src/app/apps/registration/registration-list.component.ts`

```typescript
@Component({
    selector: 'app-registration-list',
    imports: [
        CommonModule, FormsModule, ButtonModule, TableModule,
        MultiSelectModule, SelectModule, ToastModule, TagModule,
        TranslateModule, ContextMenuModule, ConfirmDialogModule,
        SidebarModule, AccordionModule
    ],
    templateUrl: './registration-list.component.html',
    styleUrl: './registration-list.component.scss',
    providers: [ConfirmationService, TranslatePipe, MessageService]
})
export class RegistrationListComponent {
    companies: any[] = [];
    screenCode: string = 'MNU_PVT_REGISTRATION';
    gridDetailsContextMenu: MenuItem[] = [];

    mapCompanytype: Record<string, {api: string, display: string}> = {
        MNU_PVT_REGISTRATION: {api: 'PVT', display: 'Registrations (PVT)'},
        MNU_LLP_REGISTRATION: {api: 'LLP', display: 'Registrations (LLP)'},
        MNU_NGO_REGISTRATION: {api: 'NGO', display: 'Registrations (NGO)'},
        MNU_OPC_REGISTRATION: {api: 'OPC', display: 'Registrations (OPC)'}
    };

    ngOnInit(): void {
        this.screenCode = this.activatedRoute.snapshot.data['screenCode'];
        this.pageHeader = this.mapCompanytype[this.screenCode].display;
        this.getAllCompanies();
    }

    async getAllCompanies() {
        const apiCompanyType = this.mapCompanytype[this.screenCode].api;
        const res = await this._webApiservice.get('CompanyRegistration/getAllCompanies/' + apiCompanyType);
        
        if (res.result && Array.isArray(res.result)) {
            res.result.forEach((company: any) => {
                company.statusDesc = this.lovService.getLovItemDescription('APPLICATION_STATUS', company.status);
            });
        }
        this.companies = res.result;
    }

    createRegistration() {
        if (this.screenCode === 'MNU_LLP_REGISTRATION') {
            this._router.navigate(['app/manage-llp-registration']);
        } else if (this.screenCode === 'MNU_OPC_REGISTRATION') {
            this._router.navigate(['app/manageopcregistration']);
        } else {
            this._router.navigate(['app/managepvtregistration']);
        }
    }

    async createOreditCompanyDetails(id?: number) {
        if (this.allowEdit) {
            if (this.screenCode === 'MNU_LLP_REGISTRATION') {
                this._router.navigate(['app/manage-llp-registration'], { state: { id } });
            } else {
                this._router.navigate(['app/managepvtregistration'], { state: { id } });
            }
        }
    }

    async onDelete(item: any) {
        this.confirmService.confirm({
            message: this.translate.transform('APP_DELETE_CONF'),
            key: 'DeleteRole',
            accept: async () => {
                item.active = 'N';
                const result = await this._webApiservice.post('CompanyRegistration/deleteCompany', item);
                
                if (result?.status === 'SUCCESS') {
                    this.messageService.add({
                        severity: 'success',
                        summary: 'Success',
                        detail: this.translate.transform('APP_SUCCESS')
                    });
                    this.getAllCompanies();
                }
            }
        });
    }
}
```

### 18.2 List Template

```html
<div class="space-y-4">
    <div class="card">
        <div class="flex justify-between">
            <div class="font-semibold text-xl mb-4">{{ pageHeader }}</div>
            <p-button label="{{ 'APP_ADD' | translate }}" icon="pi pi-plus" (onClick)="createRegistration()" />
        </div>

        <p-table #dt1 [value]="companies" dataKey="id" [rows]="10" [rowHover]="true"
            [showGridlines]="true" [paginator]="true"
            [globalFilterFields]="['companyName', 'status', 'createdByName']" 
            responsiveLayout="scroll">
            
            <ng-template #caption>
                <div class="flex justify-between items-center">
                    <button pButton label="Clear" class="p-button-outlined" icon="pi pi-filter-slash" (click)="clear(dt1)"></button>
                    <p-iconfield iconPosition="left" class="ml-auto">
                        <p-inputicon><i class="pi pi-search"></i></p-inputicon>
                        <input pInputText type="text" (input)="onGlobalFilter(dt1, $event)" placeholder="Search" />
                    </p-iconfield>
                </div>
            </ng-template>

            <ng-template #header>
                <tr>
                    <th>{{ "REQ_ID" | translate }}</th>
                    <th>{{ "REQ_DATE" | translate }}</th>
                    <th>{{ "COMPANY_NAME" | translate }}</th>
                    <th>{{ "STATUS" | translate }}</th>
                    <th *ngIf="action">{{ "APP_ACTION" | translate }}</th>
                </tr>
            </ng-template>

            <ng-template #body let-company>
                <tr>
                    <td>
                        <a href="#" (click)="openSidebar(company); $event.preventDefault();" style="color: #1976d2;">
                            {{ company.formattedReqId }}
                        </a>
                    </td>
                    <td>{{ company.reqDate | customDate }}</td>
                    <td>{{ company.companyName }}</td>
                    <td>{{ company.statusDesc }}</td>
                    <td *ngIf="action">
                        <p-contextMenu #cm appendTo="body" [model]="gridDetailsContextMenu" triggerEvent="click"></p-contextMenu>
                        <button pButton pRipple icon="pi pi-ellipsis-v" 
                            (click)="getGridDetailsContextMenu($event, cm, company)" 
                            class="p-button-rounded p-button-text"></button>
                    </td>
                </tr>
            </ng-template>
        </p-table>
    </div>
</div>
```

---

## 19. MANAGE COMPONENT PATTERN

### 19.1 Manage Component Structure

**File**: `src/app/apps/registration/pvt-ltd-registration/manage/manage-pvtltd-registration.component.ts`

```typescript
@Component({
    selector: 'app-manage-pvtltd-registration',
    standalone: true,
    imports: [
        CommonModule, FormsModule, InputTextModule, ButtonModule,
        TableModule, AccordionModule, StepperModule, FileUpload,
        TranslateModule, TabsModule, CalendarModule
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './manage-pvtltd-registration.component.html',
    styleUrl: './manage-pvtltd-registration.component.scss',
    providers: [TranslatePipe]
})
export class ManagePvtLtdRegistrationComponent implements OnInit {
    company: Company = new Company();
    activeStepIndex = 1;
    showCompanyDetails = false;
    directorActiveTabIndex = 0;
    directorTabCounter = 0;

    @ViewChildren(NgModel) inputs!: QueryList<NgModel>;

    constructor(
        private _webApiservice: WebApiService,
        public _router: Router,
        public lovService: AppLovService,
        private messageService: MessageService,
        private translatePipe: TranslatePipe,
        private cdr: ChangeDetectorRef
    ) {}

    ngOnInit() {
        if (history.state && history.state.id) {
            this.getCompanyDetailsById(history.state.id);
        } else {
            this.showCompanyDetails = true;
        }
        this.loadScreenInfo();
    }

    async loadScreenInfo() {
        const lovGroupNames = ['VISASTATUS', 'OCCUPATIONTYPES', 'ROCLOCATIONS'];
        this.lovService.getLovByGrpCode(lovGroupNames).then((res: any) => {
            this.visaStatus = res['VISASTATUS'];
            this.rocLocations = res['ROCLOCATIONS'];
        });
    }

    directorAddTab() {
        const newTab = new DirectorsInfo();
        newTab.value = this.company.directorsInfo.length;
        newTab.title = `Director ${newTab.value + 1}`;
        this.company.directorsInfo.push(newTab);
        this.directorTabCounter = this.company.directorsInfo.length;
    }

    directorRemoveTab(index: number) {
        this.company.directorsInfo.splice(index, 1);
        this.company.directorsInfo.forEach((tab, i) => {
            tab.value = i;
            tab.title = `Director ${i + 1}`;
        });
    }

    async saveForm() {
        // Validate
        const validationMessages: any[] = [];
        
        if (this.company.choicesOfName.length <= 0) {
            validationMessages.push({
                severity: 'warn',
                summary: 'Mandatory',
                detail: 'Please add at least one company name'
            });
        }

        if (validationMessages.length > 0) {
            this.messageService.addAll(validationMessages);
            return;
        }

        const res = await this._webApiservice.post('CompanyRegistration/saveCompany', this.company);
        
        if (res.status === 'SUCCESS') {
            this.messageService.add({
                severity: 'success',
                summary: 'Success',
                detail: this.translatePipe.transform('APP_SUCCESS')
            });
            this._router.navigate(['app/pvtregistrations']);
        }
    }

    navigateBackToCompanyList() {
        this._router.navigate(['app/pvtregistrations']);
    }
}
```

### 19.2 Manage Template with Stepper

```html
<p-fluid>
    <div class="flex mt-2" style="background-color: rgba(255, 255, 255, 0.64);">
        <div class="card flex flex-col gap-4 w-full">
            <h1 class="font-semibold text-2xl text-center">{{ pageHeader }}</h1>
            
            <p-stepper [(value)]="activeStepIndex" [linear]="true" *ngIf="showCompanyDetails">
                <p-step-list>
                    <p-step [value]="1">
                        <ng-template #content let-activateCallback="activateCallback">
                            <button class="step-button" (click)="activateCallback()">
                                <span>Company Info</span>
                                <small>Basic details</small>
                            </button>
                        </ng-template>
                    </p-step>
                    <p-step [value]="2">
                        <ng-template #content let-activateCallback="activateCallback">
                            <button class="step-button" (click)="activateCallback()">
                                <span>Directors</span>
                                <small>Add directors</small>
                            </button>
                        </ng-template>
                    </p-step>
                    <p-step [value]="3">
                        <ng-template #content let-activateCallback="activateCallback">
                            <button class="step-button" (click)="activateCallback()">
                                <span>Shareholders</span>
                                <small>Add shareholders</small>
                            </button>
                        </ng-template>
                    </p-step>
                </p-step-list>

                <p-step-panels>
                    <p-step-panel [value]="1">
                        <ng-template #content let-activateCallback="activateCallback">
                            <!-- Step 1 Content -->
                            <div class="flex flex-col gap-4">
                                <div class="flex flex-col w-full">
                                    <label>Company Name <span class="mandatoryField">*</span></label>
                                    <input pInputText name="companyName" [(ngModel)]="company.companyName" required />
                                </div>
                            </div>
                            
                            <div class="flex pt-6 justify-end">
                                <p-button label="Next" icon="pi pi-arrow-right" (onClick)="nextStep(activateCallback)" />
                            </div>
                        </ng-template>
                    </p-step-panel>

                    <p-step-panel [value]="2">
                        <ng-template #content let-activateCallback="activateCallback">
                            <!-- Step 2 Content - Directors -->
                            <div class="flex justify-end mb-4">
                                <p-button label="Add Director" icon="pi pi-plus" (onClick)="directorAddTab()" />
                            </div>
                            
                            <p-tabs [(value)]="directorActiveTabIndex">
                                <p-tablist>
                                    @for (tab of company.directorsInfo; let i = $index; track tab.value) {
                                        <p-tab [value]="tab.value">
                                            {{ tab.title }}
                                            <span *ngIf="company.directorsInfo.length > 1" (click)="directorRemoveTab(i)">x</span>
                                        </p-tab>
                                    }
                                </p-tablist>
                            </p-tabs>
                            
                            <div class="flex pt-6 justify-between">
                                <p-button label="Previous" icon="pi pi-arrow-left" severity="secondary" (onClick)="previousStep(activateCallback)" />
                                <p-button label="Next" icon="pi pi-arrow-right" (onClick)="nextStep(activateCallback)" />
                            </div>
                        </ng-template>
                    </p-step-panel>

                    <p-step-panel [value]="3">
                        <ng-template #content let-activateCallback="activateCallback">
                            <!-- Step 3 Content - Shareholders -->
                            
                            <div class="flex pt-6 justify-between">
                                <p-button label="Previous" icon="pi pi-arrow-left" severity="secondary" (onClick)="previousStep(activateCallback)" />
                                <p-button label="Save" icon="pi pi-check" (onClick)="saveForm()" />
                            </div>
                        </ng-template>
                    </p-step-panel>
                </p-step-panels>
            </p-stepper>

            <div class="flex justify-end gap-2">
                <p-button label="Cancel" severity="secondary" icon="pi pi-times" (onClick)="navigateBackToCompanyList()" />
                <p-button label="Save" icon="pi pi-check" (onClick)="saveForm()" />
            </div>
        </div>
    </div>
</p-fluid>
```

---

## 20. CSS STYLING PATTERNS

### 20.1 Global Layout Classes

```scss
// Main wrapper
.im-mainwrap {
    background: var(--white);
    border-radius: 10px 10px 0 0;
    width: 95%;
    box-shadow: rgba(115, 115, 115, 0.2) 0 0 10px 5px;
    margin: 0 auto;
    top: -35px;
    overflow: auto;
    min-height: calc(100vh - 427px);
}

// Row utilities
.im-row { display: flex; flex-wrap: wrap; }
.im-mobile { display: none; }
.im-desktop { display: block; }

// Responsive
@media (max-width: 767px) {
    .im-desktop { display: none; }
    .im-mobile { display: block; }
}
```

### 20.2 Form Row Pattern

```scss
.im-formrow {
    display: flex;
    align-items: center;
    margin-bottom: 1rem;
    
    label {
        width: 120px;
        font-weight: 600;
    }
    
    input, select {
        flex: 1;
    }
}

.im-formrow-btns {
    justify-content: flex-end;
    gap: 0.5rem;
    margin-top: 1rem;
}
```

### 20.3 Card Pattern

```scss
.card {
    background: var(--surface-card);
    border-radius: var(--radius10);
    padding: 1.5rem;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
```

### 20.4 Stepper Styles

```scss
.step-button {
    background: transparent;
    border: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
}

.step-active {
    color: var(--primary-color);
}

.step-completed {
    color: green;
    .check-badge {
        display: inline-block;
    }
}

.company-title {
    font-weight: 600;
    font-size: 1rem;
}

.company-title-completed {
    color: #34c215;
}
```

### 20.5 Table Styles

```scss
// Grid lines
[showGridlines]="true" {
    .p-datatable-thead > tr > th {
        border-width: 1px;
    }
    
    .p-datatable-tbody > tr > td {
        border-width: 1px;
    }
}

// Hover
[rowHover]="true" {
    .p-datatable-tbody > tr:hover {
        background: var(--surface-hover);
    }
}
```

---

## 21. RESPONSIVE DESIGN

### 21.1 Tailwind Breakpoints

```scss
// Tailwind predefined breakpoints
sm: 576px   // Mobile landscape
md: 768px   // Tablet
lg: 992px   // Desktop
xl: 1200px  // Large desktop
2xl: 1920px // Extra large
```

### 21.2 Custom Breakpoints

```scss
@media (max-width: 1360px) { ... }  // Large laptop
@media (max-width: 1024px) { ... }  // Tablet landscape
@media (max-width: 767px) { ... }   // Mobile
@media (max-width: 480px) { ... }   // Small mobile
```

### 21.3 Responsive Grid

```html
<div class="flex flex-col md:flex-row gap-4">
    <!-- Full width on mobile, half on tablet+ -->
    <div class="w-full md:w-1/2">Column 1</div>
    <div class="w-full md:w-1/2">Column 2</div>
</div>

<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    <!-- Responsive grid items -->
</div>
```

### 21.4 Responsive Typography

```scss
h2 {
    font-size: 60px;  // Desktop
}

@media (max-width: 1360px) {
    h2 { font-size: 4.5vw; }  // Responsive using viewport width
}

@media (max-width: 767px) {
    h2 { font-size: 28px; }  // Mobile
}
```

---

## 22. CREATE DUPLICATE MODULE GUIDE

### Step 1: Create Folder Structure

```
src/app/apps/
└── public-ltd-registration/          # New module folder
    ├── public-ltd-registration-list/
    │   ├── public-ltd-registration-list.component.ts
    │   ├── public-ltd-registration-list.component.html
    │   └── public-ltd-registration-list.component.scss
    └── public-ltd-registration-manage/
        ├── public-ltd-registration-manage.component.ts
        ├── public-ltd-registration-manage.component.html
        └── public-ltd-registration-manage.component.scss
```

### Step 2: Create Model

```typescript
// src/app/apps/public-ltd-registration/public-ltd-registration.model.ts
export class PublicLtdCompany {
    type: string = '';
    companyName: string = '';
    choicesOfName: string[] = [];
    shareHolderInfo: ShareHolderInfo[] = [];
    directorsInfo: DirectorsInfo[] = [];
    companyDocs: CompanyDocs[] = [];
    active: string = 'Y';
    status: string = '';
}
```

### Step 3: Create List Component

```typescript
@Component({
    selector: 'app-public-ltd-registration-list',
    standalone: true,
    imports: [
        CommonModule, FormsModule, ButtonModule, TableModule,
        ToastModule, TranslateModule, ContextMenuModule, ConfirmDialogModule,
        SidebarModule, InputTextModule, IconFieldModule
    ],
    templateUrl: './public-ltd-registration-list.component.html',
    styleUrl: './public-ltd-registration-list.component.scss',
    providers: [ConfirmationService, TranslatePipe, MessageService]
})
export class PublicLtdRegistrationListComponent implements OnInit {
    companies: any[] = [];
    screenCode: string = 'MNU_PUBLIC_LTD_REGISTRATION';
    
    async getAllCompanies() {
        const res = await this._webApiservice.get('CompanyRegistration/getAllCompanies/PUBLIC');
        this.companies = res.result;
    }
    
    // ... other methods
}
```

### Step 4: Create Manage Component

```typescript
@Component({
    selector: 'app-manage-public-ltd-registration',
    standalone: true,
    imports: [
        CommonModule, FormsModule, InputTextModule, ButtonModule,
        TableModule, StepperModule, FileUpload, TranslateModule, TabsModule
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './public-ltd-registration-manage.component.html',
    styleUrl: './public-ltd-registration-manage.component.scss',
    providers: [TranslatePipe]
})
export class ManagePublicLtdRegistrationComponent implements OnInit {
    company: PublicLtdCompany = new PublicLtdCompany();
    // ... implementation
}
```

### Step 5: Add Routes

```typescript
// In apps.routes.ts
{ 
    path: 'publicltdregistrations', 
    data: { screenCode: 'MNU_PUBLIC_LTD_REGISTRATION' },
    component: PublicLtdRegistrationListComponent 
},
{ 
    path: 'managepublicltdregistration', 
    component: ManagePublicLtdRegistrationComponent 
}
```

### Step 6: Add Translation Keys

```json
// src/assets/i18n/en.json
{
    "PUBLIC_LTD_REGISTRATION": "Public Limited Registration",
    "PUBLIC_LTD_COMPANY_NAME": "Company Name",
    "PUBLIC_LTD_SHAREHOLDERS": "Shareholders"
}
```

### Step 7: Create Landing Page (Optional)

```
src/app/pages/
└── public-ltd-home/
    ├── public-ltd-home.component.ts
    ├── public-ltd-home.component.html
    └── public-ltd-home.component.scss
```

```typescript
// pages.routes.ts
{ path: 'publicltdhome', component: PublicLtdHomeComponent }
```

---

## 23. PRIMENG MODULE REFERENCE

| Feature | Module Name |
|---------|-------------|
| Buttons | `ButtonModule` |
| Form Inputs | `InputTextModule`, `InputNumberModule`, `InputIconModule` |
| Select/Dropdown | `SelectModule`, `DropdownModule`, `MultiSelectModule` |
| Tables | `TableModule` |
| Dialogs | `DialogModule` |
| Sidebars | `SidebarModule` |
| Toast | `ToastModule` |
| Confirm Dialog | `ConfirmDialogModule` |
| File Upload | `FileUpload` |
| Charts | `ChartModule` |
| Calendar | `CalendarModule` |
| Accordion | `AccordionModule` |
| Tabs | `TabsModule` |
| Stepper | `StepperModule` |
| Menus | `MenuModule`, `ContextMenuModule` |
| Badges | `BadgeModule`, `OverlayBadgeModule` |
| Toggle | `ToggleButtonModule`, `ToggleSwitchModule` |
| Password | `PasswordModule` |
| Icons | `IconFieldModule`, `InputIconModule` |
| Avatar | `AvatarModule` |
| Breadcrumb | `BreadcrumbModule` |
| Toolbar | `ToolbarModule` |
| Checkbox | `CheckboxModule` |
| Radio | `RadioButtonModule` |
| SelectButton | `SelectButtonModule` |
| OrderList | `OrderListModule` |
| Fluid | `FluidModule` |
| Ripple | `RippleModule` |
| Carousel | `CarouselModule` |
| Tag | `TagModule` |

---

## 24. TRANSLATION KEYS REFERENCE

### Common Keys
```json
{
    "APP_SUCCESS": "Action performed successfully",
    "APP_EDIT": "Edit",
    "APP_DELETE": "Delete",
    "APP_SAVE": "Save",
    "APP_CANCEL": "Cancel",
    "APP_ADD": "Add",
    "APP_OK": "Ok",
    "APP_ACTION": "Actions",
    "APP_CONFIRMATION": "Confirmation",
    "APP_DELETE_CONF": "Are you sure that you want to delete?",
    "APP_DELETE_CANCEL": "Are you sure that you want to cancel?",
    "APP_MESSAGE": "Message",
    "APP_SEARCH": "Search"
}
```

### Login Keys
```json
{
    "LOGIN.VALIDATION": "Validation",
    "LOGIN.PLEASE_ENTER_USER_PWD": "Please enter username and password",
    "LOGIN.LOGIN_SUCCESS": "Login Successful",
    "LOGIN.LOGIN_FAILED": "Login Failed",
    "LOGIN.INVALID_CRED": "Invalid credentials"
}
```

### Signup Keys
```json
{
    "SIGNUP.FIRST_NAME": "First Name",
    "SIGNUP.LAST_NAME": "Last Name",
    "SIGNUP.USERNAME": "Username",
    "SIGNUP.EMAIL": "Email",
    "SIGNUP.MOBILE": "Mobile",
    "SIGNUP.PLAN_TYPE": "Plan Type",
    "SIGNUP.VALIDATION.FIRST_NAME_REQUIRED": "First name is required",
    "SIGNUP.VALIDATION.EMAIL_REQUIRED": "Email is required"
}
```

### Company Registration Keys
```json
{
    "COMPANY_NAME": "Company Name",
    "COMPANY_INFO": "Company Information",
    "DIRECTORS_INFO": "Directors Information",
    "SHAREHOLDERS_INFO": "Shareholders Information",
    "BASIC_INFO_ABOUT_COMPANY": "Basic Details About the Company",
    "TYPE_OF_SERVICE": "Type Of Service",
    "TYPE_OF_BUSINESS": "Type Of Business",
    "STATUS": "Status",
    "REQ_ID": "Request #",
    "REQ_DATE": "Requested On",
    "DOCUMENT_TYPE": "Document Type",
    "MANDATORY_FIELD_EMPTY_ALERT": "Please fill all mandatory fields"
}
```

---

## 25. CHECKLIST FOR NEW MODULE

### Pre-Implementation
- [ ] Define module requirements
- [ ] Identify API endpoints
- [ ] Define LOV groups needed
- [ ] Plan translation keys

### Implementation
- [ ] Create folder structure
- [ ] Create model class
- [ ] Create list component
- [ ] Create manage component
- [ ] Create view component (if needed)
- [ ] Add routes with screenCode data
- [ ] Add translation keys
- [ ] Create landing page (if public-facing)
- [ ] Update menu service
- [ ] Add LOV entries
- [ ] Add system settings (if needed)

### Testing
- [ ] Test list view
- [ ] Test create functionality
- [ ] Test edit functionality
- [ ] Test delete functionality
- [ ] Test form validation
- [ ] Test file upload
- [ ] Test responsive design
- [ ] Test translations

### Documentation
- [ ] Update API documentation
- [ ] Update user guide
- [ ] Add screenshots

---

## APPENDIX: FILE LOCATIONS QUICK REFERENCE

| Pattern | File Location |
|---------|---------------|
| PrimeNG Theme | `src/app.config.ts` |
| Layout Service | `src/app/layout/service/layout.service.ts` |
| Web API Service | `src/app/app-services/app-web-api-service.ts` |
| Auth Service | `src/app/app-services/auth.service.ts` |
| LOV Service | `src/app/app-services/app-lov.service.ts` |
| Global Styles | `src/styles.scss` |
| Theme Variables | `src/assets/layout/variables/` |
| App Routes | `src/app/apps/apps.routes.ts` |
| Page Routes | `src/app/pages/pages.routes.ts` |
| Translations | `src/assets/i18n/en.json` |
| Environment | `src/environments/environment.ts` |

---

**Document Version**: 1.0  
**Last Updated**: April 2026  
**Framework**: Angular 19.0.0  
**UI Library**: PrimeNG 19.1.4
