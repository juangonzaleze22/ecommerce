import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Agency } from '../../services/agency.service';

@Component({
  selector: 'app-agency-card',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors">
      <div class="flex items-center gap-3 flex-1 min-w-0">
        <div class="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-medium flex-shrink-0">
          {{ index + 1 }}
        </div>
        <div class="flex-1 min-w-0">
          <p class="font-medium text-gray-900 truncate">{{ agency.nombre }}</p>
          <p class="text-sm text-gray-600 truncate">{{ agency.estado }} - {{ agency.codigo }}</p>
          <p class="text-xs text-gray-500 truncate">{{ agency.direccion }}</p>
        </div>
      </div>
      
      @if (showRemoveButton) {
        <button 
          (click)="onRemoveClick()"
          class="text-red-600 hover:text-red-800 p-1 transition-colors flex-shrink-0"
          title="Eliminar agencia"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class AgencyCardComponent {
  @Input() agency!: Agency;
  @Input() index: number = 0;
  @Input() showRemoveButton: boolean = true;

  @Output() removeClick = new EventEmitter<void>();

  onRemoveClick() {
    this.removeClick.emit();
  }
}
