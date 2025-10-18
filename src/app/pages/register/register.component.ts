import { Component, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { ButtonComponent } from '../../components/button/button.component';
import { AlertComponent } from '../../components/alert/alert.component';
import { InputComponent } from '../../components/input/input.component';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { RegisterResponse } from '../../interfaces/auth.interfaces';
import { ToastService } from '../../services/toast.service';
import { AgencySelectorModalComponent } from '../../components/agency-selector-modal/agency-selector-modal.component';
import { AgencyCardComponent } from '../../components/agency-card/agency-card.component';
import { Agency } from '../../services/agency.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-register',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, ButtonComponent, AlertComponent, InputComponent, AgencySelectorModalComponent, AgencyCardComponent, CommonModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gray-50">
      <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="bg-white p-8 rounded shadow-md w-full max-w-md">
        <h2 class="text-2xl font-bold mb-6 text-center text-primary">Register</h2>
        @if (errorMsg) {
          <app-alert [message]="errorMsg" type="error"></app-alert>
        }
        @if (successMsg) {
          <app-alert [message]="successMsg" type="success"></app-alert>
        }

        <app-input
          label="Nombre*"
          type="text"
          placeholder="Ingresa tu nombre"
          [formControl]="name"
          [error]="name.invalid && (name.dirty || name.touched) ? (name.errors?.['required'] ? 'Nombre requerido.' : '') : ''"
        ></app-input>
        <app-input
          label="Correo electrónico*"
          type="email"
          placeholder="Ingresa tu correo electrónico"
          [formControl]="email"
          [error]="email.invalid && (email.dirty || email.touched) ? (email.errors?.['required'] ? 'Correo electrónico requerido.' : email.errors?.['email'] ? 'Formato de correo electrónico inválido.' : '') : ''"
        ></app-input>
        <app-input
          label="Contraseña*"
          type="password"
          placeholder="Ingresa tu contraseña"
          [formControl]="password"
          [error]="password.invalid && (password.dirty || password.touched) ? (password.errors?.['required'] ? 'Contraseña requerida.' : password.errors?.['minlength'] ? 'La contraseña debe tener al menos 6 caracteres.' : '') : ''"
        ></app-input>
        <app-input
          label="Confirmar contraseña*"
          type="password"
          placeholder="Confirmar contraseña"
          [formControl]="confirmPassword"
          [error]="
            confirmPassword.invalid && (confirmPassword.dirty || confirmPassword.touched)
              ? (confirmPassword.errors?.['required'] ? 'Confirmar contraseña requerida.' : '')
              : (registerForm.errors?.['passwordsMismatch'] && (confirmPassword.dirty || confirmPassword.touched))
                ? 'Las contraseñas no coinciden.'
                : ''
          "
        ></app-input>
        <app-input
          label="Teléfono*"
          type="tel"
          placeholder="(xxxx) xxx-xxxx"
          [formControl]="phone"
          [error]="getPhoneError()"
          (input)="formatPhoneNumber($event)"
        ></app-input>

        <!-- Sección de Agencias de Envío -->
         <hr class="my-8" />
        <div class="mb-6">
          <label class="block text-sm font-medium text-gray-700 mb-2">
            Agencias de Envío
          </label>
          <p class="text-xs text-gray-500 mb-3">
            Selecciona una o varias agencias para tus envíos. 
          </p>
          
          @if (selectedAgencies.length === 0) {
            <div class="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
              <svg class="w-8 h-8 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
              </svg>
              <p class="text-sm text-gray-500 mb-3">
                No has seleccionado ninguna agencia.
              </p>
              <button
                type="button"
                (click)="openAgencyModal()"
                class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-blue-600 bg-blue-50 hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                </svg>
                Seleccionar Agencias
              </button>
            </div>
          } @else {
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-700">
                  {{ selectedAgencies.length }} {{ selectedAgencies.length === 1 ? 'agencia seleccionada' : 'agencias seleccionadas' }}
                </span>
                <button
                  type="button"
                  (click)="openAgencyModal()"
                  class="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  Editar
                </button>
              </div>
              {{selectedAgencies | json}}
              
              <div class="max-h-32 overflow-y-auto space-y-1">
                @for (agency of selectedAgencies; track agency.agencia_id; let i = $index) {
                  <app-agency-card
                    [agency]="agency"
                    [index]="i"
                    [showRemoveButton]="true"
                    (removeClick)="removeAgency(agency.agencia_id)"
                  ></app-agency-card>
                }
              </div>
              
              <button
                type="button"
                (click)="openAgencyModal()"
                class="w-full mt-2 inline-flex items-center justify-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                </svg>
                Agregar más agencias
              </button>
            </div>
          }
        </div>
        <hr class="my-8" />
      
        <div class="mt-8">
          <app-button color="primary" type="submit" [disabled]="registerForm.invalid || loading" [fullWidth]="true">
            @if (!loading) { Register }
            @if (loading) { Loading... }
          </app-button>
        </div>
        <div class="mt-6 text-center text-sm">
          Already have an account? <a routerLink="/login" class="text-primary font-semibold hover:underline">Login here</a>
        </div>
      </form>
    </div>

    <!-- Modal de Selección de Agencias -->
    <app-agency-selector-modal
      [isOpen]="isAgencyModalOpen"
      [initialSelectedAgencies]="selectedAgencies"
      (close)="closeAgencyModal()"
      (agenciesSelected)="onAgenciesSelected($event)"
    ></app-agency-selector-modal>
  `,
  styles: []
})
export class RegisterComponent {
  registerForm: FormGroup;
  loading = false;
  errorMsg = '';
  successMsg = '';
  
  // Propiedades para las agencias
  selectedAgencies: Agency[] = [];
  isAgencyModalOpen = false;

  constructor(
    private fb: FormBuilder, 
    private auth: AuthService, 
    private router: Router, 
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) {
    this.registerForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      phone: ['', [Validators.required, this.venezuelanPhoneValidator]],
      profileImage: [null],
      shippingAgencies: [[]],
    }, { validators: this.passwordsMatchValidator });

    // Forzar actualización del validador cuando cambian los campos de contraseña
    this.registerForm.get('password')?.valueChanges.subscribe(() => {
      this.registerForm.get('confirmPassword')?.updateValueAndValidity({ onlySelf: true });
      this.registerForm.updateValueAndValidity();
    });
    this.registerForm.get('confirmPassword')?.valueChanges.subscribe(() => {
      this.registerForm.updateValueAndValidity();
    });
  }

  get name() { return this.registerForm.get('name') as import('@angular/forms').FormControl; }
  get email() { return this.registerForm.get('email') as import('@angular/forms').FormControl; }
  get password() { return this.registerForm.get('password') as import('@angular/forms').FormControl; }
  get confirmPassword() { return this.registerForm.get('confirmPassword') as import('@angular/forms').FormControl; }
  get phone() { return this.registerForm.get('phone') as import('@angular/forms').FormControl; }
  get shippingAgencies() { return this.registerForm.get('shippingAgencies') as import('@angular/forms').FormControl; }

  passwordsMatchValidator(form: FormGroup) {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    if (!password || !confirmPassword) return null;
    return password === confirmPassword ? null : { passwordsMismatch: true };
  }

  venezuelanPhoneValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    
    const phoneRegex = /^\(\d{4}\) \d{3}-\d{4}$/;
    const isValid = phoneRegex.test(control.value);
    
    return isValid ? null : { invalidPhoneFormat: true };
  }

  formatPhoneNumber(event: any) {
    let value = event.target.value.replace(/\D/g, ''); 
    
    if (value.length >= 4) {
      value = `(${value.substring(0, 4)}) ${value.substring(4, 7)}-${value.substring(7, 11)}`;
    } else if (value.length > 0) {
      value = `(${value}`;
    }
    
    this.phone.setValue(value, { emitEvent: false });
    this.cdr.markForCheck();
  }

  getPhoneError(): string {
    if (this.phone.invalid && (this.phone.dirty || this.phone.touched)) {
      if (this.phone.errors?.['required']) {
        return 'Teléfono requerido.';
      }
      if (this.phone.errors?.['invalidPhoneFormat']) {
        return 'Formato de teléfono inválido. Use el formato (xxxx) xxx-xxxx';
      }
    }
    return '';
  }

  onSubmit() {
    if (this.registerForm.errors?.['passwordsMismatch']) {
      this.errorMsg = 'Las contraseñas no coinciden.';
      this.toast.show('Las contraseñas no coinciden.', 'error');
      this.registerForm.get('confirmPassword')?.markAsTouched();
      return;
    }
    if (this.registerForm.valid) {
      this.loading = true;
      this.errorMsg = '';
      this.successMsg = '';
      this.cdr.markForCheck();
      const { name, email, password, phone, profileImage, shippingAgencies } = this.registerForm.value;
      this.auth.register({
        name,
        email,
        password,
        phone,
        profileImage,
        shippingAgencies,
      }).subscribe({
        next: (res: RegisterResponse) => {
          this.successMsg = '¡Usuario registrado exitosamente!';
          this.toast.show('¡Usuario registrado exitosamente!', 'success');
          this.loading = false;
          this.cdr.markForCheck();
          setTimeout(() => this.router.navigate(['/login']), 1200);
        },
        error: (err) => {
          this.errorMsg = err?.error?.message || 'Error en el registro.';
          this.toast.show(this.errorMsg, 'error');
          this.loading = false;
          this.cdr.markForCheck();
        }
      });
    }
  }

  openAgencyModal() {
    this.isAgencyModalOpen = true;
    this.cdr.markForCheck();
  }

  closeAgencyModal() {
    this.isAgencyModalOpen = false;
    this.cdr.markForCheck();
  }

  onAgenciesSelected(agencies: Agency[]) {
    this.selectedAgencies = agencies;
    this.registerForm.patchValue({
      shippingAgencies: agencies
    });
    this.cdr.markForCheck();
  }

  removeAgency(agencyId: number) {
    this.selectedAgencies = this.selectedAgencies.filter(agency => agency.agencia_id !== agencyId);
    this.registerForm.patchValue({
      shippingAgencies: this.selectedAgencies
    });
    this.cdr.markForCheck();
  }
} 