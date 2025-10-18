import { Component, Input, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface SelectOption {
  value: string | number;
  label: string;
}

@Component({
  selector: 'app-select',
  standalone: true,
  imports: [CommonModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SelectComponent),
      multi: true
    }
  ],
  template: `
    <div class="mb-4">
      @if (label) {
        <label class="block text-sm font-medium text-gray-700 mb-2">{{ label }}</label>
      }
      <select
        [ngClass]="'w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors' + (error ? ' border-red-500' : '')"
        (change)="onSelectChange($event)"
        (blur)="onTouched()"
        [disabled]="disabled || loading"
      >
        @if (placeholder) {
          <option value="" disabled [selected]="!value">
            {{ loading ? loadingText : placeholder }}
          </option>
        }
        @for (option of options; track $index) {
          <option [value]="option.value" [selected]="option.value === value">
            {{ option.label }}
          </option>
        }
      </select>
      @if (error) {
        <p class="mt-1 text-sm text-red-600">{{ error }}</p>
      }
    </div>
  `,
  styles: []
})
export class SelectComponent implements ControlValueAccessor {
  @Input() label?: string;
  @Input() placeholder?: string;
  @Input() loadingText = 'Cargando...';
  @Input() options: SelectOption[] = [];
  @Input() error?: string;
  @Input() disabled?: boolean;
  @Input() loading?: boolean;

  value: any = '';
  onChange = (_: any) => {};
  onTouched = () => {};

  writeValue(value: any): void {
    this.value = value;
  }
  
  registerOnChange(fn: any): void {
    this.onChange = fn;
  }
  
  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }
  
  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
  
  onSelectChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.value = select.value;
    this.onChange(select.value);
  }
} 