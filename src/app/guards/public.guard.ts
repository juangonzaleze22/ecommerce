import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const publicGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  console.log('Public guard checking authentication...');
  console.log('Is authenticated:', auth.isAuthenticated());
  if (auth.isAuthenticated()) {
    console.log('User is authenticated, redirecting...');
    auth.redirectAfterLogin(router);
    return false;
  }
  console.log('User is not authenticated, allowing access to public route');
  return true;
}; 