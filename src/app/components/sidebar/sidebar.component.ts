import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

export interface SidebarItem {
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside 
      class="bg-gray-900 text-white w-64 min-h-screen transition-all duration-300 ease-in-out"
      [class.w-16]="collapsed"
      [class.-translate-x-full]="hidden"
    >
      <!-- Header del sidebar -->
      <div class="p-4 border-b border-gray-700">
        <div class="flex items-center justify-between">
          <h2 *ngIf="!collapsed" class="text-xl font-bold">Dashboard</h2>
          <div class="flex items-center space-x-2">
            <button 
              (click)="toggleCollapse()"
              class="p-2 rounded hover:bg-gray-700 transition-colors"
              [title]="collapsed ? 'Expandir' : 'Colapsar'"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path *ngIf="!collapsed" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
                <path *ngIf="collapsed" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h8M4 18h16"></path>
              </svg>
            </button>
            <button 
              (click)="toggleHidden()"
              class="p-2 rounded hover:bg-gray-700 transition-colors lg:hidden"
              title="Ocultar sidebar"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Navegación -->
      <nav class="p-4">
        <ul class="space-y-2">
          <li *ngFor="let item of menuItems">
            <a 
              [routerLink]="item.route"
              routerLinkActive="bg-blue-600"
              class="flex items-center px-3 py-2 rounded-lg hover:bg-gray-700 transition-colors group"
            >
              <span class="text-xl mr-3" [innerHTML]="item.icon"></span>
              <span *ngIf="!collapsed" class="group-hover:text-blue-300">{{ item.label }}</span>
            </a>
          </li>
        </ul>
      </nav>
    </aside>
  `,
  styles: []
})
export class SidebarComponent {
  @Input() collapsed = false;
  @Input() hidden = false;
  @Output() collapsedChange = new EventEmitter<boolean>();
  @Output() hiddenChange = new EventEmitter<boolean>();

  menuItems: SidebarItem[] = [
    {
      label: 'Inicio',
      icon: '🏠',
      route: '/dashboard/home'
    },
    {
      label: 'Usuarios',
      icon: '👥',
      route: '/dashboard/users'
    },
    {
      label: 'Productos',
      icon: '📦',
      route: '/dashboard/products'
    },
    {
      label: 'Órdenes',
      icon: '📋',
      route: '/dashboard/orders'
    },
    {
      label: 'Categorías',
      icon: '🏷️',
      route: '/dashboard/categories'
    },
    {
      label: 'Marcas',
      icon: '🏭',
      route: '/dashboard/brands'
    },
    {
      label: 'Configuración',
      icon: '⚙️',
      route: '/dashboard/settings'
    }
  ];

  toggleCollapse() {
    this.collapsed = !this.collapsed;
    this.collapsedChange.emit(this.collapsed);
  }

  toggleHidden() {
    this.hidden = !this.hidden;
    this.hiddenChange.emit(this.hidden);
  }
} 