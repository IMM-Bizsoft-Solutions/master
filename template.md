# UI Layout Template Documentation

## Overview
- **Framework**: Angular 19
- **UI Library**: PrimeNG 19
- **Styling**: SCSS + PrimeFlex + Tailwind CSS
- **State**: Angular Signals + RxJS

---

## File Structure

```
src/app/layout/
├── components/
│   ├── app.layout.ts           # Main layout wrapper
│   ├── app.layout.html
│   ├── app.topbar.ts          # Top navigation
│   ├── app.topbar.html
│   ├── app.sidebar.ts         # Side navigation
│   ├── app.menu.ts           # Dynamic menu
│   ├── app.menuitem.ts       # Menu item renderer
│   ├── app.breadcrumb.ts     # Breadcrumb
│   ├── app.configurator.ts   # Theme settings panel
│   ├── app.authlayout.ts     # Auth (login) layout
│   └── app.footer.ts
├── service/
│   └── layout.service.ts    # Layout state management
└── auth.routes.ts

src/assets/layout/
├── layout.scss              # Main entry
├── _main.scss             # Base styles
├── _topbar.scss           # Topbar styles
├── _content.scss          # Content area
├── variables/
│   ├── _common.scss      # Common colors
│   ├── _light.scss      # Light theme
│   └── _dark.scss      # Dark theme
└── sidebar/
    └── _sidebar.scss    # Sidebar styles
```

---

## 1. Layout Template (app.layout.html)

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

### Layout Component (app.layout.ts)
```typescript
@Component({
    selector: 'app-layout',
    standalone: true,
    imports: [CommonModule, AppTopbar, AppSidebar, RouterModule, AppConfigurator, AppSearch, AppRightMenu],
    templateUrl: './app.layout.html'
})
export class AppLayout {
    containerClass = computed(() => ({
        'layout-overlay': this.layoutService.isOverlay(),
        'layout-static': this.layoutService.isStatic(),
        'layout-slim': this.layoutService.isSlim(),
        'layout-horizontal': this.layoutService.isHorizontal(),
        'layout-reveal': this.layoutService.isReveal(),
        'layout-drawer': this.layoutService.isDrawer(),
        'layout-compact': this.layoutService.isCompact(),
    }));

    constructor(public layoutService: LayoutService) {}
}
```

---

## 2. Topbar Template (app.topbar.html)

```html
<div class="layout-topbar">
    <div class="topbar-left">
        <a tabindex="0" #menubutton type="button" class="menu-button" (click)="onMenuButtonClick()">
            <i class="pi pi-chevron-left"></i>
        </a>
        <img class="horizontal-logo" src="/layout/images/logo-white.svg" alt="logo" />
        <span class="topbar-separator"></span>
        <a routerLink="/">
            <img class="mobile-logo" src="/layout/images/logo-{{ isDarkTheme() ? 'white' : 'dark' }}.svg" alt="logo" />
        </a>
    </div>

    <div class="topbar-right">
        <ul class="topbar-menu">
            <li class="right-sidebar-item" *ngIf="!isAuthenticated()">
                <a class="right-sidebar-login" (click)="onLogIn()">
                    <span>Login/Sign Up</span>
                </a>
            </li>

            <li class="profile-item relative list-none">
                <a class="right-sidebar-button relative z-50 cursor-pointer" (click)="toggleMenu()">
                    <p-avatar styleClass="!w-10 !h-10" *ngIf="isAuthenticated()">
                        <img src="/layout/images/profile.jpg" />
                    </p-avatar>
                </a>

                <!-- Dropdown Menu -->
                <div *ngIf="menuVisible()" class="list-none p-2 m-0 rounded-2xl border border-surface overflow-hidden absolute bg-white dark:bg-gray-900 origin-top w-52 mt-2 right-0 z-[999] shadow">
                    <ul *ngIf="isAuthenticated()" class="flex flex-col gap-1">
                        <li><a class="flex items-center gap-2 py-2 px-2.5 rounded-lg hover:bg-emphasis cursor-pointer">
                            <i class="pi pi-user"></i><span>Profile</span></a></li>
                        <li><a class="flex items-center gap-2 py-2 px-2.5 rounded-lg hover:bg-emphasis cursor-pointer">
                            <i class="pi pi-cog"></i><span>Settings</span></a></li>
                        <li><a (click)="onLogOut()" class="flex items-center gap-2 py-2 px-2.5 rounded-lg hover:bg-emphasis cursor-pointer">
                            <i class="pi pi-power-off"></i><span>Log out</span></a></li>
                    </ul>
                </div>
            </li>
        </ul>
    </div>
</div>
```

