import { Routes } from '@angular/router';
import { permissionGuard } from '../services/permission.guard';

export const appsRoutes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    loadComponent: () => import('../features/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'items',
    data: { feature_code: 'ITEMS' },
    canMatch: [permissionGuard],
    loadComponent: () => import('../features/masters/product-item-master/list/item-list.component').then(m => m.ItemListComponent)
  },
  {
    path: 'items/new',
    data: { feature_code: 'ITEMS' },
    canMatch: [permissionGuard],
    loadComponent: () => import('../features/masters/product-item-master/form/item-form.component').then(m => m.ItemFormComponent)
  },
  {
    path: 'items/edit/:id',
    data: { feature_code: 'ITEMS' },
    canMatch: [permissionGuard],
    loadComponent: () => import('../features/masters/product-item-master/form/item-form.component').then(m => m.ItemFormComponent)
  },
  {
    path: 'items/view/:id',
    data: { feature_code: 'ITEMS' },
    canMatch: [permissionGuard],
    loadComponent: () => import('../features/masters/product-item-master/form/item-form.component').then(m => m.ItemFormComponent)
  },
  {
    path: 'ledger-groups',
    data: { feature_code: 'LEDGER_GROUP' },
    canMatch: [permissionGuard],
    loadComponent: () => import('../features/masters/ledger-group/ledger-group.component').then(m => m.LedgerGroupComponent)
  },
  {
    path: 'ledgers',
    data: { feature_code: 'LEDGER' },
    canMatch: [permissionGuard],
    loadComponent: () => import('../features/masters/ledger/ledger.component').then(m => m.LedgerComponent)
  },
  {
    path: 'customers',
    data: { feature_code: 'CUSTOMER' },
    canMatch: [permissionGuard],
    loadComponent: () => import('../features/masters/customer/customer-list.component').then(m => m.CustomerListComponent)
  },
  {
    path: 'vendors',
    data: { feature_code: 'VENDOR' },
    canMatch: [permissionGuard],
    loadComponent: () => import('../features/masters/vendor/vendor.component').then(m => m.VendorComponent)
  },
  {
    path: 'lov',
    data: { feature_code: 'LOV' },
    canMatch: [permissionGuard],
    loadComponent: () => import('../features/lov/lov-master/lov-master.component').then(m => m.LovMasterComponent)
  },
  {
    path: 'lov/manage',
    data: { feature_code: 'LOV' },
    canMatch: [permissionGuard],
    loadComponent: () => import('../features/lov/manage-lov-master/manage-lov-master.component').then(m => m.ManageLovMasterComponent)
  },
  {
    path: 'lov/manage/:id',
    data: { feature_code: 'LOV' },
    canMatch: [permissionGuard],
    loadComponent: () => import('../features/lov/manage-lov-master/manage-lov-master.component').then(m => m.ManageLovMasterComponent)
  },
  {
    path: 'user-role',
    data: { feature_code: 'USER_ROLE' },
    canMatch: [permissionGuard],
    loadComponent: () => import('../features/user-role/role-list/role-list.component').then(m => m.RoleListComponent)
  },
  {
    path: 'user-role/manage',
    data: { feature_code: 'USER_ROLE' },
    canMatch: [permissionGuard],
    loadComponent: () => import('../features/user-role/manage-role/manage-role.component').then(m => m.ManageRoleComponent)
  },
  {
    path: 'user-role/manage/:id',
    data: { feature_code: 'USER_ROLE' },
    canMatch: [permissionGuard],
    loadComponent: () => import('../features/user-role/manage-role/manage-role.component').then(m => m.ManageRoleComponent)
  },
  {
    path: 'user-master',
    data: { feature_code: 'USER_MASTER' },
    canMatch: [permissionGuard],
    loadComponent: () => import('../features/user-master/user-list/user-list.component').then(m => m.UserListComponent)
  },
  {
    path: 'user-master/manage',
    data: { feature_code: 'USER_MASTER' },
    canMatch: [permissionGuard],
    loadComponent: () => import('../features/user-master/manage-user/manage-user.component').then(m => m.ManageUserComponent)
  },
  {
    path: 'user-master/manage/:id',
    data: { feature_code: 'USER_MASTER' },
    canMatch: [permissionGuard],
    loadComponent: () => import('../features/user-master/manage-user/manage-user.component').then(m => m.ManageUserComponent)
  },
  {
    path: 'system-setting',
    data: { feature_code: 'SYSTEM_SETTING' },
    canMatch: [permissionGuard],
    loadComponent: () => import('../features/system-setting/system-setting.component').then(m => m.SystemSettingComponent)
  },
  {
    path: 'journal',
    // data: { feature_code: 'VOUCHER' },
    // canMatch: [permissionGuard],
    loadComponent: () => import('../features/voucher/journal/journal.component').then(m => m.JournalComponent)
  }
];
