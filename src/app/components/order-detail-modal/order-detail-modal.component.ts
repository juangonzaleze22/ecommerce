import { Component, Input, Output, EventEmitter, ViewEncapsulation, OnInit, OnChanges, SimpleChanges, ChangeDetectorRef, ChangeDetectionStrategy, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { FormsModule } from '@angular/forms';
import { Order, PaymentValidationStatus, OrderStatus, OrderResponse } from '../../interfaces/order.interfaces';
import { OrderService } from '../../services/order.service';
import { ToastService } from '../../services/toast.service';
import { ToastHostComponent } from '../toast/toast-host.component';
import { SelectOption } from '../select/select.component';
import { MapService, AgencyData } from '../../services/map.service';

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
  imports: [CommonModule, DialogModule, ButtonModule, TagModule, TooltipModule, FormsModule, ToastHostComponent],
  templateUrl: './order-detail-modal.component.html',
  styleUrls: ['./order-detail-modal.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class OrderDetailModalComponent implements OnInit, OnChanges, AfterViewInit {
  @Input() visible = false; 
  @Input() order: any = null; // Cambiado a any para manejar la estructura real
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() orderUpdated = new EventEmitter<any>();

  // Variables para el mapa
  private map: any = null;
  private mapInitialized = false;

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
    private mapService: MapService,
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


  // Método que se ejecuta cuando el modal se abre
  onModalShow() {
    console.log('onModalShow llamado');
    console.log('order:', this.order);
    
    if (this.order) {
      this.selectedPaymentValidation = this.getPaymentValidationStatus();
      this.selectedOrderStatus = this.getOrderStatus();
      this.updateStepline();
      
      // Inicializar el mapa si hay una agencia seleccionada
      const selectedAgency = this.getSelectedAgency();
      console.log('Agencia seleccionada en onModalShow:', selectedAgency);
      
      if (selectedAgency) {
        console.log('Inicializando mapa en 300ms...');
        setTimeout(() => {
          this.initializeMap();
        }, 300); // Esperar a que el modal esté completamente visible
      } else {
        console.log('No hay agencia seleccionada, no se inicializará el mapa');
      }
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

  // Obtener información de la agencia seleccionada
  getSelectedAgency(): any {
    console.log('=== getSelectedAgency llamado ===');
    console.log('Order completa:', this.order);
    console.log('shippingAddress:', this.order?.shippingAddress);
    console.log('agencies:', this.order?.shippingAddress?.agencies);
    console.log('selectedAgencyId:', this.order?.shippingAddress?.selectedAgencyId);
    
    if (!this.order?.shippingAddress?.agencies || !this.order?.shippingAddress?.selectedAgencyId) {
      console.log('❌ No hay agencias o selectedAgencyId');
      return null;
    }
    
    const agency = this.order.shippingAddress.agencies.find(
      (agency: any) => agency.id === this.order.shippingAddress.selectedAgencyId
    );

    console.log('agency completa:', agency);
    console.log('Campos disponibles:', Object.keys(agency || {}));
    
    if (agency) {
      // Las coordenadas ya vienen mapeadas correctamente desde el checkout
      console.log('✅ Agencia encontrada:', agency);
      console.log('Coordenadas encontradas:', { 
        latitude: agency.latitude, 
        longitude: agency.longitude,
        latType: typeof agency.latitude, 
        lngType: typeof agency.longitude 
      });
      
      const mappedAgency = {
        ...agency,
        latitude: agency.latitude ? parseFloat(agency.latitude) : null,
        longitude: agency.longitude ? parseFloat(agency.longitude) : null,
        name: agency.name,
        address: agency.address,
        city: agency.city,
        code: agency.code
      };
      
      console.log('✅ Agencia mapeada:', mappedAgency);
      return mappedAgency;
    }
    
    console.log('❌ Agencia no encontrada');
    return null;
  }

  // Obtener el teléfono del usuario con mejor formato
  getUserPhone(): string {
    const phone = this.order?.shippingAddress?.phone || this.order?.user?.phone;
    if (!phone) return 'No disponible';
    
    // Formatear número venezolano
    if (phone.startsWith('+58')) {
      return phone;
    } else if (phone.startsWith('58')) {
      return '+' + phone;
    } else if (phone.startsWith('0')) {
      return '+58' + phone.substring(1);
    } else if (phone.length === 10) {
      return '+58' + phone;
    }
    
    return phone;
  }

  // Generar enlace de WhatsApp
  getWhatsAppLink(): string {
    const phone = this.order?.shippingAddress?.phone || this.order?.user?.phone;
    if (!phone) return '#';
    
    let cleanPhone = phone.replace(/\D/g, '');
    
    if (cleanPhone.startsWith('58')) {
      cleanPhone = '0' + cleanPhone.substring(2);
    }
    
    if (!cleanPhone.startsWith('0')) {
      cleanPhone = '0' + cleanPhone;
    }
    
    const message = `Hola! Te contacto desde la tienda sobre tu orden #${this.order?.id?.substring(0, 8)}`;
    return `https://wa.me/58${cleanPhone.substring(1)}?text=${encodeURIComponent(message)}`;
  }

  // Abrir email
  openEmail() {
    if (this.order?.shippingAddress?.email) {
      window.location.href = `mailto:${this.order.shippingAddress.email}`;
    }
  }

  // Abrir WhatsApp
  openWhatsApp() {
    const whatsappLink = this.getWhatsAppLink();
    if (whatsappLink !== '#') {
      window.open(whatsappLink, '_blank');
    }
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

  // Métodos para el mapa de Leaflet
  ngAfterViewInit() {
    // El servicio MapService ya maneja la carga de Leaflet
  }

  private async initializeMap() {
    console.log('initializeMap llamado');
    console.log('mapInitialized:', this.mapInitialized);
    console.log('order:', !!this.order);
    console.log('getSelectedAgency():', this.getSelectedAgency());
    
    if (this.mapInitialized || !this.order || !this.getSelectedAgency()) {
      console.log('Condiciones no cumplidas para inicializar mapa');
      return;
    }

    try {
      console.log('Cargando Leaflet...');
      // Cargar Leaflet directamente si no está disponible
      await this.loadLeafletDirectly();
      console.log('Leaflet cargado exitosamente');
      
      // Esperar un poco para que el DOM se actualice
      setTimeout(() => {
        console.log('Creando mapa...');
        this.createMap();
      }, 100);
    } catch (error) {
      console.error('Error al inicializar el mapa:', error);
    }
  }

  private async loadLeafletDirectly(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (typeof (window as any).L !== 'undefined') {
        resolve();
        return;
      }

      // Cargar Leaflet CSS si no existe
      if (!document.querySelector('link[href*="leaflet"]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }

      // Cargar Leaflet JS si no existe
      const existingScript = document.getElementById('leaflet-js') as HTMLScriptElement | null;
      if (existingScript) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.id = 'leaflet-js';
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Error al cargar Leaflet'));
      document.head.appendChild(script);
    });
  }

  private createMap() {
    console.log('createMap llamado');
    const mapId = `agency-map-${this.order.id}`;
    const mapElement = document.getElementById(mapId);
    
    console.log('mapId:', mapId);
    console.log('mapElement encontrado:', !!mapElement);
    console.log('map existente:', !!this.map);
    
    if (!mapElement || this.map) {
      console.log('No se puede crear el mapa: elemento no encontrado o mapa ya existe');
      return;
    }

    try {
      const agency = this.getSelectedAgency();
      console.log('Agencia para el mapa:', agency);
      if (!agency) {
        console.log('No hay agencia seleccionada');
        return;
      }

      // Verificar que Leaflet esté disponible
      const L = (window as any).L;
      console.log('Leaflet disponible:', !!L);
      if (!L) {
        throw new Error('Leaflet no está disponible');
      }

      // Coordenadas por defecto para Venezuela (Guanare)
      const defaultLat = 9.0437;
      const defaultLng = -69.7489;
      
      // Intentar obtener coordenadas de la agencia o usar coordenadas por defecto
      let lat = agency.latitude || defaultLat;
      let lng = agency.longitude || defaultLng;

      console.log('Coordenadas originales:', { lat, lng });
      console.log('agency.latitude:', agency.latitude);
      console.log('agency.longitude:', agency.longitude);

      // Validar coordenadas
      if (!this.isValidLatLng(lat, lng)) {
        console.warn('Coordenadas inválidas, usando coordenadas por defecto');
        lat = defaultLat;
        lng = defaultLng;
      }

      console.log('Coordenadas finales:', { lat, lng });

      // Crear el mapa
      this.map = L.map(mapId, {
        center: [lat, lng],
        zoom: 15,
        zoomControl: true,
        scrollWheelZoom: false,
        doubleClickZoom: false,
        touchZoom: true,
        boxZoom: false,
        keyboard: false,
        dragging: true
      });

      // Agregar capa de tiles
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(this.map);

      // Crear icono personalizado de MRW
      const customIcon = L.icon({
        iconUrl: '/mrw-pin.png',
        iconSize: [60, 60],
        iconAnchor: [26, 40],
        popupAnchor: [0, -40],
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        shadowSize: [41, 41],
        shadowAnchor: [12, 41]
      });

      // Crear popup para la agencia
      const popupContent = `
        <div class="p-3 min-w-[200px]">
          <div class="flex items-center gap-2 mb-2">
            <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
              </svg>
            </div>
            <h4 class="font-bold text-gray-900 text-sm">${agency.name || agency.nombre}</h4>
          </div>
          <div class="space-y-1">
            <p class="text-xs text-gray-600 leading-relaxed">${agency.address || agency.direccion}</p>
            <p class="text-xs text-gray-500">${agency.city || agency.estado}</p>
            <div class="flex items-center gap-1 mt-2">
              <span class="text-xs text-blue-600 font-medium">Código:</span>
              <span class="text-xs text-blue-600 font-mono bg-blue-50 px-2 py-1 rounded">${agency.code || agency.codigo}</span>
            </div>
          </div>
        </div>
      `;

      // Crear marcador con icono MRW
      const marker = L.marker([lat, lng], { icon: customIcon }).addTo(this.map);
      marker.bindPopup(popupContent);

      // Ocultar overlay de carga
      const loadingElement = document.getElementById(`map-loading-${this.order.id}`);
      if (loadingElement) {
        loadingElement.style.display = 'none';
        console.log('Overlay de carga ocultado');
      }

      this.mapInitialized = true;
      console.log('Mapa creado exitosamente');

    } catch (error) {
      console.error('Error al crear el mapa:', error);
      // Ocultar overlay de carga en caso de error
      const loadingElement = document.getElementById(`map-loading-${this.order.id}`);
      if (loadingElement) {
        loadingElement.innerHTML = '<p class="text-sm text-red-600">Error al cargar el mapa</p>';
      }
    }
  }

  private isValidLatLng(lat: number, lng: number): boolean {
    return !isNaN(lat) && !isNaN(lng) && 
           lat >= -90 && lat <= 90 && 
           lng >= -180 && lng <= 180;
  }

  // Limpiar el mapa cuando se cierre el modal
  private destroyMap() {
    if (this.map) {
      this.map.remove();
      this.map = null;
      this.mapInitialized = false;
    }
  }

  // Sobrescribir onClose para limpiar el mapa
  onClose() {
    this.destroyMap();
    this.visibleChange.emit(false);
  }
} 