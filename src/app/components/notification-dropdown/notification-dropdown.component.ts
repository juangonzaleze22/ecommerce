import { Component, OnInit, OnDestroy, inject, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { DropdownComponent } from '../dropdown/dropdown.component';
import { NotificationService, Notification } from '../../services/notification.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-notification-dropdown',
  standalone: true,
  imports: [CommonModule, RouterModule, DropdownComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-dropdown class="relative">
      <!-- Trigger - Icono de notificaciones -->
      <div dropdown-trigger class="relative cursor-pointer select-none mt-2">
        <svg class="w-6 h-6 text-gray-700 hover:text-gray-900 transition-colors" 
             fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
        </svg>
        <!-- Badge de contador de no leídas -->
        @if (unreadCount > 0) {
          <span class="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full px-1 min-w-[18px] text-center">
            {{ unreadCount > 99 ? '99+' : unreadCount }}
          </span>
        }
      </div>

      <!-- Dropdown Content -->
      <div dropdown-content class="absolute right-0 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
        <!-- Header -->
        <div class="p-4 border-b border-gray-200">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-semibold text-gray-900">Notificaciones</h3>
            @if (unreadCount > 0) {
              <button 
                class="text-sm text-blue-600 hover:text-blue-800 font-medium"
                (click)="markAllAsRead()">
                Marcar todas como leídas
              </button>
            }
          </div>
        </div>

        <!-- Lista de notificaciones -->
        <div class="max-h-96 overflow-y-auto">
          @if (notifications.length === 0) {
            <!-- Estado vacío -->
            <div class="p-6 text-center text-gray-500">
              <svg class="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                      d="M15 17h5l-5 5-5-5h5v-5a7.5 7.5 0 1 0-15 0v5h5l-5 5-5-5h5v-5a7.5 7.5 0 1 0 15 0v5z"/>
              </svg>
              <p class="text-sm">No tienes notificaciones</p>
            </div>
          } @else {
            <!-- Lista de notificaciones -->
            @for (notification of notifications; track notification.id) {
              <div 
                class="p-4 border-b border-gray-100 cursor-pointer transition-all duration-300 relative"
                [attr.data-notification-id]="notification.id"
                [attr.data-notification-title]="notification.title"
                [class.bg-blue-50]="!notification.isRead && hoveringNotificationId !== notification.id"
                [class.bg-blue-100]="!notification.isRead && hoveringNotificationId === notification.id"
                [class.bg-white]="notification.isRead"
                [class.border-l-4]="!notification.isRead"
                [class.border-l-blue-500]="!notification.isRead"
                [class.opacity-60]="notification.isRead"
                [class.hover:bg-blue-100]="!notification.isRead"
                [class.hover:bg-gray-50]="notification.isRead"
                [class.shadow-md]="hoveringNotificationId === notification.id"
                [class.transform]="hoveringNotificationId === notification.id"
                [class.scale-[1.02]]="hoveringNotificationId === notification.id"
                (mouseenter)="onNotificationHover(notification)"
                (mouseleave)="cancelHoverTimer()"
                (click)="onNotificationClick(notification)">
                
                <div class="flex items-start gap-3">
                  <!-- Icono -->
                  <div class="flex-shrink-0 mt-1">
                    <div [ngClass]="getIconClasses(notification.type)">
                      <svg class="w-4 h-4" [ngClass]="getIconColor(notification.type)" 
                           fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                              [attr.d]="getIconPath(notification.type)"/>
                      </svg>
                    </div>
                  </div>

                  <!-- Contenido -->
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2">
                      <h4 class="text-sm font-medium text-gray-900 truncate">
                        {{ notification.title }}
                      </h4>
                    </div>
                    <p class="text-sm text-gray-600 mt-1 line-clamp-5">
                      {{ notification.message }}
                    </p>
                    <div class="flex items-center justify-between mt-2">
                      <p class="text-xs text-gray-400">
                        {{ formatDate(notification.createdAt) }}
                      </p>
                    </div>
                  </div>

                  <!-- Botón eliminar -->
                  <button 
                    class="flex-shrink-0 p-1 text-gray-400 hover:text-red-500 transition-colors"
                    (click)="deleteNotification(notification.id, $event)">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                    </svg>
                  </button>
                </div>
              </div>
            }
          }
        </div>

        <!-- Footer -->
        <!-- @if (notifications.length > 0) {
          <div class="p-4 border-t border-gray-200">
            <button 
              class="w-full text-center text-sm text-blue-600 hover:text-blue-800 font-medium"
              (click)="viewAllNotifications()">
              Ver todas las notificaciones
            </button>
          </div>
        } -->
      </div>
    </app-dropdown>
  `,
  styles: [`
    .line-clamp-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  `]
})
export class NotificationDropdownComponent implements OnInit, OnDestroy {
  private notificationService = inject(NotificationService);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);
  
  notifications: Notification[] = [];
  unreadCount = 0;
  
  private subscriptions: Subscription[] = [];
  private hoverTimer: any = null;
  private readonly HOVER_DELAY = 800; // 800ms de delay antes de marcar como leída
  public hoveringNotificationId: string | null = null;

  ngOnInit() {
    // Verificar si estamos en el navegador (no SSR)
    if (typeof window === 'undefined') return;
    
    // Suscribirse a las notificaciones
    this.subscriptions.push(
      this.notificationService.notifications$.subscribe(notifications => {
        console.log('🔔 Componente recibió notificaciones:', notifications.length);
        console.log('📊 Estados:', {
          leídas: notifications.filter(n => n.isRead).length,
          noLeídas: notifications.filter(n => !n.isRead).length
        });
        this.notifications = notifications;
        this.cdr.markForCheck();
      })
    );

    // Suscribirse al contador de no leídas
    this.subscriptions.push(
      this.notificationService.unreadCount$.subscribe(count => {
        this.unreadCount = count;
        this.cdr.markForCheck();
      })
    );

    // Las notificaciones se cargan automáticamente cuando el usuario se autentica
    console.log('🔔 Componente de notificaciones inicializado');
    console.log('📊 Estado inicial:', {
      notifications: this.notifications.length,
      unreadCount: this.unreadCount
    });
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
    this.cancelHoverTimer();
  }

  // ========== ACCIONES ==========

  /**
   * Manejar hover sobre una notificación (con delay)
   */
  onNotificationHover(notification: Notification) {
    console.log('🖱️ HOVER detectado en notificación:', notification.title, '- Estado:', notification.isRead ? 'LEÍDA' : 'NO LEÍDA');
    
    if (!notification.isRead) {
      console.log('🖱️ Hover sobre notificación no leída:', notification.title);
      
      // Cancelar timer anterior si existe
      this.cancelHoverTimer();
      
      // Marcar qué notificación está siendo hovereada
      this.hoveringNotificationId = notification.id;
      this.cdr.markForCheck();
      
      // Iniciar nuevo timer
      this.hoverTimer = setTimeout(() => {
        console.log('⏰ Marcando notificación como leída después del hover:', notification.title);
        this.markNotificationAsRead(notification);
        this.hoveringNotificationId = null;
        this.cdr.markForCheck();
      }, this.HOVER_DELAY);
    } else {
      console.log('ℹ️ Hover en notificación ya leída:', notification.title);
    }
  }

  /**
   * Cancelar el timer de hover
   */
  cancelHoverTimer() {
    if (this.hoverTimer) {
      clearTimeout(this.hoverTimer);
      this.hoverTimer = null;
    }
    this.hoveringNotificationId = null;
    this.cdr.markForCheck();
  }

  /**
   * Manejar click en una notificación (navegar a my-orders)
   */
  onNotificationClick(notification: Notification) {
    
    // Cancelar timer de hover si existe
    this.cancelHoverTimer();
    
    // Extraer orderId de la notificación
    const orderId = this.extractOrderId(notification);
    
    if (orderId) {
      
      if (!notification.isRead) {
        console.log('📝 Marcando como leída...');
        this.markNotificationAsRead(notification);
      } else {
        console.log('ℹ️ Ya estaba leída, navegando directamente...');
      }
      
      // Navegar a my-orders con el orderId como query parameter
      // Usar replaceUrl: false para forzar la navegación incluso si ya estamos en my-orders
      this.router.navigate(['/my-orders'], { 
        queryParams: { highlightOrder: orderId },
        queryParamsHandling: 'merge',
        replaceUrl: false  // Esto asegura que siempre se ejecute la navegación
      });
    } else {
      // Navegar a my-orders sin parámetros
      this.router.navigate(['/my-orders']);
    }
  }

  /**
   * Manejar doble click (para debug)
   */
  onNotificationDoubleClick(notification: Notification) {
    console.log('🖱️ DOBLE CLICK detectado en notificación:', notification.title);
  }

  /**
   * Extraer orderId de los datos de la notificación
   */
  private extractOrderId(notification: Notification): string | null {
    
    // 1. Intentar extraer de notification.data.orderId
    if (notification.data?.orderId) {
      return notification.data.orderId;
    }
    
    // 2. Intentar extraer de notification.data.order.id
    if (notification.data?.order?.id) {
      return notification.data.order.id;
    }
    
    // 3. Intentar extraer del título usando regex más flexible
    const orderIdRegex = /#([a-zA-Z0-9\-]{8,})/; // Al menos 8 caracteres
    let match = notification.title.match(orderIdRegex);
    if (match) {
      return match[1];
    }
    
    // 4. Intentar extraer del mensaje usando regex
    match = notification.message.match(orderIdRegex);
    if (match) {
      return match[1];
    }
    
    // 5. Buscar cualquier UUID en título o mensaje (formato más general)
    const uuidRegex = /([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})/i;
    match = notification.title.match(uuidRegex);
    if (match) {
      return match[1];
    }
    
    match = notification.message.match(uuidRegex);
    if (match) {
      return match[1];
    }
    
    // 6. Si es una notificación relacionada con órdenes, buscar en todos los campos de data
    if (notification.type.toLowerCase().includes('order') || 
        notification.title.toLowerCase().includes('orden') ||
        notification.message.toLowerCase().includes('orden')) {
      
      if (notification.data) {
        // Buscar cualquier campo que contenga un UUID
        for (const [key, value] of Object.entries(notification.data)) {
          if (typeof value === 'string' && uuidRegex.test(value)) {
            return value;
          }
        }
      }
    }
    
    return null;
  }

  /**
   * Marcar notificación como leída
   */
  private markNotificationAsRead(notification: Notification) {
    this.notificationService.markAsRead(notification.id).subscribe({
      next: () => {
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error marcando notificación como leída:', error);
      }
    });
  }

  markAsRead(notificationId: string) {
    this.notificationService.markAsRead(notificationId).subscribe({
      next: () => this.cdr.markForCheck(),
      error: (error) => console.error('Error al marcar como leída:', error)
    });
  }

  markAllAsRead() {
    this.notificationService.markAllAsRead().subscribe({
      next: () => this.cdr.markForCheck(),
      error: (error) => console.error('Error al marcar todas como leídas:', error)
    });
  }

  deleteNotification(notificationId: string, event: Event) {
    event.stopPropagation();
    this.notificationService.deleteNotification(notificationId).subscribe({
      next: () => this.cdr.markForCheck(),
      error: (error) => console.error('Error al eliminar notificación:', error)
    });
  }

  viewAllNotifications() {
    // Aquí podrías navegar a una página de notificaciones completa
  }

  // ========== HELPERS ==========

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'Ahora';
    if (diffMins < 60) return `Hace ${diffMins}m`;
    if (diffHours < 24) return `Hace ${diffHours}h`;
    if (diffDays < 7) return `Hace ${diffDays}d`;
    
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit'
    });
  }

  getIconClasses(type: string): string {
    const baseClasses = 'w-8 h-8 rounded-full flex items-center justify-center';
    
    if (this.isOrderType(type)) return `${baseClasses} bg-blue-100`;
    if (this.isPaymentType(type)) return `${baseClasses} bg-green-100`;
    if (this.isShippingType(type)) return `${baseClasses} bg-yellow-100`;
    if (this.isPromotionType(type)) return `${baseClasses} bg-purple-100`;
    
    return `${baseClasses} bg-gray-100`;
  }

  getIconColor(type: string): string {
    if (this.isOrderType(type)) return 'text-blue-600';
    if (this.isPaymentType(type)) return 'text-green-600';
    if (this.isShippingType(type)) return 'text-yellow-600';
    if (this.isPromotionType(type)) return 'text-purple-600';
    
    return 'text-gray-600';
  }

  getIconPath(type: string): string {
    if (this.isOrderType(type)) return 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z';
    if (this.isPaymentType(type)) return 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z';
    if (this.isShippingType(type)) return 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4';
    if (this.isPromotionType(type)) return 'M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z';
    
    return 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z';
  }

  // Métodos de tipo simplificados
  private isOrderType(type: string): boolean {
    return ['ORDER_CREATED', 'ORDER_PROCESSING', 'ORDER_SHIPPED', 'ORDER_DELIVERED', 'ORDER_CANCELLED', 'ORDER_REFUNDED', 'order'].includes(type);
  }

  private isPaymentType(type: string): boolean {
    return ['ORDER_PAYMENT_APPROVED', 'ORDER_PAYMENT_REJECTED', 'payment'].includes(type);
  }

  private isShippingType(type: string): boolean {
    return ['ORDER_SHIPPED', 'ORDER_DELIVERED', 'shipping'].includes(type);
  }

  private isPromotionType(type: string): boolean {
    return ['PRICE_DROP', 'PROMO_CODE', 'WISHLIST_ITEM_AVAILABLE', 'PRODUCT_BACK_IN_STOCK', 'promotion'].includes(type);
  }
}
