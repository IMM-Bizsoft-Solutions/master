import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { WebApiService } from './app-web-api.service';

export interface PermissionItem {
  module: string;
  module_order: number;
  feature: string;
  feature_code: string;
  feature_url: string;
  view: boolean;
  write: boolean;
  delete: boolean;
}

export interface MenuItem {
  label: string;
  icon?: string;
  routerLink?: string[];
  items?: MenuItem[];
  visible?: boolean;
  separator?: boolean;
}

export interface UserInfo {
  id: string;
  user_name: string;
  first_name?: string;
  last_name?: string;
  user_email?: string;
  user_type?: string;
}

export interface LoginData {
  user: UserInfo;
  access_token: string;
  token_type: string;
  expires_in: number;
  permissions: PermissionItem[];
}

export interface LoginResponse {
  status: string;
  message: string;
  result?: LoginData;
}

const STORAGE_KEYS = {
  token: 'access_token',
  user: 'current_user',
  permissions: 'user_permissions',
} as const;

@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = inject(WebApiService);
  private router = inject(Router);

  readonly user = signal<UserInfo | null>(this.loadUser());
  readonly permissions = signal<PermissionItem[]>(this.loadPermissions());
  readonly isAuthenticated = signal<boolean>(!!this.loadToken());

  get token(): string | null {
    return this.loadToken();
  }

  async login(email: string, password: string): Promise<LoginResponse> {
    const res = await this.api.post<LoginResponse>('auth/login', { email, password });
    if (res.status === 'SUCCESS' && res.result) {
      this.saveToken(res.result.access_token);
      this.saveUser(res.result.user);
      this.savePermissions(res.result.permissions);
      this.user.set(res.result.user);
      this.permissions.set(res.result.permissions);
      this.isAuthenticated.set(true);
    }
    return res;
  }

  async logout(): Promise<void> {
    try {
      await this.api.post('auth/logout');
    } catch {
      // Proceed with client-side cleanup even if server call fails
    }
    this.clearStorage();
    this.user.set(null);
    this.permissions.set([]);
    this.isAuthenticated.set(false);
    this.router.navigate(['/auth/login']);
  }

  hasPermission(featureCode: string, action: 'view' | 'write' | 'delete' = 'view'): boolean {
    const perms = this.permissions();
    for (const p of perms) {
      if (p.feature_code === featureCode) {
        if (action === 'view') return p.view;
        if (action === 'write') return p.write;
        if (action === 'delete') return p.delete;
      }
    }
    return false;
  }

  private loadToken(): string | null {
    return localStorage.getItem(STORAGE_KEYS.token);
  }

  private loadUser(): UserInfo | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.user);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  private loadPermissions(): PermissionItem[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.permissions);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  private saveToken(token: string): void {
    localStorage.setItem(STORAGE_KEYS.token, token);
  }

  private saveUser(user: UserInfo): void {
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
  }

  private savePermissions(perms: PermissionItem[]): void {
    localStorage.setItem(STORAGE_KEYS.permissions, JSON.stringify(perms));
  }

  private clearStorage(): void {
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
  }

  private readonly featureMenuMap: Record<string, { label: string; icon: string }> = {
    LOV: { label: 'LOV', icon: 'pi pi-fw pi-list' },
    LEDGER: { label: 'Ledger', icon: 'pi pi-fw pi-book' },
    LEDGER_GROUP: { label: 'Ledger Group', icon: 'pi pi-fw pi-sitemap' },
    USER_ROLE: { label: 'User Role', icon: 'pi pi-fw pi-shield' },
    USER_MASTER: { label: 'User Master', icon: 'pi pi-fw pi-user' },
    SYSTEM_SETTING: { label: 'System Setting', icon: 'pi pi-fw pi-sliders-h' },
    ITEMS: { label: 'Product', icon: 'pi pi-fw pi-tag' },
    CUSTOMER: { label: 'Customer', icon: 'pi pi-fw pi-users' },
    VENDOR: { label: 'Vendor', icon: 'pi pi-fw pi-truck' },
  };

  private readonly moduleIconMap: Record<string, string> = {
    Sales: 'pi pi-fw pi-shopping-cart',
    Expenses: 'pi pi-fw pi-wallet',
    'Chart of Accounts': 'pi pi-fw pi-chart-bar',
    Inventory: 'pi pi-fw pi-box',
    'User Management': 'pi pi-fw pi-cog',
  };

  getMenuItems(): MenuItem[] {
    const items: MenuItem[] = [{
      label: 'Dashboard',
      icon: 'pi pi-fw pi-home',
      routerLink: ['/', 'app', 'dashboard']
    }];

    const perms = this.permissions();
    const moduleMap = new Map<string, { items: MenuItem[]; order: number }>();

    for (const p of perms) {
      if (!p.view) continue;
      const feature = this.featureMenuMap[p.feature_code];
      if (!feature) continue;

      if (!moduleMap.has(p.module)) {
        moduleMap.set(p.module, { items: [], order: p.module_order });
      }
      const parts = p.feature_url.split('/').filter(Boolean);
      moduleMap.get(p.module)!.items.push({
        label: feature.label,
        icon: feature.icon,
        routerLink: ['/', ...parts],
      });
    }

    const dynamicItems = Array.from(moduleMap.entries())
      .sort((a, b) => a[1].order - b[1].order)
      .map(([moduleName, data]) => ({
        label: moduleName,
        icon: this.moduleIconMap[moduleName] || 'pi pi-fw pi-folder',
        items: data.items,
      }));

    return items.concat(dynamicItems);
  }
}
