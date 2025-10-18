import { inject } from '@angular/core';
import { CanActivateFn, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard = (allowedRoles: string[]): CanActivateFn => {
  return (route: ActivatedRouteSnapshot) => {
    const auth = inject(AuthService);
    const router = inject(Router);
    
    console.log('Role guard checking authentication and role...');
    console.log('Is authenticated:', auth.isAuthenticated());
    console.log('User role:', auth.getRole());
    console.log('Allowed roles:', allowedRoles);
    
    // Verificar si el usuario está autenticado
    if (!auth.isAuthenticated()) {
      console.log('User is not authenticated, redirecting to login...');
      router.navigate(['/login']);
      return false;
    }
    
    // Verificar si el usuario tiene uno de los roles permitidos
    const userRole = auth.getRole();
    const hasAllowedRole = allowedRoles.some(role => 
      userRole?.toLowerCase() === role.toLowerCase()
    );
    
    if (!hasAllowedRole) {
      console.log('User does not have required role, redirecting to home...');
      router.navigate(['/']);
      return false;
    }
    
    console.log('User has required role, allowing access');
    return true;
  };
}; 