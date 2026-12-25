import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService, Role } from './auth.service';

export const authGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const user = auth.user();

  if (!user || !auth.token) {
    return router.createUrlTree(['/login']);
  }

  const roles = route.data['roles'] as Role[] | undefined;

  if (roles && !roles.includes(user.role)) {
    return router.createUrlTree([auth.homeFor(user.role)]);
  }

  return true;
};