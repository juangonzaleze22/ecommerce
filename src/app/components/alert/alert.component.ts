import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-alert',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (message) {
      <div [ngClass]="{
        'bg-green-100 text-green-700': type === 'success',
        'bg-red-100 text-red-700': type === 'error',
        'bg-blue-100 text-blue-700': type === 'info',
        'bg-yellow-100 text-yellow-700': type === 'warning',
        'px-4 py-2 rounded mb-4 text-sm': true
      }">
        {{ message }}
      </div>
    }
  `,
  styles: []
})
export class AlertComponent {
  @Input() message = '';
  @Input() type: 'success' | 'error' | 'info' | 'warning' = 'info';
} 