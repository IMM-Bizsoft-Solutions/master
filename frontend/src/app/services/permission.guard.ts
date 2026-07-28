import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const permissionGuard: CanMatchFn = (route, _segments) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const featureCode = route.data?.['feature_code'] as string | undefined;

  if (!featureCode) {
    return true;
  }

  if (auth.hasPermission(featureCode, 'view')) {
    return true;
  }

  router.navigate(['/not-found']);
  return false;
};
