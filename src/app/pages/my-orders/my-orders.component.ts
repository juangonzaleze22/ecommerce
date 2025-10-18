import { Component, ChangeDetectionStrategy, OnInit, inject, ChangeDetectorRef, AfterViewInit } from '@angular/core';
import { CommonModule, JsonPipe } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { OrderService, UserOrderFilters } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';
import { UserOrdersResponse, UserOrder } from '../../interfaces/order.interfaces';
import { SelectOption } from '../../components/select/select.component';
import { PaginationComponent } from '../../components/pagination/pagination.component';

type OrderStatus = 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED';

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [CommonModule, PaginationComponent],
  templateUrl: './my-orders.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [`
    .highlight-order {
      animation: highlightPulse 3s ease-in-out;
      border-color: #3b82f6 !important;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1) !important;
    }
    
    @keyframes highlightPulse {
      0% { 
        box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4);
        border-color: #3b82f6;
      }
      50% { 
        box-shadow: 0 0 0 10px rgba(59, 130, 246, 0.1);
        border-color: #1d4ed8;
      }
      100% { 
        box-shadow: 0 0 0 0 rgba(59, 130, 246, 0);
        border-color: #3b82f6;
      }
    }
  `]
})
export class MyOrdersComponent implements OnInit, AfterViewInit {
  private orderService = inject(OrderService);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);
  private route = inject(ActivatedRoute);
  
  orders: UserOrder[] = [];
  loading = true;
  error: string | null = null;
  expandedOrders: Set<string> = new Set();
  orderHeights: Map<string, number> = new Map();
  highlightedOrderId: string | null = null;
  
  // Paginación
  pagination: any = null;
  currentPage = 1;
  itemsPerPage = 10;
  
  // Filtros
  searchQuery = '';
  selectedDateFilter = '';
  dateFilterOptions: SelectOption[] = [];

  constructor(private router: Router) {
    this.initializeDateFilters();
  }

  /**
   * Inicializar filtros de fecha dinámicamente
   */
  private initializeDateFilters(): void {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();
    
    this.dateFilterOptions = [
      { value: '', label: 'Todas' },
      { value: 'this_month', label: 'Este mes' },
      { value: 'last_month', label: 'Mes pasado' },
      { value: 'this_year', label: 'Este año' }
    ];

    // Agregar los últimos 4 años dinámicamente
    for (let i = 0; i < 4; i++) {
      const year = currentYear - i;
      this.dateFilterOptions.push({
        value: year.toString(),
        label: year.toString()
      });
    }
  }

  statusLabel(status: OrderStatus): string {
    switch (status) {
      case 'PENDING': return 'Pendiente';
      case 'PROCESSING': return 'Preparando';
      case 'SHIPPED': return 'Enviado';
      case 'DELIVERED': return 'Entregado';
      default: return status;
    }
  }

  statusClass(status: OrderStatus): string {
    return {
      PENDING: 'bg-yellow-100 text-yellow-700 border-yellow-300',
      PROCESSING: 'bg-blue-100 text-blue-700 border-blue-300',
      SHIPPED: 'bg-indigo-100 text-indigo-700 border-indigo-300',
      DELIVERED: 'bg-green-100 text-green-700 border-green-300',
    }[status];
  }

  getPaymentStatusLabel(paymentStatus: string): string {
    switch (paymentStatus) {
      case 'PENDING': return 'Pendiente';
      case 'APPROVED': return 'Aprobado';
      case 'REJECTED': return 'Rechazado';
      default: return paymentStatus;
    }
  }

  getPaymentStatusClass(paymentStatus: string): string {
    switch (paymentStatus) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'APPROVED': return 'bg-green-100 text-green-700 border-green-300';
      case 'REJECTED': return 'bg-red-100 text-red-700 border-red-300';
      default: return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  }

  viewOrder(orderId: string) {
    // Navegación futura a detalle de orden
    // this.router.navigate(['/orders', orderId]);
    console.log('Ver orden', orderId);
  }

  ngOnInit() {
    // Escuchar cambios en query parameters SIEMPRE
    this.route.queryParams.subscribe(params => {
      const newHighlightedOrderId = params['highlightOrder'];
      
      if (newHighlightedOrderId && newHighlightedOrderId !== this.highlightedOrderId) {
        
        this.highlightedOrderId = newHighlightedOrderId;
        
        // Si las órdenes ya están cargadas, hacer scroll inmediatamente
        if (this.orders.length > 0) {
          setTimeout(() => {
            this.scrollToOrder(this.highlightedOrderId!);
          }, 100);
        } else {
        }
      } else if (newHighlightedOrderId) {
      } else {
        this.highlightedOrderId = null;
      }
    });
    
    this.loadOrdersFiltered();
  }

  ngAfterViewInit() {
    if (this.highlightedOrderId) {
      setTimeout(() => {
        this.scrollToOrder(this.highlightedOrderId!);
      }, 500);
    }
  }

  loadOrdersFiltered() {
    this.loading = true;
    this.error = null;
    
    const user = this.authService.getUser();
    if (!user?.id) {
      this.error = 'Usuario no autenticado';
      this.loading = false;
      this.cdr.markForCheck();
      return;
    }

    // Construir filtros
    const filters: UserOrderFilters = {
      page: this.currentPage,
      limit: this.itemsPerPage
    };

    // Agregar filtros de búsqueda
    if (this.searchQuery.trim()) {
      filters.search = this.searchQuery.trim();
    }

    // Agregar filtros de fecha
    if (this.selectedDateFilter) {
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1; // getMonth() devuelve 0-11

      switch (this.selectedDateFilter) {
        case 'this_month':
          filters.month = currentMonth;
          filters.year = currentYear;
          break;
        
        case 'last_month':
          const lastMonth = currentMonth === 1 ? 12 : currentMonth - 1;
          const lastMonthYear = currentMonth === 1 ? currentYear - 1 : currentYear;
          filters.month = lastMonth;
          filters.year = lastMonthYear;
          break;
        
        case 'this_year':
          filters.year = currentYear;
          break;
        
        default:
          // Si es un año específico (2024, 2023, etc.)
          const yearValue = parseInt(this.selectedDateFilter);
          if (!isNaN(yearValue)) {
            filters.year = yearValue;
          }
          break;
      }
    }

    console.log('🔍 Cargando órdenes con filtros:', filters);

    this.orderService.getUserOrdersFiltered(user.id, filters).subscribe({
      next: (res: UserOrdersResponse) => {
        this.loading = false;
        if (res?.success && Array.isArray(res.data)) {
          this.orders = res.data;
          this.pagination = res.pagination;
          
          // Expandir todas las órdenes por defecto
          this.orders.forEach(order => {
            this.expandedOrders.add(order.id);
          });
          
          console.log('📦 Órdenes cargadas:', this.orders.length);
          console.log('📊 Paginación:', this.pagination);
          
          // Si hay una orden para resaltar, hacer scroll después de cargar
          if (this.highlightedOrderId) {
            setTimeout(() => {
              this.scrollToOrder(this.highlightedOrderId!);
            }, 1000);
          }
        } else {
          this.error = 'No se pudieron cargar las órdenes';
        }
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.loading = false;
        this.error = 'Error al cargar las órdenes';
        console.error('Error loading orders:', err);
        this.cdr.markForCheck();
      }
    });
  }

  /**
   * Manejar cambio de página
   */
  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadOrdersFiltered();
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  }

  getOrderItemsCount(order: UserOrder): number {
    return order.orderItems?.length || 0;
  }

  getOrderTotal(order: UserOrder): number {
    if (!order.orderItems) return 0;
    return order.orderItems.reduce((total, item) => total + (parseFloat(item.price) * item.quantity), 0);
  }

  /**
   * Calcula la fecha estimada de entrega agregando 4 días hábiles
   * Excluye sábados (6) y domingos (0) del cálculo
   */
  getEstimatedDeliveryDate(createdAt: string): string {
    const orderDate = new Date(createdAt);
    const deliveryDate = new Date(orderDate);
    
    // Agregar 4 días hábiles (excluyendo sábados y domingos)
    let businessDaysAdded = 0;
    const targetBusinessDays = 4;
    
    while (businessDaysAdded < targetBusinessDays) {
      deliveryDate.setDate(deliveryDate.getDate() + 1);
      
      // Verificar si es día hábil: lunes(1) a viernes(5)
      // domingo=0, lunes=1, martes=2, miércoles=3, jueves=4, viernes=5, sábado=6
      const dayOfWeek = deliveryDate.getDay();
      if (dayOfWeek >= 1 && dayOfWeek <= 5) {
        businessDaysAdded++;
      }
      // Si es sábado (6) o domingo (0), simplemente continúa al siguiente día
    }
    
    return deliveryDate.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  }

  markAsReceived(orderId: string) {
    const order = this.orders.find(o => o.id === orderId);
    if (order) {
      this.cdr.markForCheck();
    }
  }

  goToProducts() {
    this.router.navigate(['/products']);
  }

  goToProduct(productId: string) {
    this.router.navigate(['/product', productId]);
  }

  parsePrice(price: string): number {
    return parseFloat(price);
  }

  toggleOrderExpansion(orderId: string) {
    if (this.expandedOrders.has(orderId)) {
      this.expandedOrders.delete(orderId);
    } else {
      this.expandedOrders.add(orderId);
    }
    this.cdr.markForCheck();
  }

  isOrderExpanded(orderId: string): boolean {
    return this.expandedOrders.has(orderId);
  }

  getOrderHeight(orderId: string): string {
    if (this.isOrderExpanded(orderId)) {
      const height = this.orderHeights.get(orderId);
      return height ? `${height}px` : '1000px';
    }
    return '0px';
  }

  /**
   * Hacer scroll automático a una orden específica
   */
  scrollToOrder(orderId: string) {
    console.log('📍 Haciendo scroll a la orden:', orderId);
    
    // Remover resaltado anterior si existe
    const previousHighlighted = document.querySelector('.highlight-order');
    if (previousHighlighted) {
      console.log('🔄 Removiendo resaltado anterior');
      previousHighlighted.classList.remove('highlight-order');
    }
    
    // Buscar el elemento de la orden en el DOM
    const orderElement = document.getElementById(`order-${orderId}`);
    
    if (orderElement) {
      console.log('✅ Elemento encontrado, haciendo scroll...');
      
      // Hacer scroll suave al elemento
      orderElement.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
        inline: 'nearest'
      });
      
        // Agregar efecto de resaltado temporal
      orderElement.classList.add('highlight-order');
      
      // Remover el resaltado después de 3 segundos
      setTimeout(() => {
        orderElement.classList.remove('highlight-order');
        this.router.navigate([], {
          relativeTo: this.route,
          queryParams: { highlightOrder: null },
          queryParamsHandling: 'merge',
          replaceUrl: true
        });
        this.highlightedOrderId = null;
        this.cdr.markForCheck();
      }, 3000);
      
    } else {
      console.log('❌ No se encontró el elemento de la orden, reintentando...');
      // Reintentar después de un delay más largo
      setTimeout(() => {
        this.scrollToOrder(orderId);
      }, 500);
    }
  }

  /**
   * Verificar si una orden debe ser resaltada
   */
  isOrderHighlighted(orderId: string): boolean {
    return this.highlightedOrderId === orderId;
  }

  /**
   * Manejar cambio en el input de búsqueda
   */
  onSearchChange(query: string): void {
    this.searchQuery = query;
    this.currentPage = 1; // Resetear a la primera página
    this.loadOrdersFiltered();
  }

  /**
   * Manejar cambio en el select de fecha
   */
  onDateFilterChange(value: string): void {
    this.selectedDateFilter = value;
    this.currentPage = 1; // Resetear a la primera página
    this.loadOrdersFiltered();
  }

  /**
   * Limpiar todos los filtros
   */
  clearFilters(): void {
    this.searchQuery = '';
    this.selectedDateFilter = '';
    this.currentPage = 1;
    this.loadOrdersFiltered();
  }
}


