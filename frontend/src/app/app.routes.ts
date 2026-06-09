import { Routes } from '@angular/router';
import { AppLayout } from './layout/components/app.layout';
import { authRoutes } from './layout/auth.routes';

export const routes: Routes = [
  {
    path: 'auth',
    children: authRoutes
  },
  {
    path: '',
    component: AppLayout,
    children: [
      {
        path: '',
        redirectTo: 'customers',
        pathMatch: 'full'
      },
      {
        path: 'items',
        loadComponent: () => import('./features/masters/product-item-master/list/item-list.component').then(m => m.ItemListComponent)
      },
      {
        path: 'items/new',
        loadComponent: () => import('./features/masters/product-item-master/form/item-form.component').then(m => m.ItemFormComponent)
      },
      {
        path: 'items/edit/:id',
        loadComponent: () => import('./features/masters/product-item-master/form/item-form.component').then(m => m.ItemFormComponent)
      },
      {
        path: 'items/view/:id',
        loadComponent: () => import('./features/masters/product-item-master/form/item-form.component').then(m => m.ItemFormComponent)
      },
      {
        path: 'ledger-groups',
        loadComponent: () => import('./features/masters/ledger-group/ledger-group.component').then(m => m.LedgerGroupComponent)
      },
      {
        path: 'ledgers',
        loadComponent: () => import('./features/masters/ledger/ledger.component').then(m => m.LedgerComponent)
      },
      {
        path: 'customers',
        loadComponent: () => import('./features/masters/customer/customer-list.component').then(m => m.CustomerListComponent)
      },
      {
        path: 'vendors',
        loadComponent: () => import('./features/masters/vendor/vendor.component').then(m => m.VendorComponent)
      },
      {
        path: 'lov',
        loadComponent: () => import('./features/lov/lov-master/lov-master.component').then(m => m.LovMasterComponent)
      },
      {
        path: 'lov/manage',
        loadComponent: () => import('./features/lov/manage-lov-master/manage-lov-master.component').then(m => m.ManageLovMasterComponent)
      },
      {
        path: 'lov/manage/:id',
        loadComponent: () => import('./features/lov/manage-lov-master/manage-lov-master.component').then(m => m.ManageLovMasterComponent)
      },
      {
        path: 'user-role',
        loadComponent: () => import('./features/user-role/role-list/role-list.component').then(m => m.RoleListComponent)
      },
      {
        path: 'user-role/manage',
        loadComponent: () => import('./features/user-role/manage-role/manage-role.component').then(m => m.ManageRoleComponent)
      },
      {
        path: 'user-role/manage/:id',
        loadComponent: () => import('./features/user-role/manage-role/manage-role.component').then(m => m.ManageRoleComponent)
      },
      {
        path: 'user-master',
        loadComponent: () => import('./features/user-master/user-list/user-list.component').then(m => m.UserListComponent)
      },
      {
        path: 'user-master/manage',
        loadComponent: () => import('./features/user-master/manage-user/manage-user.component').then(m => m.ManageUserComponent)
      },
      {
        path: 'user-master/manage/:id',
        loadComponent: () => import('./features/user-master/manage-user/manage-user.component').then(m => m.ManageUserComponent)
      },
      {
        path: 'system-setting',
        loadComponent: () => import('./features/system-setting/system-setting.component').then(m => m.SystemSettingComponent)
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'auth/login'
  }
];