---

## 3. Sidebar Template (app.sidebar.ts)

```typescript
@Component({
    selector: '[app-sidebar]',
    standalone: true,
    imports: [CommonModule, AppMenu, RouterModule, AppTopbar],
    template: `
        <div class="layout-sidebar" (mouseenter)="onMouseEnter()" (mouseleave)="onMouseLeave()">
            <div class="sidebar-header">
                <a class="logo" [routerLink]="['/']">
                    <img class="logo-image" src="/layout/images/logo-{{ isDarkTheme() ? 'white' : 'dark' }}.png" alt="logo" />
                    <span class="app-name">Your Company Name</span>
                </a>
                <button class="layout-sidebar-anchor z-2" type="button" (click)="anchor()"></button>
            </div>

            <div #menuContainer class="layout-menu-container">
                <div app-menu></div>
            </div>
        </div>
    `
})
export class AppSidebar {
    isDarkTheme = computed(() => this.layoutService.isDarkTheme());
    timeout: any = null;

    constructor(public layoutService: LayoutService, public el: ElementRef) {}

    onMouseEnter() {
        if (!this.layoutService.layoutState().anchored) {
            this.layoutService.layoutState.update((state) => ({
                ...state,
                sidebarActive: true
            }));
        }
    }

    onMouseLeave() {
        if (!this.layoutService.layoutState().anchored) {
            this.timeout = setTimeout(() => {
                this.layoutService.layoutState.update((state) => ({
                    ...state,
                    sidebarActive: false
                }));
            }, 300);
        }
    }

    anchor() {
        this.layoutService.layoutState.update((state) => ({
            ...state,
            anchored: !state.anchored
        }));
    }
}
```

---

## 4. Menu Template (app.menu.ts)

```typescript
@Component({
    selector: '[app-menu]',
    standalone: true,
    imports: [CommonModule, AppMenuitem, RouterModule],
    template: `
        <ul class="layout-menu">
            <ng-container *ngFor="let item of model; let i = index">
                <li app-menuitem *ngIf="!item.separator" [item]="item" [index]="i" [root]="true"></li>
                <li *ngIf="item.separator" class="menu-separator"></li>
            </ng-container>
        </ul>
    `
})
export class AppMenu {
    model: any[] = [
        { label: 'Dashboard', icon: 'pi pi-fw pi-home', routerLink: ['/app/dashboard'] },
        { separator: true },
        { label: 'Menu Item', icon: 'pi pi-fw pi-th-large', items: [
            { label: 'Sub Item 1', icon: 'pi pi-fw pi-image', routerLink: ['/app/page1'] },
            { label: 'Sub Item 2', icon: 'pi pi-fw pi-image', routerLink: ['/app/page2'] }
        ]},
        { separator: true },
        { label: 'Contact', icon: 'pi pi-fw pi-compass', routerLink: ['/app/contact'] }
    ];
}
```

---

