import { Routes } from '@angular/router';
import { AppLayout } from './layout/components/app.layout';
import { AuthLayout } from './layout/components/app.authlayout';
import { authGuard } from './services/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/app/dashboard', pathMatch: 'full' },
  {
    path: 'app',
    component: AppLayout,
    canMatch: [authGuard],
    loadChildren: () => import('./apps/apps.routes').then(m => m.appsRoutes)
  },
  {
    path: 'auth',
    component: AuthLayout,
    loadChildren: () => import('./layout/auth.routes').then(m => m.authRoutes)
  },
  {
    path: 'not-found',
    loadComponent: () => import('./features/public/not-found/not-found.component').then(m => m.NotFoundComponent)
  },
  { path: '**', redirectTo: '/not-found' }
];

