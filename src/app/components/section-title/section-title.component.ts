import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-section-title',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="text-center mb-8">
      <h2 class="text-4xl font-extrabold mb-1">{{ title }}</h2>
      <p *ngIf="subtitle" class="text-gray-500 mb-4">{{ subtitle }}</p>
    </div>
  `
})
export class SectionTitleComponent {
  @Input() title!: string;
  @Input() subtitle?: string;
} 