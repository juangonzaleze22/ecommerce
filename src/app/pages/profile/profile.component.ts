import { Component, OnInit, inject, ChangeDetectionStrategy, ChangeDetectorRef, OnDestroy, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup, FormControl, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { OrderService } from '../../services/order.service';
import { AgencyService, Agency } from '../../services/agency.service';
import { UserAgencyService, UserAgency } from '../../services/user-agency.service';
import { ToastService } from '../../services/toast.service';
import { Subject, takeUntil, forkJoin } from 'rxjs';
import { UserResponseData } from '../../interfaces/auth.interfaces';
import { UserOrder } from '../../interfaces/order.interfaces';
import { InputComponent } from '../../components/input/input.component';
import { AlertComponent } from '../../components/alert/alert.component';
import { ProfileImageInputComponent } from '../../components/profile-image-input/profile-image-input.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    InputComponent,
    AlertComponent,
    ProfileImageInputComponent
  ],
  templateUrl: './profile.component.html',
  styles: [],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProfileComponent implements OnInit, OnDestroy {
  private authService = inject(AuthService);
  private orderService = inject(OrderService);
  private agencyService = inject(AgencyService);
  private userAgencyService = inject(UserAgencyService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private fb = inject(FormBuilder);
  private destroy$ = new Subject<void>();
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  user: UserResponseData | null = null;
  recentOrders: UserOrder[] = [];
  totalOrders = 0;
  totalSpent = 0;
  averageOrderValue = 0;

  isEditingPersonal = false;
  isEditingAgencies = false;
  isUpdating = false;
  errorMessage = '';
  successMessage = '';
  selectedImage: File | null = null;
  
  // Agencias de envío
  availableAgencies: Agency[] = [];
  userAgencies: UserAgency[] = [];
  isAddingAgency = false;
  searchTerm = '';
  selectedState = '';
  states: {id: number, name: string}[] = [];

  personalForm: FormGroup;

  constructor() {
    this.personalForm = this.fb.group({
      name: ['', [
        Validators.required, 
        Validators.minLength(2),
        Validators.maxLength(50)
      ]],
      phone: ['', [
        Validators.required, 
        Validators.pattern(/^\(\d{4}\) \d{3}-\d{4}$/),
        Validators.minLength(14),
      ]]
    });
  }

  get nameControl() {
    return this.personalForm.get('name') as FormControl;
  }

  get phoneControl() {
    return this.personalForm.get('phone') as FormControl;
  }

  ngOnInit() {
    this.loadUserData();
    this.loadUserOrders();
    this.loadAgenciesData();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadUserData() {
    this.user = this.authService.getUser();
    if (this.user) {
      this.personalForm.patchValue({
        name: this.user.name,
        phone: this.user.phone || ''
      });
      // Inicialmente los controles están deshabilitados
      this.disableFormControls();
    }
    this.cdr.markForCheck();
  }

  private loadUserOrders() {
    if (this.user?.id) {
      this.orderService.getUserOrders(this.user.id).pipe(
        takeUntil(this.destroy$)
      ).subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.recentOrders = response.data.slice(0, 5); // Solo las 5 más recientes
            this.totalOrders = response.data.length;
            this.calculateStats(response.data);
          }
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Error loading orders:', error);
          this.cdr.markForCheck();
        }
      });
    }
  }

  private calculateStats(orders: UserOrder[]) {
    this.totalSpent = orders.reduce((total, order) => total + this.parsePrice(order.total), 0);
    this.averageOrderValue = this.totalOrders > 0 ? this.totalSpent / this.totalOrders : 0;
  }

  toggleEditMode(section: string) {
    if (section === 'personal') {
      this.isEditingPersonal = !this.isEditingPersonal;
      if (this.isEditingPersonal) {
        this.enableFormControls();
      } else {
        this.cancelEdit('personal');
      }
    }
    this.cdr.markForCheck();
  }

  cancelEdit(section: string) {
    if (section === 'personal') {
      this.isEditingPersonal = false;
      this.disableFormControls();
      this.personalForm.patchValue({
        name: this.user?.name || '',
        phone: this.user?.phone || ''
      });
      this.selectedImage = null;
      this.errorMessage = '';
      this.successMessage = '';
    }
    this.cdr.markForCheck();
  }

  private enableFormControls() {
    this.personalForm.get('name')?.enable();
    this.personalForm.get('phone')?.enable();
  }

  private disableFormControls() {
    this.personalForm.get('name')?.disable();
    this.personalForm.get('phone')?.disable();
  }

  onImageSelected(file: File | null) {
    this.selectedImage = file;
  }

  onImageError(error: string) {
    this.errorMessage = error;
  }



  formatPhoneNumber(event: any) {
    let value = event.target.value.replace(/\D/g, ''); 
    
    // Limitar a 11 dígitos máximo
    if (value.length > 11) {
      value = value.substring(0, 11);
    }
    
    if (value.length >= 4) {
      value = `(${value.substring(0, 4)}) ${value.substring(4, 7)}-${value.substring(7, 11)}`;
    } else if (value.length > 0) {
      value = `(${value}`;
    }
    
    this.phoneControl.setValue(value, { emitEvent: false });
    this.cdr.markForCheck();
  }

  updatePersonalInfo() {
    if (this.personalForm.valid) {
      this.isUpdating = true;
      this.errorMessage = '';
      this.successMessage = '';

      const formData = this.personalForm.value;
      
      // Preparar datos para el servicio
      const updateData = {
        name: formData.name,
        phone: formData.phone,
        profileImage: this.selectedImage
      };

      // Llamar al servicio para actualizar el perfil
      this.authService.updateProfile(updateData).pipe(
        takeUntil(this.destroy$)
      ).subscribe({
        next: (response) => {
          if (response && response.success && response.data) {
            // Actualizar el usuario en localStorage
            this.user = response.data;
            if (this.isBrowser) {
              localStorage.setItem('user', JSON.stringify(response.data));
            }
            
            // Notificar que el usuario se actualizó para que el navbar se actualice
            this.authService.notifyUserUpdated();
            
            this.isUpdating = false;
            this.isEditingPersonal = false;
            this.disableFormControls();
            this.selectedImage = null;
            
            // Mostrar mensaje de éxito con toast
            this.toastService.show(response.message || 'Perfil actualizado correctamente', 'success');
            this.cdr.markForCheck();
          } else {
            this.isUpdating = false;
            this.toastService.show('Error inesperado al actualizar el perfil', 'error');
            this.cdr.markForCheck();
          }
        },
        error: (error) => {
          console.error('Error updating profile:', error);
          this.isUpdating = false;
          const errorMessage = error.error?.message || error.message || 'Error al actualizar el perfil';
          this.toastService.show(errorMessage, 'error');
          this.cdr.markForCheck();
        }
      });
    } else {
      this.toastService.show('Por favor, corrige los errores en el formulario', 'error');
    }
  }

  changePassword() {
    // Implementar modal o navegación para cambiar contraseña
    this.toastService.show('Funcionalidad de cambio de contraseña próximamente', 'info');
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
    this.toastService.show('Sesión cerrada correctamente', 'success');
  }

  goToOrders() {
    this.router.navigate(['/my-orders']);
  }

  goToCart() {
    this.router.navigate(['/cart']);
  }

  goToProducts() {
    this.router.navigate(['/products']);
  }

  getFieldError(fieldName: string): string {
    const field = this.personalForm.get(fieldName);
    if (field?.errors && field.touched) {
      const errors = field.errors;
      
      if (errors['required']) {
        return fieldName === 'name' ? 'El nombre es requerido' : 'El teléfono es requerido';
      }
      
      if (errors['minlength']) {
        const requiredLength = errors['minlength'].requiredLength;
        if (fieldName === 'name') {
          return `El nombre debe tener al menos ${requiredLength} caracteres`;
        } else {
          return `El teléfono debe tener el formato completo (xxxx) xxx-xxxx`;
        }
      }
      
      if (errors['maxlength']) {
        const maxLength = errors['maxlength'].requiredLength;
        if (fieldName === 'name') {
          return `El nombre no puede tener más de ${maxLength} caracteres`;
        } else {
          return `El teléfono no puede tener más de ${maxLength} caracteres`;
        }
      }
      
      if (errors['pattern']) {
        if (fieldName === 'phone') {
          return 'El teléfono debe tener el formato (xxxx) xxx-xxxx';
        }
        return `${fieldName} tiene un formato inválido`;
      }
    }
    return '';
  }

  formatDate(dateString?: string): string {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  parsePrice(price: string | number): number {
    if (typeof price === 'number') return price;
    return parseFloat(price.toString().replace(/[^0-9.-]/g, '')) || 0;
  }

  statusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'PENDING': 'bg-yellow-100 text-yellow-800',
      'PROCESSING': 'bg-blue-100 text-blue-800',
      'SHIPPED': 'bg-purple-100 text-purple-800',
      'DELIVERED': 'bg-green-100 text-green-800'
    };
    return classes[status] || 'bg-gray-100 text-gray-800';
  }

  statusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'PENDING': 'Pendiente',
      'PROCESSING': 'Procesando',
      'SHIPPED': 'Enviado',
      'DELIVERED': 'Entregado'
    };
    return labels[status] || status;
  }

  // Métodos para gestionar agencias de envío
  loadAgenciesData() {
    // Cargar estados
    this.agencyService.getStates().pipe(
      takeUntil(this.destroy$)
    ).subscribe(states => {
      this.states = states;
      this.cdr.markForCheck();
    });

    // Solo cargar agencias si el usuario está autenticado
    if (this.authService.isAuthenticated()) {
      console.log('Usuario autenticado, cargando agencias...');
      // Cargar agencias del usuario desde el backend
      this.userAgencyService.getUserAgencies().pipe(
        takeUntil(this.destroy$)
      ).subscribe({
        next: (response: any) => {
          const{ data } = response;
          this.userAgencies = data;
          this.cdr.markForCheck();
        },
        error: (error) => {
          
          if (error.status === 401) {
            console.log('Error 401: Redirigiendo al login...');
            this.toastService.show('Sesión expirada. Por favor, inicia sesión nuevamente.', 'error');
            this.authService.logout();
            this.router.navigate(['/login']);
            return;
          }
          
          // Fallback a las agencias del usuario si hay error
          if (this.user?.shippingAgencies) {
            this.userAgencies = this.user.shippingAgencies as any[];
            this.toastService.show('Usando agencias guardadas localmente', 'info');
          } else {
            this.userAgencies = [];
          }
          this.cdr.markForCheck();
        }
      });
    } else {
      console.log('Usuario no autenticado, usando agencias locales...');
      // Fallback a las agencias del usuario si no está autenticado
      if (this.user?.shippingAgencies) {
        this.userAgencies = this.user.shippingAgencies as any[];
      }
      this.cdr.markForCheck();
    }
  }

  toggleEditAgencies() {
    this.isEditingAgencies = !this.isEditingAgencies;
    if (this.isEditingAgencies) {
      this.loadAvailableAgencies();
    }
  }

  loadAvailableAgencies() {
    if (this.selectedState) {
      this.agencyService.getAgenciesByState(parseInt(this.selectedState)).pipe(
        takeUntil(this.destroy$)
      ).subscribe(agencies => {
        this.availableAgencies = agencies.filter(agency => 
          !this.userAgencies.some(userAgency => 
            (userAgency.agency?.agencia_id || userAgency.agencia_id) === agency.agencia_id
          )
        );
        this.cdr.markForCheck();
      });
    } else {
      this.agencyService.getAgencies().pipe(
        takeUntil(this.destroy$)
      ).subscribe(agencies => {
        this.availableAgencies = agencies.filter(agency => 
          !this.userAgencies.some(userAgency => 
            (userAgency.agency?.agencia_id || userAgency.agencia_id) === agency.agencia_id
          )
        );
        this.cdr.markForCheck();
      });
    }
  }

  onStateChange() {
    this.loadAvailableAgencies();
  }

  onSearchAgencies() {
    if (this.searchTerm.trim()) {
      this.agencyService.searchAgencies(this.searchTerm).pipe(
        takeUntil(this.destroy$)
      ).subscribe(agencies => {
        this.availableAgencies = agencies.filter(agency => 
          !this.userAgencies.some(userAgency => 
            (userAgency.agency?.agencia_id || userAgency.agencia_id) === agency.agencia_id
          )
        );
        this.cdr.markForCheck();
      });
    } else {
      this.loadAvailableAgencies();
    }
  }

  addAgency(agency: Agency) {
    this.isUpdating = true;
    
    this.userAgencyService.addUserAgency({
      agencyId: agency.agencia_id.toString(),
      isDefault: false
    }).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (userAgency) => {
        this.userAgencies.push(userAgency);
        this.availableAgencies = this.availableAgencies.filter(a => a.agencia_id !== agency.agencia_id);
        this.isUpdating = false;
        this.toastService.show('Agencia agregada correctamente', 'success');
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error adding agency:', error);
        this.isUpdating = false;
        this.toastService.show('Error al agregar la agencia', 'error');
        this.cdr.markForCheck();
      }
    });
  }

  removeAgency(userAgency: UserAgency) {
    if (!userAgency.id) {
      console.error('No se puede eliminar: ID no disponible');
      this.toastService.show('Error: ID de agencia no disponible', 'error');
      return;
    }

    this.isUpdating = true;
    
    this.userAgencyService.removeUserAgency(userAgency.id).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response) => {
        if (response.success) {
          // Agregar la agencia de vuelta a las disponibles si existe
          if (userAgency.agency) {
            this.availableAgencies.push(userAgency.agency);
          }
          this.userAgencies = this.userAgencies.filter(a => a.id !== userAgency.id);
          this.isUpdating = false;
          this.toastService.show('Agencia eliminada correctamente', 'success');
          this.cdr.markForCheck();
        } else {
          this.isUpdating = false;
          this.toastService.show('Error al eliminar la agencia', 'error');
          this.cdr.markForCheck();
        }
      },
      error: (error) => {
        console.error('Error removing agency:', error);
        this.isUpdating = false;
        this.toastService.show('Error al eliminar la agencia', 'error');
        this.cdr.markForCheck();
      }
    });
  }

  saveAgencies() {
    // Ya no es necesario este método ya que las operaciones se hacen en tiempo real
    this.isEditingAgencies = false;
    this.cdr.markForCheck();
  }

  cancelEditAgencies() {
    this.isEditingAgencies = false;
    this.isAddingAgency = false;
    this.searchTerm = '';
    this.selectedState = '';
    
    // Restaurar agencias originales
    if (this.user?.shippingAgencies) {
      this.userAgencies = this.user.shippingAgencies as any[];
    }
    
    this.cdr.markForCheck();
  }
}
