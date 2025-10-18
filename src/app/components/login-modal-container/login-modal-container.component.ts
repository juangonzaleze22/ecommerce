import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoginModalService } from '../../services/login-modal.service';
import { LoginComponent } from '../../pages/login/login.component';

@Component({
  selector: 'app-login-modal-container',
  standalone: true,
  imports: [CommonModule, LoginComponent],

  template: `
    <app-login
      [isModal]="true"
      *ngIf="loginModalService.isOpen"
      (loginSuccess)="onLoginSuccess()"
      (close)="onClose()"
    ></app-login>
  `
})
export class LoginModalContainerComponent {
  constructor(public loginModalService: LoginModalService) {}

  onLoginSuccess() {
    this.loginModalService.close();
  }

  onClose() {
    this.loginModalService.close();
  }
} 