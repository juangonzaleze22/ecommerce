import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, ToastData } from '../../services/toast.service';
import { ToastComponent } from './toast.component';

@Component({
  selector: 'app-toast-host',
  standalone: true,
  imports: [CommonModule, ToastComponent],
  template: `
    <ng-container *ngFor="let toast of toasts">
      <app-toast [message]="toast.message" [type]="toast.type || 'info'" [duration]="toast.duration || 3500" (ngOnDestroy)="removeToast(toast)"></app-toast>
    </ng-container>
  `
})
export class ToastHostComponent implements OnInit {
  toasts: ToastData[] = [];

  constructor(private toastService: ToastService) {}

  ngOnInit() {
    this.toastService.toast$.subscribe(toast => {
      this.toasts.push(toast);
      setTimeout(() => this.removeToast(toast), toast.duration || 3500);
    });
  }

  removeToast(toast: ToastData) {
    this.toasts = this.toasts.filter(t => t !== toast);
  }
} 