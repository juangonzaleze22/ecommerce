import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ConfirmationModalData {
  title: string;
  message: string;
  entityName?: string;
  entityType?: string;
  confirmText?: string;
  cancelText?: string;
  confirmColor?: 'danger' | 'warning' | 'primary';
}

@Component({
  selector: 'app-confirmation-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <!-- Modal nativo -->
    <div *ngIf="visible" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-lg shadow-xl max-w-md w-full">
        <!-- Header -->
        <div class="flex items-center justify-between p-6 border-b">
          <h2 class="text-xl font-semibold text-gray-900">{{ data.title }}</h2>
          <button 
            *ngIf="!loading"
            (click)="onHide()"
            class="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>

        <!-- Content -->
        <div class="p-6">
          <div class="flex items-start space-x-4">
            <!-- Icono dinámico -->
            <div class="flex-shrink-0">
              <div [class]="'w-12 h-12 rounded-full flex items-center justify-center ' + getIconBgClass()">
                <!-- Icono de advertencia (danger) -->
                <svg 
                  *ngIf="data.confirmColor === 'danger'"
                  [class]="'w-6 h-6 ' + getIconClass()" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
                </svg>
                
                <!-- Icono de advertencia (warning) -->
                <svg 
                  *ngIf="data.confirmColor === 'warning'"
                  [class]="'w-6 h-6 ' + getIconClass()" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
                </svg>
                
                <!-- Icono de información (primary) -->
                <svg 
                  *ngIf="data.confirmColor === 'primary'"
                  [class]="'w-6 h-6 ' + getIconClass()" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
            </div>

            <!-- Mensaje -->
            <div class="flex-1">
              <p class="text-sm text-gray-700 mb-2">{{ data.message }}</p>
              <p *ngIf="data.entityName" class="text-sm font-medium text-gray-900">
                {{ data.entityName }}
              </p>
              <p *ngIf="data.entityType" class="text-xs text-gray-500">
                Tipo: {{ data.entityType }}
              </p>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="flex justify-end gap-3 p-6 border-t bg-gray-50 rounded-b-lg">
          <button 
            *ngIf="!loading"
            (click)="onHide()"
            class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            {{ data.cancelText || 'Cancelar' }}
          </button>
          <button 
            (click)="onConfirm()"
            [disabled]="loading"
            [class]="'px-4 py-2 text-sm font-medium text-white rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 ' + getConfirmButtonClass()"
          >
            <span *ngIf="!loading">{{ data.confirmText || 'Confirmar' }}</span>
            <span *ngIf="loading">Procesando...</span>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class ConfirmationModalComponent {
  @Input() visible: boolean = false;
  @Input() data: ConfirmationModalData = {
    title: 'Confirmar acción',
    message: '¿Estás seguro de que quieres realizar esta acción?',
    confirmText: 'Confirmar',
    cancelText: 'Cancelar',
    confirmColor: 'danger'
  };
  @Input() loading: boolean = false;
  
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  onHide() {
    this.visibleChange.emit(false);
    this.cancel.emit();
  }

  onConfirm() {
    this.confirm.emit();
  }

  getIconClass(): string {
    const colorMap = {
      danger: 'text-red-600',
      warning: 'text-yellow-600',
      primary: 'text-blue-600'
    };
    return colorMap[this.data.confirmColor || 'danger'];
  }

  getIconBgClass(): string {
    const bgMap = {
      danger: 'bg-red-100',
      warning: 'bg-yellow-100',
      primary: 'bg-blue-100'
    };
    return bgMap[this.data.confirmColor || 'danger'];
  }

  getConfirmButtonClass(): string {
    const buttonMap = {
      danger: 'bg-red-600 hover:bg-red-700 focus:ring-red-500',
      warning: 'bg-yellow-600 hover:bg-yellow-700 focus:ring-yellow-500',
      primary: 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500'
    };
    return buttonMap[this.data.confirmColor || 'danger'];
  }
} 