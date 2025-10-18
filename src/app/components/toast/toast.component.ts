import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="show" class="fixed top-6 right-6 z-50 min-w-[250px] max-w-xs shadow-lg rounded px-4 py-3 flex items-center gap-2 animate-fade-in"
      [ngClass]="{
        'bg-green-100 text-green-700': type === 'success',
        'bg-red-100 text-red-700': type === 'error',
        'bg-blue-100 text-blue-700': type === 'info',
        'bg-yellow-100 text-yellow-700': type === 'warning',
        'border-l-4': true,
        'border-green-500': type === 'success',
        'border-red-500': type === 'error',
        'border-blue-500': type === 'info',
        'border-yellow-500': type === 'warning',
      }">
      <span class="font-bold capitalize">{{ type }}</span>
      <span class="flex-1">{{ message }}</span>
      <button (click)="close()" class="ml-2 text-xl leading-none">&times;</button>
    </div>
  `,
  styles: [
    `
    .animate-fade-in {
      animation: fadeIn 0.3s;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-20px); }
      to { opacity: 1; transform: translateY(0); }
    }
    `
  ]
})
export class ToastComponent implements OnInit {
  @Input() message = '';
  @Input() type: 'success' | 'error' | 'info' | 'warning' = 'info';
  @Input() duration = 3500;
  show = true;

  ngOnInit() {
    setTimeout(() => this.close(), this.duration);
  }

  close() {
    this.show = false;
  }
} 