## 5. Layout Service (layout.service.ts)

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

    _state: LayoutState = {
        staticMenuDesktopInactive: false,
        overlayMenuActive: false,
        configSidebarVisible: false,
        staticMenuMobileActive: false,
        menuHoverActive: false,
        sidebarActive: false,
        anchored: false,
        overlaySubmenuActive: false,
        rightMenuVisible: false,
        searchBarActive: false,
    };

    layoutConfig = signal<layoutConfig>(this._config);
    layoutState = signal<LayoutState>(this._state);

    isDarkTheme = computed(() => this.layoutConfig().darkTheme);
    isOverlay = computed(() => this.layoutConfig().menuMode === 'overlay');
    isStatic = computed(() => this.layoutConfig().menuMode === 'static');
    isSlim = computed(() => this.layoutConfig().menuMode === 'slim');
    isHorizontal = computed(() => this.layoutConfig().menuMode === 'horizontal');

    updateLayoutState(newState: Partial<any>) {
        this.layoutState.update((prev) => ({ ...prev, ...newState }));
    }

    isDesktop() {
        return window.innerWidth > 991;
    }

    isMobile() {
        return !this.isDesktop();
    }
}
```

---

## 6. Route Configuration

```typescript
// app.routes.ts
export const appRoutes: Routes = [
    {
        path: '',
        redirectTo: 'app/dashboard',
        pathMatch: 'full'
    },
    {
        path: 'app',
        component: AppLayout,  // All pages use AppLayout
        loadChildren: () => import('./pages/pages.routes').then((m) => m.pagesRoutes)
    },
    {
        path: 'auth',
        component: AuthLayout,
        loadChildren: () => import('./layout/auth.routes').then((m) => m.authRoutes)
    }
];
```

---

## 7. CSS Variables

### Common (_common.scss)
```scss
:root {
    --primary-color: var(--p-primary-color);
    --text-color: var(--p-text-color);
    --surface-border: var(--p-content-border-color);
    --surface-ground: linear-gradient(180deg, #e0e7f5 0%, rgba(170, 194, 239, 0.06) 111.26%);
    --transition-duration: var(--p-transition-duration);
}
```

### Light Theme (_light.scss)
```scss
:root {
    --surface-card: rgba(255, 255, 255, 0.64);
    --popover-background: #ffffff;
    --menu-bg-color: var(--p-primary-700);
}
```

### Dark Theme (_dark.scss)
```scss
:root[class*='app-dark'] {
    --surface-card: rgba(255, 255, 255, 0.08);
    --popover-background: var(--p-surface-900);
    --menu-bg-color: color-mix(in srgb, var(--p-primary-500), transparent 95%);
}
```

---

## 8. CSS Layout Styles

### Content (_content.scss)
```scss
.layout-wrapper {
    height: 100vh;
    display:flex;
}
.layout-content-wrapper {
    flex:1;
    height:100%;
    overflow:auto;
}
.layout-content {
    padding:2rem 0 0;
    flex:1 1 auto;
    position:relative;
}
```

### Topbar (_topbar.scss)
```scss
.layout-topbar {
    padding:0.75rem 0.5rem;
    position:static;
    width:calc(100% - 4rem);
    margin:0 auto;
    display:flex;
    align-items:center;
    justify-content:space-between;
    .topbar-left { display:flex; align-items:center; }
    .topbar-menu {
        margin:0; padding:0;
        list-style:none;
        display:flex;
        align-items:center;
        >li { margin-left:1rem; position:relative; }
    }
}
```

### Sidebar (_sidebar_vertical.scss)
```scss
.layout-sidebar {
    margin-left:0;
    width:17rem;
    height:100%;
    display:flex;
    flex-direction:column;
    .logo { padding:1rem; display:flex; align-items:center; }
    .logo-image { width:5rem; height:5rem; }
    .app-name { font-size:1.5rem; font-weight:600; }
}
.layout-menu-container {
    overflow:auto;
    flex:1;
    padding:0 1rem;
}
```

---

## 9. Create New Page with Layout

```typescript
// dashboard.component.ts
@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, CardModule, ButtonModule],
    template: `
        <div class="card">
            <p-card header="Dashboard">
                <p>Welcome to your dashboard!</p>
            </p-card>
        </div>
    `
})
export class DashboardComponent {}
```

**No layout imports needed!** Just create the component and add route. The route config with `AppLayout` automatically wraps it.

---

## 10. Key Integration Points

1. **Use AppLayout in routes**: Child routes automatically get sidebar/topbar
2. **LayoutService**: Controls theme, menu mode, state via signals
3. **CSS Variables**: Use PrimeNG tokens (`--p-primary-*`, `--p-surface-*`)
4. **Menu**: Define in `app.menu.ts`, supports nested items
5. **Theme**: Toggle dark mode via `layoutService.layoutConfig.update()`