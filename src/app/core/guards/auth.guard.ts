import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { FeaturesRoutes } from '@rs/common/constants';

export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isAuthenticated() || auth.getToken()) {
    return true;
  }

  return router.createUrlTree([`/${FeaturesRoutes.Auth.path}/login`], {
    queryParams: { returnUrl: state.url },
  });
};
