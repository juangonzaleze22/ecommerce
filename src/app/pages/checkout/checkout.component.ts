import { Component, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ImageInputComponent } from '../../components/image-input/image-input.component';
import { InputComponent } from '../../components/input/input.component';
import { SelectComponent } from '../../components/select/select.component';
import { AgencySelectorModalComponent } from '../../components/agency-selector-modal/agency-selector-modal.component';
import { AgencyCardComponent } from '../../components/agency-card/agency-card.component';
import { AuthService } from '../../services/auth.service';
import { CartService, CartItem } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { ToastService } from '../../services/toast.service';
import { LoginModalService } from '../../services/login-modal.service';
import { Agency } from '../../services/agency.service';
import { ShippingAgency } from '../../interfaces/shipping';
import { 
  CreateOrderRequest, 
  OrderItem, 
  ShippingAddress, 
  PaymentInfo,
  AgencyInfo
} from '../../interfaces/order.interfaces';
import { ButtonComponent } from "../../components/button/button.component";

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, InputComponent, SelectComponent, AgencySelectorModalComponent, AgencyCardComponent, ButtonComponent],
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CheckoutComponent {
  form: FormGroup;
  cartTotal = 0;
  cartItems: CartItem[] = [];
  user: any = null;
  tasaCambio = 120;
  ammountUSD = 0;
  isSubmitting = false;
  isAgencyModalOpen = false;
  selectedAgencies: Agency[] = [];
  selectedShippingAgency: Agency | null = null;

  identificationTypes = [
    { label: 'V', value: 'V' },
    { label: 'E', value: 'E' },
    { label: 'J', value: 'J' },
    { label: 'P', value: 'P' },
    { label: 'G', value: 'G' },
  ];

  constructor(
    private fb: FormBuilder, 
    public auth: AuthService, 
    private cart: CartService,
    private orderService: OrderService,
    private toastService: ToastService,
    private router: Router,
    public loginModalService: LoginModalService,
    private cdr: ChangeDetectorRef
  ) {
    this.form = this.fb.group({
      tipoId: ['V', Validators.required],
      dni: ['', [Validators.required, Validators.pattern('^[0-9]{5,12}$')]],
      phone: ['', [Validators.required, Validators.pattern('^[0-9]{10,15}$')]],
      ammount: [this.cart.getCartTotal(), [Validators.required, Validators.pattern('^[0-9]+(\.[0-9]{1,2})?$')]],
      code_reference: ['', [Validators.required, Validators.minLength(4)]],
    });

    this.user = this.auth.getUser();
    this.cartItems = this.cart.getCartItems();
    this.cartTotal = this.cart.getCartTotal();
    this.ammountUSD = this.cartTotal;
    this.loadUserAgencies();

  }

  private loadUserAgencies() {
    if (this.user && this.user.shippingAgencies && this.user.shippingAgencies.length > 0) {
      this.selectedAgencies = this.user.shippingAgencies.map((agency: ShippingAgency) => ({
        agencia_id: agency.agencia_id,
        estado_id: agency.estado_id,
        nombre: agency.nombre,
        codigo: agency.codigo,
        direccion: agency.direccion,
        latitud: agency.latitud,
        longitud: agency.longitud,
        estado: agency.estado
      } as Agency));
      
      if (this.selectedAgencies.length > 0) {
        this.selectedShippingAgency = this.selectedAgencies[0];
      }
    }
  }

  private getItemPrice(item: CartItem): number {
    const price = item.product.discount 
      ? item.product.price * (1 - item.product.discount / 100)
      : item.product.price;
    return price * item.quantity;
  }

  private createOrderItems(): OrderItem[] {
    return this.cartItems.map(item => ({
      productId: item.product.id || '',
      name: item.product.name,
      price: item.product.price,
      quantity: item.quantity,
      selectedColor: item.selectedColor,
      selectedSize: item.selectedSize,
      subtotal: this.getItemPrice(item),
      discount: item.product.discount
    }));
  }

  private createShippingAddress(): ShippingAddress {
    const shippingAgency = this.selectedShippingAgency;
    
    return {
      firstName: this.user?.name?.split(' ')[0] || '',
      lastName: this.user?.name?.split(' ').slice(1).join(' ') || '',
      email: this.user?.email || '',
      phone: this.form.get('phone')?.value || '',
      address: shippingAgency ? shippingAgency.direccion : 'Dirección por defecto',
      city: shippingAgency ? shippingAgency.estado : 'Ciudad por defecto',
      state: shippingAgency ? shippingAgency.estado : 'Estado por defecto',
      zipCode: '0000',
      country: 'Venezuela',
      agencies: this.selectedAgencies.map(agency => ({
        id: agency.agencia_id,
        name: agency.nombre,
        address: agency.direccion,
        city: agency.estado,
        code: agency.codigo,
        latitude: agency.latitud,
        longitude: agency.longitud
      } as AgencyInfo)),
      selectedAgencyId: shippingAgency?.agencia_id
    };
  }

  private createPaymentInfo(): PaymentInfo {
    return {
      method: 'pagomovil',
      tipoId: this.form.get('tipoId')?.value,
      numeroId: this.form.get('dni')?.value,
      phone: this.form.get('phone')?.value,
      ammount: this.form.get('ammount')?.value,
      code_reference: this.form.get('code_reference')?.value
    };
  }

  private processOrder() {

    if (!this.user) {
      this.toastService.show('Debes estar logueado para realizar una orden', 'error');
      return;
    }

    if (this.cartItems.length === 0) {
      this.toastService.show('El carrito está vacío', 'error');
      return;
    }

    this.isSubmitting = true;

    const orderData: CreateOrderRequest = {
      items: this.createOrderItems(),
      shippingAddress: this.createShippingAddress(),
      paymentInfo: this.createPaymentInfo(),
      subtotal: this.cartTotal,
      total: this.cartTotal,
      currency: 'USD',
      notes: 'Pago por Pago Móvil - Procesamiento directo'
    };

    this.orderService.createOrder(orderData).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        if (response.success) {
          this.toastService.show('Orden creada exitosamente', 'success');
          this.cart.clearCart();
          /* this.router.navigate(['/orders', response.data.id]); */
        } else {
          this.toastService.show(response.message || 'Error al crear la orden', 'error');
        }
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.isSubmitting = false;
        this.toastService.show('Error de conexión al crear la orden', 'error');
        this.cdr.markForCheck();
      },
      complete: () => { 
        this.isSubmitting = false;
        this.cdr.markForCheck();
      }
    });
  }

  onSubmit() {
    if (!this.auth.isAuthenticated()) {
      this.toastService.show('Debes iniciar sesión para continuar', 'warning');
      this.loginModalService.open();
      return;
    }

    if (this.selectedAgencies.length === 0) {
      this.toastService.show('Debes seleccionar al menos una agencia de envío', 'warning');
      return;
    }

    if (!this.selectedShippingAgency) {
      this.toastService.show('Debes seleccionar una agencia como destino de envío', 'warning');
      return;
    }


    if (this.form.valid) {
      this.processOrder();
    } else {
      this.form.markAllAsTouched();
    }
  }

  // Métodos para manejar agencias
  openAgencyModal() {
    this.isAgencyModalOpen = true;
    this.cdr.markForCheck();
  }

  closeAgencyModal() {
    this.isAgencyModalOpen = false;
    this.cdr.markForCheck();
  }

  onAgenciesSelected(agencies: Agency[]) {
    this.selectedAgencies = [...agencies];
    this.isAgencyModalOpen = false;
    
    if (agencies.length > 0 && !this.selectedShippingAgency) {
      this.selectedShippingAgency = agencies[0];
    }
    
    if (this.selectedShippingAgency && !agencies.find(a => a.agencia_id === this.selectedShippingAgency?.agencia_id)) {
      this.selectedShippingAgency = agencies.length > 0 ? agencies[0] : null;
    }
    
    this.updateUserAgencies(agencies);
    
    this.cdr.markForCheck();
  }

  private updateUserAgencies(agencies: Agency[]) {
    if (this.user) {
      const shippingAgencies: ShippingAgency[] = agencies.map(agency => ({
        agencia_id: agency.agencia_id,
        estado_id: agency.estado_id,
        nombre: agency.nombre,
        codigo: agency.codigo,
        direccion: agency.direccion,
        latitud: agency.latitud,
        longitud: agency.longitud,
        estado: agency.estado
      }));

      this.user.shippingAgencies = shippingAgencies;
      
      // Guardar en localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(this.user));
      }
    }
  }

  removeAgency(index: number) {
    this.selectedAgencies.splice(index, 1);
    
    this.updateUserAgencies(this.selectedAgencies);
    
    this.cdr.markForCheck();
  }

  selectShippingAgency(agency: Agency) {
    this.selectedShippingAgency = agency;
    this.cdr.markForCheck();
  }

  isSelectedAsShipping(agency: Agency): boolean {
    const isSelected = this.selectedShippingAgency?.agencia_id === agency.agencia_id;
    return isSelected;
  }
 
} 