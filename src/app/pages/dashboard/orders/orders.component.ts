import { Component, OnInit, inject, OnDestroy, ChangeDetectorRef, NgZone, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { OrderService } from '../../../services/order.service';
import { ToastService } from '../../../services/toast.service';
import { PaginationComponent } from '../../../components/pagination/pagination.component';
import { ToastHostComponent } from '../../../components/toast/toast-host.component';
import { ConfirmationModalComponent, ConfirmationModalData } from '../../../components/confirmation-modal/confirmation-modal.component';
import { OrderDetailModalComponent } from '../../../components/order-detail-modal/order-detail-modal.component';
import { DateTimeDisplayComponent } from '../../../components/date-time-display/date-time-display.component';
import { FormsModule } from '@angular/forms';
import { Order, PaginatedOrdersResponse, OrderStatus, PaymentValidationStatus } from '../../../interfaces/order.interfaces';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, PaginationComponent, ToastHostComponent, ConfirmationModalComponent, OrderDetailModalComponent, DateTimeDisplayComponent, FormsModule],
  templateUrl: './orders.component.html',
  styles: []
})
export class OrdersComponent implements OnInit, OnDestroy {
  private orderService = inject(OrderService);
  private toastService = inject(ToastService);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);

  orders: Order[] = [];
  pagination: any = null;
  loading = false;
  errorMessage = '';

  // Filtros
  currentPage = 1;
  itemsPerPage = 10;
  searchQuery = '';
  selectedOrderStatus: OrderStatus | '' = '';
  selectedPaymentValidationStatus: PaymentValidationStatus | '' = '';
  selectedPaymentMethod = '';
  selectedDateSort = '';

  // Modal de cancelación
  showCancelModal = false;
  orderToCancel: Order | null = null;
  cancellingOrder = false;
  cancelModalData: ConfirmationModalData = {
    title: 'Cancelar orden',
    message: '¿Estás seguro de que quieres cancelar la orden',
    entityType: 'orden',
    confirmText: 'Cancelar',
    cancelText: 'No cancelar',
    confirmColor: 'danger'
  };

  // Modal de detalles de orden
  showOrderDetailModal = false;
  selectedOrder: Order | null = null;

  // Debounce para búsqueda
  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  ngOnInit() {
    this.loadOrders();
    this.setupSearchDebounce();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  setupSearchDebounce() {
    this.searchSubject.pipe(
      debounceTime(300), 
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(searchTerm => {
      this.currentPage = 1;
      this.loadOrders();
    });
  }

  loadOrders() {
    this.loading = true;
    this.errorMessage = '';

    this.orderService.getOrdersPaginated(
      this.currentPage,
      this.itemsPerPage,
      this.searchQuery || undefined,
      this.selectedOrderStatus || undefined,
      this.selectedPaymentValidationStatus || undefined
    ).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response: PaginatedOrdersResponse) => {
        this.loading = false;
        if (response.success) {
          this.orders = response.data;
          this.pagination = response.pagination;
          this.forceUpdate();
        } else {
          this.errorMessage = 'Error al cargar las órdenes';
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('Error loading orders:', error);
        this.errorMessage = 'Error de conexión al cargar las órdenes';
        this.forceUpdate();
      }
    });
  }

  forceUpdate() {
    this.cdr.detectChanges();
  }

  onPageChange(page: number) {
    this.currentPage = page;
    this.loadOrders();
  }

  onSearchChange() {
    this.searchSubject.next(this.searchQuery);
  }

  onOrderStatusChange() {
    this.currentPage = 1;
    this.loadOrders();
  }

  onPaymentValidationStatusChange() {
    this.currentPage = 1;
    this.loadOrders();
  }

  onPaymentMethodChange() {
    this.currentPage = 1;
    this.loadOrders();
  }

  onDateSortChange() {
    this.currentPage = 1;
    this.loadOrders();
  }

  clearFilters() {
    this.searchQuery = '';
    this.selectedOrderStatus = '';
    this.selectedPaymentValidationStatus = '';
    this.selectedPaymentMethod = '';
    this.selectedDateSort = '';
    this.currentPage = 1;
    this.loadOrders();
  }

  clearSearch() {
    this.searchQuery = '';
    this.currentPage = 1;
    this.loadOrders();
  }

  clearOrderStatus() {
    this.selectedOrderStatus = '';
    this.currentPage = 1;
    this.loadOrders();
  }

  clearPaymentValidationStatus() {
    this.selectedPaymentValidationStatus = '';
    this.currentPage = 1;
    this.loadOrders();
  }

  clearPaymentMethod() {
    this.selectedPaymentMethod = '';
    this.currentPage = 1;
    this.loadOrders();
  }

  clearDateSort() {
    this.selectedDateSort = '';
    this.currentPage = 1;
    this.loadOrders();
  }

  hasActiveFilters(): boolean {
    return !!(
      this.searchQuery ||
      this.selectedOrderStatus ||
      this.selectedPaymentValidationStatus ||
      this.selectedPaymentMethod ||
      this.selectedDateSort
    );
  }

  getOrderStatusDisplayName(status: OrderStatus): string {
    const statusMap: { [key: string]: string } = {
      'PENDING': 'Pendiente',
      'PROCESSING': 'Preparando',
      'SHIPPED': 'Enviado',
      'DELIVERED': 'Entregado'
    };
    return statusMap[status] || status;
  }

  getPaymentValidationStatusDisplayName(status: PaymentValidationStatus): string {
    const statusMap: { [key: string]: string } = {
      'PENDING': 'Pendiente',
      'APPROVED': 'Aprobado',
      'REJECTED': 'Rechazado'
    };
    return statusMap[status] || status;
  }

  getPaymentMethodDisplayName(method: string): string {
    const methodMap: { [key: string]: string } = {
      'C2P': 'C2P',
      'receipt': 'Comprobante'
    };
    return methodMap[method] || method;
  }

  getDateSortDisplayName(sort: string): string {
    const sortMap: { [key: string]: string } = {
      'asc': 'Más antiguos',
      'desc': 'Más recientes'
    };
    return sortMap[sort] || sort;
  }

  getOrderStatusClass(status: OrderStatus): string {
    const classMap: { [key: string]: string } = {
      'PENDING': 'bg-yellow-100 text-yellow-800',
      'PROCESSING': 'bg-orange-100 text-orange-800',
      'SHIPPED': 'bg-purple-100 text-purple-800',
      'DELIVERED': 'bg-green-100 text-green-800'
    };
    return classMap[status] || 'bg-gray-100 text-gray-800';
  }

  getPaymentValidationStatusClass(status: PaymentValidationStatus): string {
    const classMap: { [key: string]: string } = {
      'PENDING': 'bg-yellow-100 text-yellow-800',
      'APPROVED': 'bg-green-100 text-green-800',
      'REJECTED': 'bg-red-100 text-red-800'
    };
    return classMap[status] || 'bg-gray-100 text-gray-800';
  }

  trackByOrderId(index: number, order: Order): string {
    return order.id;
  }

  // Métodos de acciones
  viewOrder(order: Order) {
    // Crear una copia profunda del objeto order para evitar que se reinicie el modal
    this.selectedOrder = JSON.parse(JSON.stringify(order));
    this.showOrderDetailModal = true;
  }

  onOrderDetailModalClose() {
    this.showOrderDetailModal = false;
    this.selectedOrder = null;
  }

  // Método para actualizar la orden en el array local después de cambios en el modal
  updateOrderInList(updatedOrder: any) {
    const index = this.orders.findIndex(order => order.id === updatedOrder.id);
    if (index !== -1) {
      // Actualizar solo los campos que pueden cambiar
      (this.orders[index] as any).status = updatedOrder.status;
      (this.orders[index] as any).paymentStatus = updatedOrder.paymentStatus;
      (this.orders[index] as any).updatedAt = updatedOrder.updatedAt;
    }
  }

  updateOrderStatus(order: Order) {
    // TODO: Implementar modal para actualizar estado
    this.toastService.show('Función en desarrollo', 'info');
  }

  openCancelModal(order: Order) {
    this.orderToCancel = order;
    this.cancelModalData.message = `¿Estás seguro de que quieres cancelar la orden #${order.id}?`;
    this.showCancelModal = true;
  }

  closeCancelModal() {
    this.showCancelModal = false;
    this.orderToCancel = null;
  }

  onCancelConfirm() {
    if (!this.orderToCancel) return;

    this.cancellingOrder = true;
    this.orderService.cancelOrder(this.orderToCancel.id).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response) => {
        this.cancellingOrder = false;
        if (response.success) {
          this.toastService.show('Orden cancelada exitosamente', 'success');
          this.closeCancelModal();
          this.loadOrders();
        } else {
          this.toastService.show(response.message || 'Error al cancelar la orden', 'error');
        }
      },
      error: (error) => {
        this.cancellingOrder = false;
        console.error('Error cancelling order:', error);
        this.toastService.show('Error de conexión al cancelar la orden', 'error');
      }
    });
  }

  onCancelCancel() {
    this.closeCancelModal();
  }
} 