import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-date-time-display',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex items-center gap-2" [ngClass]="containerClass">
      <!-- Fecha -->
      <div *ngIf="showDate" class="flex items-center gap-1">
        <div *ngIf="showIcons" class="w-4 h-4 text-gray-500" [ngClass]="iconClass">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z">
            </path>
          </svg>
        </div>
        <span [ngClass]="'text-gray-700 font-medium ' + dateClass">{{ datePart }}</span>
      </div>
      
      <!-- Separador -->
      <span *ngIf="showSeparator && showDate && showTime" class="text-gray-400">•</span>
      
      <!-- Hora -->
      <div *ngIf="showTime" class="flex items-center gap-1">
        <div *ngIf="showIcons" class="w-4 h-4 text-gray-500" [ngClass]="iconClass">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z">
            </path>
          </svg>
        </div>
        <span [ngClass]="'text-gray-700 font-medium ' + timeClass">{{ timePart }}</span>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: inline-block;
    }
  `]
})
export class DateTimeDisplayComponent implements OnInit {
  @Input() date: string | Date | null = null;
  @Input() format: 'short' | 'medium' | 'long' = 'medium';
  @Input() showIcons: boolean = true;
  @Input() showSeparator: boolean = true;
  @Input() dateClass: string = '';
  @Input() timeClass: string = '';
  @Input() containerClass: string = 'text-sm';
  @Input() iconClass: string = '';
  @Input() showTime: boolean = true;
  @Input() showDate: boolean = true;

  datePart: string = '';
  timePart: string = '';

  ngOnInit() {
    this.formatDateTime();
  }

  private formatDateTime() {
    if (!this.date) {
      this.datePart = '--/--/----';
      this.timePart = '--:--';
      return;
    }

    const dateObj = new Date(this.date);
    
    if (isNaN(dateObj.getTime())) {
      this.datePart = '--/--/----';
      this.timePart = '--:--';
      return;
    }

    // Formatear fecha según el formato seleccionado
    switch (this.format) {
      case 'short':
        this.datePart = dateObj.toLocaleDateString('es-ES', {
          day: '2-digit',
          month: '2-digit',
          year: '2-digit'
        });
        break;
      case 'medium':
        this.datePart = dateObj.toLocaleDateString('es-ES', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric'
        });
        break;
      case 'long':
        this.datePart = dateObj.toLocaleDateString('es-ES', {
          weekday: 'short',
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        });
        break;
    }

    // Formatear hora
    this.timePart = dateObj.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  }
}
