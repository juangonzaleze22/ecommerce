import { Component, Input, ContentChild, TemplateRef, ElementRef, HostListener, ViewChild, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dropdown',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="relative inline-block" #dropdownRoot>
      <div class="cursor-pointer select-none" (mouseenter)="onMouseEnter()" (mouseleave)="onMouseLeave()">
        <ng-content select="[dropdown-trigger]"></ng-content>
      </div>
      <div *ngIf="open" class="absolute right-0 top-full w-48 bg-white rounded shadow-lg z-50 animate-fade-in" (mouseenter)="onMouseEnter()" (mouseleave)="onMouseLeave()">
        <ng-content select="[dropdown-content]"></ng-content>
      </div>
    </div>
  `,
  styles: [
    `
    .animate-fade-in {
      animation: fadeIn 0.15s;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    `
  ]
})
export class DropdownComponent {
  open = false;
  
  @Output() dropdownToggled = new EventEmitter<boolean>();
  
  setOpen(value: boolean) {
    if (this.open !== value) {
      this.open = value;
      this.dropdownToggled.emit(value);
    }
  }
  
  onMouseEnter() {
    this.setOpen(true);
  }
  
  onMouseLeave() {
    this.setOpen(false);
  }
} 