import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button
      [ngClass]="{
        'bg-blue-600 text-white hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2': color === 'primary' && !disabled,
        'bg-gray-400 text-gray-200 cursor-not-allowed opacity-60': color === 'primary' && disabled,
        'bg-gray-200 text-gray-800 hover:bg-gray-300 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2': color === 'secondary' && !disabled,
        'bg-gray-100 text-gray-400 cursor-not-allowed opacity-60': color === 'secondary' && disabled,
        'bg-red-600 text-white hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2': color === 'danger' && !disabled,
        'bg-red-300 text-red-100 cursor-not-allowed opacity-60': color === 'danger' && disabled,
        'bg-yellow-600 text-white hover:bg-yellow-700 focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2': color === 'warning' && !disabled,
        'bg-yellow-300 text-yellow-100 cursor-not-allowed opacity-60': color === 'warning' && disabled,
        'px-6 py-2 rounded-lg font-medium transition-all duration-200 ease-in-out': true,
        'w-full': fullWidth,
        'transform active:scale-95': !disabled,
         customClass
      }"
      [type]="type"
      [disabled]="disabled"
      [style.color]="computeTextColor()"
      [attr.aria-label]="ariaLabel"
      [attr.id]="id"
      [attr.name]="name"
      [attr.autofocus]="autofocus"
    >
      <ng-content></ng-content>
    </button>
  `,
  styles: []
})
export class ButtonComponent {
  @Input() color: 'primary' | 'secondary' | 'danger' | 'warning' = 'primary';
  @Input() type: 'button' | 'submit' = 'button';
  @Input() disabled?: boolean;
  @Input() ariaLabel?: string;
  @Input() id?: string;
  @Input() name?: string;
  @Input() autofocus?: boolean;
  @Input() fullWidth?: boolean;
  @Input() customClass?: string;

  computeTextColor(): string | null {
    if (this.color === 'primary') {
      return this.disabled ? '#e5e7eb' : '#ffffff';
    }
    if (this.color === 'danger') {
      return this.disabled ? '#fee2e2' : '#ffffff';
    }
    if (this.color === 'warning') {
      return this.disabled ? '#fef3c7' : '#ffffff';
    }
    if (this.color === 'secondary') {
      return this.disabled ? '#9ca3af' : '#1f2937';
    }
    return null;
  }
} 