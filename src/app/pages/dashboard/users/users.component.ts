import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { User } from '../../../components/dashboard-header/dashboard-header.component';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './users.component.html',
  styles: []
})
export class UsersComponent {
  currentUser: User = {
    name: 'Usuario',
    email: 'usuario@ejemplo.com'
  };

  users = [
    { name: 'Ana García', email: 'ana.garcia@ejemplo.com', role: 'Administrador', active: true },
    { name: 'Carlos López', email: 'carlos.lopez@ejemplo.com', role: 'Usuario', active: true },
    { name: 'María Rodríguez', email: 'maria.rodriguez@ejemplo.com', role: 'Editor', active: false },
    { name: 'Pedro Sánchez', email: 'pedro.sanchez@ejemplo.com', role: 'Usuario', active: true },
    { name: 'Laura Torres', email: 'laura.torres@ejemplo.com', role: 'Administrador', active: true }
  ];

  constructor(
    private router: Router,
    private authService: AuthService
  ) {
    this.loadUserData();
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

  getRoleClass(role: string): string {
    switch (role) {
      case 'Administrador':
        return 'bg-red-100 text-red-800';
      case 'Editor':
        return 'bg-yellow-100 text-yellow-800';
      case 'Usuario':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  handleLogout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
} 