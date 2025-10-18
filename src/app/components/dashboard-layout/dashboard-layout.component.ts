import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { DashboardHeaderComponent, User } from '../dashboard-header/dashboard-header.component';
import { ToastHostComponent } from '../toast/toast-host.component';

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarComponent, DashboardHeaderComponent, ToastHostComponent],
  template: `
    <div class="flex h-screen bg-gray-100">
      <!-- Sidebar -->
      <app-sidebar 
        [collapsed]="sidebarCollapsed"
        [hidden]="sidebarHidden"
        (collapsedChange)="sidebarCollapsed = $event"
        (hiddenChange)="sidebarHidden = $event"
      ></app-sidebar>

      <!-- Overlay para móvil -->
      <div 
        *ngIf="!sidebarHidden" 
        (click)="sidebarHidden = true"
        class="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
      ></div>

      <!-- Contenido principal -->
      <div class="flex-1 flex flex-col overflow-hidden">
        <!-- Header -->
        <app-dashboard-header
          [pageTitle]="pageTitle"
          [user]="user"
          (toggleSidebar)="toggleSidebar()"
          (logout)="onLogout()"
        ></app-dashboard-header>

        <!-- Contenido -->
        <main class="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
          <ng-content></ng-content>
        </main>
      </div>
    </div>

    <!-- Toast notifications -->
    <app-toast-host></app-toast-host>
  `,
  styles: []
})
export class DashboardLayoutComponent {
  @Input() pageTitle = 'Dashboard';
  @Input() user?: User;
  @Output() logout = new EventEmitter<void>();

  sidebarCollapsed = false;
  sidebarHidden = false;

  toggleSidebar() {
    this.sidebarHidden = !this.sidebarHidden;
  }

  onLogout() {
    this.logout.emit();
  }
} 