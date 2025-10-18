import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastData {
  message: string;
  type?: ToastType;
  duration?: number;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private toastSubject = new Subject<ToastData>();

  get toast$(): Observable<ToastData> {
    return this.toastSubject.asObservable();
  }

  show(message: string, type: ToastType = 'info', duration = 3500) {
    this.toastSubject.next({ message, type, duration });
  }
} 