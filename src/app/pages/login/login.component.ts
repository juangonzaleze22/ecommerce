import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ButtonComponent } from '../../components/button/button.component';
import { AlertComponent } from '../../components/alert/alert.component';
import { InputComponent } from '../../components/input/input.component';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, ButtonComponent, AlertComponent, InputComponent],
  template: `
    <!-- Modal nativo -->
    <div *ngIf="isModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <!-- Header -->
        <div class="flex items-center justify-between p-6 border-b">
          <h2 class="text-2xl font-bold text-gray-900">Iniciar Sesión</h2>
          <button 
            (click)="closeModal()"
            class="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>

        <!-- Form -->
        <div class="p-6">
          <ng-container [ngTemplateOutlet]="loginFormTemplate"></ng-container>
        </div>
      </div>
    </div>

    <!-- Página completa -->
    <div *ngIf="!isModal" class="min-h-screen flex items-center justify-center bg-gray-50">
      <div class="bg-white p-8 rounded shadow-md w-full max-w-sm">
        <h2 class="text-2xl font-bold mb-6 text-center text-primary">Login</h2>
        <ng-container [ngTemplateOutlet]="loginFormTemplate"></ng-container>
      </div>
    </div>

    <!-- Template del formulario (reutilizable) -->
    <ng-template #loginFormTemplate>
      <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-4">
        @if (errorMsg) {
          <app-alert [message]="errorMsg" type="error"></app-alert>
        }
       
        <app-input
          label="Correo electrónico"
          type="email"
          placeholder="ejemplo@correo.com"
          [formControl]="email"
          [error]="getFieldError('email')"
        ></app-input>
        
        <app-input
          label="Contraseña"
          [type]="showPassword ? 'text' : 'password'"
          placeholder="Ingresa tu contraseña"
          [formControl]="password"
          [error]="getFieldError('password')"
        ></app-input>
        
        <app-button color="primary" type="submit" [disabled]="loginForm.invalid || loading" [fullWidth]="true">
          @if (!loading) { Iniciar Sesión }
          @if (loading) { Iniciando sesión... }
        </app-button>
  
        <div class="flex flex-col gap-2 mt-6">
          @for (btn of socialButtons; track btn.platform) {
            <app-button color="secondary" type="button" (click)="btn.action()" [fullWidth]="true">
              <span class="flex items-center justify-center gap-2">
                <img [src]="btn.icon" class="w-5 h-5"> {{ btn.label }}
              </span>
            </app-button>
          }
        </div>
        
        <div class="mt-6 text-center text-sm">
          ¿No tienes cuenta? 
          @if (isModal) {
            <button (click)="goToRegister()" class="text-primary font-semibold hover:underline">Regístrate aquí</button>
          } @else {
            <a routerLink="/register" class="text-primary font-semibold hover:underline">Regístrate aquí</a>
          }
        </div>
      </form>
    </ng-template>
  `,
  styles: []
})
export class LoginComponent {
  @Input() isModal = false;
  @Output() loginSuccess = new EventEmitter<void>();
  @Output() close = new EventEmitter<void>();

  loginForm: FormGroup;
  showPassword = false;
  loading = false;
  errorMsg = '';
  
  socialButtons = [
    {
      platform: 'google',
      label: 'Login with Google',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg',
      action: () => this.loginWithGoogle(),
    },
    {
      platform: 'facebook',
      label: 'Login with Facebook',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/facebook/facebook-original.svg',
      action: () => this.loginWithFacebook(),
    },
  ];

  constructor(
    private fb: FormBuilder, 
    private auth: AuthService, 
    private router: Router, 
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  get email() { return this.loginForm.get('email') as import('@angular/forms').FormControl; }
  get password() { return this.loginForm.get('password') as import('@angular/forms').FormControl; }

  getFieldError(fieldName: string): string {
    const field = this.loginForm.get(fieldName);
    if (!field || !field.invalid || !(field.dirty || field.touched)) return '';
    
    const errors = field.errors;
    if (!errors) return '';
    
    const errorMessages: { [key: string]: { [key: string]: string } } = {
      email: {
        required: 'Correo electrónico requerido',
        email: 'Formato de correo inválido'
      },
      password: {
        required: 'Contraseña requerida',
        minlength: 'La contraseña debe tener al menos 6 caracteres'
      }
    };
    
    const firstError = Object.keys(errors)[0];
    return errorMessages[fieldName]?.[firstError] || '';
  }

  onSubmit() {
    if (this.loginForm.valid) {
      this.loading = true;
      this.errorMsg = '';
      this.cdr.markForCheck();
      const { email, password } = this.loginForm.value;
      
      this.auth.login(email, password).subscribe({
        next: (res) => {
          console.log('Login response:', res);
          this.auth.handleLoginResponse(res);
          if (res && res.token && res.user) {
            this.toast.show('¡Bienvenido, ' + res.user.name + '!', 'success');
            
            if (this.isModal) {
              this.loginSuccess.emit();
              this.closeModal();
            } else {
              console.log('Redirecting after login...');
              this.auth.redirectAfterLogin(this.router);
            }
          } else {
            console.log('Invalid response structure:', res);
          }
          this.loading = false;
          this.cdr.markForCheck();
        },
        error: (err) => {
          this.errorMsg = err?.error?.message || 'Login failed.';
          this.toast.show(this.errorMsg, 'error');
          this.loading = false;
          this.cdr.markForCheck();
        }
      });
    }
  }

  closeModal() {
    this.close.emit();
  }

  goToRegister() {
    this.closeModal();
    this.router.navigate(['/register']);
  }

  loginWithGoogle() {
    this.errorMsg = 'Google login not implemented.';
    this.cdr.markForCheck();
  }

  loginWithFacebook() {
    this.errorMsg = 'Facebook login not implemented.';
    this.cdr.markForCheck();
  }
} 