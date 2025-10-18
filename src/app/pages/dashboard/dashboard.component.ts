import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { DashboardLayoutComponent } from '../../components/dashboard-layout/dashboard-layout.component';
import { User } from '../../components/dashboard-header/dashboard-header.component';
import { AuthService } from '../../services/auth.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, DashboardLayoutComponent, RouterOutlet],
  template: `
    <app-dashboard-layout 
      [pageTitle]="pageTitle"
      [user]="currentUser"
      (logout)="handleLogout()"
    >
      <router-outlet></router-outlet>
    </app-dashboard-layout>
  `,
  styles: []
})
export class DashboardComponent {
  currentUser: User = {
    name: 'Usuario',
    email: 'usuario@ejemplo.com'
  };

  pageTitle = 'Panel de Control';

  constructor(
    private router: Router,
    private authService: AuthService
  ) {
    this.loadUserData();
    this.setupRouteListener();
  }

  loadUserData() {
    const user = this.authService.getUser();
    if (user) {
      this.currentUser = {
        name: user.name || user.fullName || 'Usuario',
        email: user.email || 'usuario@ejemplo.com',
        avatar: user.profileImage || user.avatar
      };
    }
  }

  setupRouteListener() {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.updatePageTitle();
    });
  }

  updatePageTitle() {
    const url = this.router.url;
    if (url.includes('/dashboard/users')) {
      this.pageTitle = 'Gestión de Usuarios';
    } else if (url.includes('/dashboard/products/add')) {
      this.pageTitle = 'Agregar Producto';
    } else if (url.includes('/dashboard/products')) {
      this.pageTitle = 'Gestión de Productos';
    } else if (url.includes('/dashboard/orders')) {
      this.pageTitle = 'Gestión de Órdenes';
    } else if (url.includes('/dashboard/settings')) {
      this.pageTitle = 'Configuración';
    } else {
      this.pageTitle = 'Panel de Control';
    }
  }

  handleLogout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
} 