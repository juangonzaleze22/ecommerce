import { Component, Input, Output, EventEmitter, ViewEncapsulation, OnInit, OnChanges, SimpleChanges, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { FormsModule } from '@angular/forms';
import { Order, PaymentValidationStatus, OrderStatus, OrderResponse } from '../../interfaces/order.interfaces';
import { OrderService } from '../../services/order.service';
import { ToastService } from '../../services/toast.service';
import { ToastHostComponent } from '../toast/toast-host.component';
import { SelectOption } from '../select/select.component';

interface StepLineStep {
  id: string;
  title: string;
  icon: string;
  isActive: boolean;
  isCompleted: boolean;
  description?: string;
}

@Component({
  selector: 'app-order-detail-modal',
  standalone: true,
  imports: [CommonModule, DialogModule, ButtonModule, TagModule, FormsModule, ToastHostComponent],
  templateUrl: './order-detail-modal.component.html',
  styleUrls: ['./order-detail-modal.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class OrderDetailModalComponent implements OnInit, OnChanges {
  @Input() visible = false;
  @Input() order: any = null; // Cambiado a any para manejar la estructura real
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() orderUpdated = new EventEmitter<any>();

  // Estados para los selects
  paymentValidationOptions: SelectOption[] = [
    { label: 'Pendiente', value: 'PENDING' },
    { label: 'Aprobado', value: 'APPROVED' },
    { label: 'Rechazado', value: 'REJECTED' }
  ];

  orderStatusOptions: SelectOption[] = [
    { label: 'Pendiente', value: 'PENDING' },
    { label: 'Procesando', value: 'PROCESSING' },
    { label: 'Enviado', value: 'SHIPPED' },
    { label: 'Entregado', value: 'DELIVERED' }
  ];

  selectedPaymentValidation: PaymentValidationStatus = 'PENDING';
  selectedOrderStatus: OrderStatus = 'PENDING';
  updatingPaymentValidation = false;
  updatingOrderStatus = false;

  // Stepline dinámico
  steplineSteps: StepLineStep[] = [];

  constructor(
    private orderService: OrderService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    // Inicializar el stepline cuando el componente se carga
    if (this.order) {
      this.selectedPaymentValidation = this.getPaymentValidationStatus();
      this.selectedOrderStatus = this.getOrderStatus();
      this.updateStepline();
    }
  }

  // Método que se ejecuta cuando cambia el input order
  ngOnChanges(changes: SimpleChanges) {
    if (changes['order'] && this.order) {
      this.selectedPaymentValidation = this.getPaymentValidationStatus();
      this.selectedOrderStatus = this.getOrderStatus();
      this.updateStepline();
    }
    
    // También actualizar cuando cambia la visibilidad del modal
    if (changes['visible'] && this.visible && this.order) {
      this.selectedPaymentValidation = this.getPaymentValidationStatus();
      this.selectedOrderStatus = this.getOrderStatus();
      this.updateStepline();
    }
  }

  onClose() {
    this.visible = false;
    this.visibleChange.emit(false);
  }

  // Método que se ejecuta cuando el modal se abre
  onModalShow() {
    if (this.order) {
      this.selectedPaymentValidation = this.getPaymentValidationStatus();
      this.selectedOrderStatus = this.getOrderStatus();
      this.updateStepline();
    }
  }

  // Métodos helper para obtener los estados correctos
  getPaymentValidationStatus(): PaymentValidationStatus {
    // La API devuelve paymentStatus, no paymentValidationStatus
    return (this.order?.paymentStatus as PaymentValidationStatus) || 'PENDING';
  }

  getOrderStatus(): OrderStatus {
    return (this.order?.status as OrderStatus) || 'PENDING';
  }

  getPaymentMethod(): string {
    // La API devuelve paymentMethod en el nivel raíz
    return this.order?.paymentMethod || this.order?.paymentInfo?.method || 'receipt';
  }

  getComprobanteUrl(): string {
    // La API devuelve comprobanteUrl en el nivel raíz
    return this.order?.comprobanteUrl || this.order?.paymentInfo?.comprobanteUrl || '';
  }

  // Actualizar el stepline según el estado del pago y la orden
  updateStepline() {
    if (!this.order) {
      return;
    }
    
    const paymentStatus = this.getPaymentValidationStatus();
    const orderStatus = this.getOrderStatus();

    const isPaymentPending = paymentStatus === 'PENDING';
    const isPaymentApproved = paymentStatus === 'APPROVED';
    const isPaymentRejected = paymentStatus === 'REJECTED';

    if (isPaymentPending || isPaymentRejected) {
      // Mostrar solo el paso de validación de pago
      this.steplineSteps = [
        {
          id: 'payment-validation',
          title: 'Validación de Pago',
          icon: 'pi pi-clock',
          isActive: true,
          isCompleted: false,
          description: 'Pendiente de validación'
        }
      ];
    } else if (isPaymentApproved) {
      // Mostrar el stepline completo de la orden
      this.steplineSteps = [
        {
          id: 'payment-validation',
          title: 'Pago Confirmado',
          icon: 'pi pi-check-circle',
          isActive: false,
          isCompleted: true,
          description: 'Pago aprobado'
        },
        {
          id: 'processing',
          title: 'Preparando',
          icon: 'pi pi-box',
          isActive: orderStatus === 'PENDING',
          isCompleted: ['PROCESSING', 'SHIPPED', 'DELIVERED'].includes(orderStatus),
          description: 'Preparando pedido'
        },
        {
          id: 'shipped',
          title: 'Enviado',
          icon: 'pi pi-truck',
          isActive: orderStatus === 'PROCESSING',
          isCompleted: ['SHIPPED', 'DELIVERED'].includes(orderStatus),
          description: 'En camino'
        },
        {
          id: 'delivered',
          title: 'Entregado',
          icon: 'pi pi-home',
          isActive: orderStatus === 'SHIPPED',
          isCompleted: orderStatus === 'DELIVERED',
          description: 'Entregado al cliente'
        }
      ];
    }
  }

  // Click en un paso del stepline para cambiar estatus
  onStepClick(stepId: string) {
    // Si el pago no está aprobado, solo permitimos aprobar desde el paso de validación
    if (this.getPaymentValidationStatus() !== 'APPROVED') {
      if (stepId === 'payment-validation' && !this.updatingPaymentValidation) {
        this.selectedPaymentValidation = 'APPROVED';
        this.updatePaymentValidation();
      }
      return;
    }

    if (this.updatingOrderStatus) return;

    const stepToStatusMap: { [key: string]: OrderStatus } = {
      processing: 'PROCESSING',
      shipped: 'SHIPPED',
      delivered: 'DELIVERED',
    };

    const nextStatus = stepToStatusMap[stepId];
    if (!nextStatus) return;

    this.selectedOrderStatus = nextStatus;
    this.updateOrderStatus();
  }

  canClickStep(stepId: string): boolean {
    if (this.getPaymentValidationStatus() !== 'APPROVED') {
      return stepId === 'payment-validation' && !this.updatingPaymentValidation;
    }
    return !this.updatingOrderStatus && ['processing', 'shipped', 'delivered'].includes(stepId);
  }

  // Actualizar estado de validación de pago
  updatePaymentValidation() {
    if (!this.order || this.updatingPaymentValidation) return;

    this.updatingPaymentValidation = true;
    this.orderService.updatePaymentValidationStatus(this.order.id, this.selectedPaymentValidation).subscribe({
      next: (response: OrderResponse) => {
        this.updatingPaymentValidation = false;
        if (response.success) {
          this.toastService.show('Estado de validación de pago actualizado exitosamente', 'success');
          if (this.order) {
            this.order.paymentStatus = this.selectedPaymentValidation; 
            this.order.updatedAt = new Date();
            
            this.updateStepline();
            this.orderUpdated.emit(this.order);
          }
        } else {
          this.toastService.show(response.message || 'Error al actualizar el estado de validación de pago', 'error');
          // Revertir el cambio en el select
          this.selectedPaymentValidation = this.getPaymentValidationStatus();
        }
      },
      error: (error: any) => {
        this.updatingPaymentValidation = false;
        console.error('Error updating payment validation status:', error);
        this.toastService.show('Error de conexión al actualizar el estado de validación de pago', 'error');
        // Revertir el cambio en el select
        this.selectedPaymentValidation = this.getPaymentValidationStatus();
      }
    });
  }

  // Actualizar estado de la orden
  updateOrderStatus() {
    if (!this.order || this.updatingOrderStatus) return;
    
    // Verificar si el valor realmente cambió
    if (this.selectedOrderStatus === this.getOrderStatus()) return;

    this.updatingOrderStatus = true;
    this.orderService.updateOrderStatus(this.order.id, this.selectedOrderStatus).subscribe({
      next: (response) => {
        this.updatingOrderStatus = false;
        if (response.success) {
          this.toastService.show('Estado de la orden actualizado exitosamente', 'success');
          // Actualizar el objeto order local
          if (this.order) {
            this.order.status = this.selectedOrderStatus;
            this.order.updatedAt = new Date();
            this.updateStepline();
            // Emitir evento para actualizar la lista en el componente padre
            this.orderUpdated.emit(this.order);
          }
        } else {
          this.toastService.show(response.message || 'Error al actualizar el estado de la orden', 'error');
          // Revertir el cambio en el select
          this.selectedOrderStatus = this.getOrderStatus();
        }
      },
      error: (error) => {
        this.updatingOrderStatus = false;
        console.error('Error updating order status:', error);
        this.toastService.show('Error de conexión al actualizar el estado de la orden', 'error');
        // Revertir el cambio en el select
        this.selectedOrderStatus = this.getOrderStatus();
      }
    });
  }

  getPaymentMethodDisplayName(method: string): string {
    const methodMap: { [key: string]: string } = {
      'C2P': 'C2P',
      'receipt': 'Comprobante'
    };
    return methodMap[method] || method;
  }

  getPaymentValidationDisplayName(status: PaymentValidationStatus): string {
    const statusMap: { [key: string]: string } = {
      'PENDING': 'Pendiente',
      'APPROVED': 'Aprobado',
      'REJECTED': 'Rechazado'
    };
    return statusMap[status] || status;
  }

  getOrderStatusDisplayName(status: OrderStatus): string {
    const statusMap: { [key: string]: string } = {
      'PENDING': 'Pendiente',
      'PROCESSING': 'Procesando',
      'SHIPPED': 'Enviado',
      'DELIVERED': 'Entregado'
    };
    return statusMap[status] || status;
  }

  getPaymentValidationSeverity(status: PaymentValidationStatus): string {
    const severityMap: { [key: string]: string } = {
      'PENDING': 'warning',
      'APPROVED': 'success',
      'REJECTED': 'danger'
    };
    return severityMap[status] || 'info';
  }

  getOrderStatusSeverity(status: OrderStatus): string {
    const severityMap: { [key: string]: string } = {
      'PENDING': 'warning',
      'PROCESSING': 'info',
      'SHIPPED': 'primary',
      'DELIVERED': 'success'
    };
    return severityMap[status] || 'info';
  }

  getFileName(url: string): string {
    if (!url) return '';
    const parts = url.split('/');
    return parts[parts.length - 1] || 'comprobante';
  }

  getProductImage(item: any): string {
    if (item.product?.images && item.product.images.length > 0) {
      return item.product.images[0];
    }
    return '';
  }

  onImageError(event: any, type: 'avatar' | 'product'): void {
    const img = event.target as HTMLImageElement;
    if (type === 'avatar') {
      img.src = '/images/placeholders/avatar_placeholder.svg';
    } else if (type === 'product') {
      img.src = '/images/placeholders/product-placeholder.svg';
    }
  }

  viewReceipt(url: string) {
    window.open(url, '_blank');
  }

  // Verificar si se puede gestionar el estado de la orden
  canManageOrderStatus(): boolean {
    return this.getPaymentValidationStatus() === 'APPROVED';
  }

  // Obtener el estado actual del stepline
  getCurrentStep(): StepLineStep | null {
    return this.steplineSteps.find(step => step.isActive) || null;
  }
} 