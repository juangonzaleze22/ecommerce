import { Injectable } from '@angular/core';
import { AuthService } from './auth.service';

export interface Role {
  name: string;
  displayName: string;
  permissions: string[];
}

@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private roles: { [key: string]: Role } = {
    admin: {
      name: 'admin',
      displayName: 'Administrador',
      permissions: [
        'dashboard.access',
        'users.manage',
        'products.manage',
        'orders.manage',
        'categories.manage',
        'brands.manage',
        'settings.manage'
      ]
    },
    manager: {
      name: 'manager',
      displayName: 'Gerente',
      permissions: [
        'dashboard.access',
        'products.manage',
        'orders.manage',
        'categories.manage',
        'brands.manage'
      ]
    },
    seller: {
      name: 'seller',
      displayName: 'Vendedor',
      permissions: [
        'dashboard.access',
        'orders.view',
        'products.view'
      ]
    },
    customer: {
      name: 'customer',
      displayName: 'Cliente',
      permissions: [
        'products.view',
        'orders.create'
      ]
    }
  };

  constructor(private authService: AuthService) {}

  getCurrentUserRole(): Role | null {
    const roleName = this.authService.getRole();
    if (!roleName) return null;
    
    return this.roles[roleName.toLowerCase()] || null;
  }

  hasPermission(permission: string): boolean {
    const userRole = this.getCurrentUserRole();
    if (!userRole) return false;
    
    return userRole.permissions.includes(permission);
  }

  hasAnyPermission(permissions: string[]): boolean {
    return permissions.some(permission => this.hasPermission(permission));
  }

  hasAllPermissions(permissions: string[]): boolean {
    return permissions.every(permission => this.hasPermission(permission));
  }

  isAdmin(): boolean {
    return this.hasPermission('dashboard.access') && this.getCurrentUserRole()?.name === 'admin';
  }

  isManager(): boolean {
    return this.hasPermission('dashboard.access') && this.getCurrentUserRole()?.name === 'manager';
  }

  isSeller(): boolean {
    return this.hasPermission('dashboard.access') && this.getCurrentUserRole()?.name === 'seller';
  }

  isCustomer(): boolean {
    return this.getCurrentUserRole()?.name === 'customer';
  }

  canAccessDashboard(): boolean {
    return this.hasPermission('dashboard.access');
  }

  canManageUsers(): boolean {
    return this.hasPermission('users.manage');
  }

  canManageProducts(): boolean {
    return this.hasPermission('products.manage');
  }

  canViewProducts(): boolean {
    return this.hasPermission('products.view');
  }

  canManageOrders(): boolean {
    return this.hasPermission('orders.manage');
  }

  canViewOrders(): boolean {
    return this.hasPermission('orders.view');
  }

  canCreateOrders(): boolean {
    return this.hasPermission('orders.create');
  }

  canManageCategories(): boolean {
    return this.hasPermission('categories.manage');
  }

  canManageBrands(): boolean {
    return this.hasPermission('brands.manage');
  }

  canManageSettings(): boolean {
    return this.hasPermission('settings.manage');
  }

  getRoleDisplayName(): string {
    const role = this.getCurrentUserRole();
    return role?.displayName || 'Usuario';
  }
} 