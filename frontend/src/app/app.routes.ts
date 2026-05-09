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
        redirectTo: 'ledgers',
        pathMatch: 'full'
      },
      {
        path: 'ledgers',
        loadComponent: () => import('./features/masters/ledger-master/list/ledger-list.component').then(m => m.LedgerListComponent)
      },
      {
        path: 'ledgers/new',
        loadComponent: () => import('./features/masters/ledger-master/form/ledger-form.component').then(m => m.LedgerFormComponent)
      },
      {
        path: 'ledgers/edit/:id',
        loadComponent: () => import('./features/masters/ledger-master/form/ledger-form.component').then(m => m.LedgerFormComponent)
      },
      {
        path: 'ledgers/view/:id',
        loadComponent: () => import('./features/masters/ledger-master/form/ledger-form.component').then(m => m.LedgerFormComponent)
      },
      {
        path: 'parties',
        loadComponent: () => import('./features/masters/customer-vendor-master/list/party-list.component').then(m => m.PartyListComponent)
      },
      {
        path: 'parties/new',
        loadComponent: () => import('./features/masters/customer-vendor-master/form/party-form.component').then(m => m.PartyFormComponent)
      },
      {
        path: 'parties/edit/:id',
        loadComponent: () => import('./features/masters/customer-vendor-master/form/party-form.component').then(m => m.PartyFormComponent)
      },
      {
        path: 'parties/view/:id',
        loadComponent: () => import('./features/masters/customer-vendor-master/form/party-form.component').then(m => m.PartyFormComponent)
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
        path: 'customers',
        loadComponent: () => import('./features/masters/customer/customer-list.component').then(m => m.CustomerListComponent)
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
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'auth/login'
  }
];
