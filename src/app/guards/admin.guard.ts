import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  
  console.log('Admin guard checking authentication and role...');
  console.log('Is authenticated:', auth.isAuthenticated());
  console.log('User role:', auth.getRole());
  
  // Verificar si el usuario está autenticado
  if (!auth.isAuthenticated()) {
    console.log('User is not authenticated, redirecting to login...');
    router.navigate(['/login']);
    return false;
  }
  
  // Verificar si el usuario tiene rol de administrador
  const userRole = auth.getRole();
  if (userRole !== 'ADMIN') {
    console.log('User is not admin, redirecting to home...');
    router.navigate(['/']);
    return false;
  }
  
  console.log('User is authenticated and is admin, allowing access to dashboard');
  return true;
}; 