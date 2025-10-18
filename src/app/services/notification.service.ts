import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';
import { WebSocketNotification, WebSocketService } from './websocket.service.simplified';

// Interfaces simplificadas
export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  status: string;        // Status del backend: 'READ', 'UNREAD', 'DELIVERED', etc.
  isRead: boolean;       // Campo calculado basado en status
  data?: any;
  createdAt: string;
  updatedAt: string;
  readAt?: string;
  priority?: string;
}

export interface NotificationResponse {
  success: boolean;
  data: Notification[];
}

export interface UnreadCountResponse {
  success: boolean;
  data: { count: number };
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private http = inject(HttpClient);
  private webSocketService = inject(WebSocketService);
  private authService = inject(AuthService);
  private baseUrl = `${environment.apiUrl}/notifications`;
  
  // Estado reactivo
  private notificationsSubject = new BehaviorSubject<Notification[]>([]);
  private unreadCountSubject = new BehaviorSubject<number>(0);
  
  // Observables públicos
  public notifications$ = this.notificationsSubject.asObservable();
  public unreadCount$ = this.unreadCountSubject.asObservable();

  constructor() {
    this.initializeWebSocketConnection();
    
    // Auto-cargar cuando el usuario se autentica
    this.authService.isAuthenticated$.subscribe(isAuth => {
      if (isAuth) {
        console.log('🔐 Usuario autenticado, cargando notificaciones...');
        // Pequeño delay para permitir que el token se establezca
        setTimeout(() => {
          this.loadInitialNotifications();
        }, 200);
      } else {
        console.log('🔓 Usuario desautenticado, limpiando notificaciones...');
        this.notificationsSubject.next([]);
        this.unreadCountSubject.next(0);
      }
    });

    // Exponer métodos de debug globalmente en desarrollo
    if (typeof window !== 'undefined') {
      (window as any).debugNotifications = () => this.debugCurrentState();
      (window as any).forceNotificationSync = () => this.forceSyncUnreadCount();
      (window as any).refreshNotifications = () => this.loadInitialNotifications();
      (window as any).refreshUnreadOnly = () => this.refreshUnreadNotifications();
      console.log('🛠️ Métodos de debug disponibles:');
      console.log('  - debugNotifications() - Ver estado actual');
      console.log('  - forceNotificationSync() - Forzar sincronización');
      console.log('  - refreshNotifications() - Recargar todas las notificaciones');
      console.log('  - refreshUnreadOnly() - Recargar solo no leídas');
    }
  }

  // ========== HELPERS ==========

  /**
   * Determinar si una notificación está leída basada en el status
   */
  private isNotificationRead(status: string, readAt?: string): boolean {
    return status === 'READ' || !!readAt;
  }

  /**
   * Procesar notificaciones para calcular isRead basado en status
   */
  private processNotifications(notifications: any[]): Notification[] {
    return notifications.map(notification => ({
      ...notification,
      isRead: this.isNotificationRead(notification.status, notification.readAt)
    }));
  }

  // ========== MÉTODOS PRINCIPALES ==========

  /**
   * Cargar notificaciones iniciales
   */
  loadInitialNotifications(): void {
    if (typeof window === 'undefined' || !this.authService.isAuthenticated()) {
      return;
    }

    console.log('🔔 Cargando notificaciones iniciales...');
    
    // Conectar WebSocket
    this.webSocketService.connect();
    
    // PASO 1: Obtener contador para badge inmediatamente
    this.getUnreadCount().subscribe({
      next: (response) => {
        console.log('📊 Contador inicial:', response.data?.count || 0);
      },
      error: (error) => console.error('❌ Error contador:', error)
    });
    
    // PASO 2: Obtener TODAS las notificaciones (usando /all endpoint)
    this.getAllNotifications(1, 50).subscribe({
      next: (response) => {
        console.log('📜 Total notificaciones cargadas:', response.data?.length || 0);
        this.updateUnreadCount();
      },
      error: (error) => console.error('❌ Error notificaciones:', error)
    });
    
    // PASO 3: WebSocket para tiempo real
    setTimeout(() => {
      if (this.webSocketService.connected) {
        console.log('🔌 Solicitando datos via WebSocket...');
        this.webSocketService.requestNotificationsHistory(1, 50, false);
        this.webSocketService.requestUnreadCount();
      } else {
        console.log('⚠️ WebSocket no conectado, usando solo HTTP');
      }
    }, 1500);
  }

  /**
   * Marcar notificación como leída
   */
  markAsRead(notificationId: string): Observable<any> {
    return this.http.put(`${this.baseUrl}/${notificationId}/read`, {}).pipe(
      tap(() => this.updateNotificationAsRead(notificationId)),
      catchError(error => {
        console.error('Error marcando notificación como leída:', error);
        return of(null);
      })
    );
  }

  /**
   * Marcar todas las notificaciones como leídas
   */
  markAllAsRead(): Observable<any> {
    return this.http.put(`${this.baseUrl}/mark-all-read`, {}).pipe(
      tap(() => this.updateAllNotificationsAsRead()),
      catchError(error => {
        console.error('Error marcando todas las notificaciones como leídas:', error);
        return of(null);
      })
    );
  }

  /**
   * Eliminar notificación
   */
  deleteNotification(notificationId: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${notificationId}`).pipe(
      tap(() => this.removeNotificationFromState(notificationId)),
      catchError(error => {
        console.error('Error eliminando notificación:', error);
        return of(null);
      })
    );
  }

  // ========== MÉTODOS HTTP (FALLBACK) ==========

  /**
   * Obtener TODAS las notificaciones via HTTP (leídas y no leídas)
   */
  getAllNotifications(page: number = 1, limit: number = 20): Observable<NotificationResponse> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());

    return this.http.get<NotificationResponse>(`${this.baseUrl}/all`, { params }).pipe(
      tap(response => {
        if (response.success && Array.isArray(response.data)) {
          console.log('📥 Notificaciones recibidas del servidor:', response.data.length);
          
          // Procesar notificaciones para calcular isRead basado en status
          const processedNotifications = this.processNotifications(response.data);
          
          console.log('📊 Status originales:', response.data.map(n => ({ id: n.id.slice(-4), status: n.status, readAt: !!n.readAt })));
          console.log('📊 Desglose después del procesamiento:', {
            leídas: processedNotifications.filter(n => n.isRead).length,
            noLeídas: processedNotifications.filter(n => !n.isRead).length
          });
          
          // Ordenar por fecha (más recientes primero)
          const sortedNotifications = processedNotifications.sort((a, b) => 
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
          
          this.notificationsSubject.next(sortedNotifications);
          console.log('✅ Notificaciones procesadas y cargadas:', sortedNotifications.length);
        } else {
          console.log('⚠️ Respuesta inválida del servidor:', response);
        }
      }),
      catchError(error => {
        console.error('Error obteniendo notificaciones:', error);
        return of({ success: false, data: [] });
      })
    );
  }

  /**
   * Obtener solo notificaciones no leídas (para casos específicos)
   */
  getUnreadNotifications(page: number = 1, limit: number = 20): Observable<NotificationResponse> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString())
      .set('unread', 'true');

    return this.http.get<NotificationResponse>(`${this.baseUrl}`, { params }).pipe(
      tap(response => {
        if (response.success && Array.isArray(response.data)) {
          const processedNotifications = this.processNotifications(response.data);
          this.notificationsSubject.next(processedNotifications);
        }
      }),
      catchError(error => {
        console.error('Error obteniendo notificaciones no leídas:', error);
        return of({ success: false, data: [] });
      })
    );
  }

  /**
   * Obtener contador via HTTP (fallback)
   */
  getUnreadCount(): Observable<UnreadCountResponse> {
    return this.http.get<UnreadCountResponse>(`${this.baseUrl}/unread-count`).pipe(
      tap(response => {
        console.log('🔔 Contador obtenido:', response);
        if (response.success) {
          this.unreadCountSubject.next(response.data.count);
        }
      }),
      catchError(error => {
        console.error('Error obteniendo contador:', error);
        return of({ success: false, data: { count: 0 } });
      })
    );
  }

  // ========== WEBSOCKET HANDLERS ==========

  /**
   * Inicializar conexión WebSocket
   */
  private initializeWebSocketConnection(): void {
    this.webSocketService.newNotification$.subscribe(wsNotification => {
      if (wsNotification) {
        this.handleWebSocketNotification(wsNotification);
      }
    });
  }

  /**
   * Manejar notificaciones del WebSocket
   */
  private handleWebSocketNotification(wsNotification: WebSocketNotification): void {
    // Contador de no leídas
    if (wsNotification.id === 'unread_count' && wsNotification.data?.unreadCount !== undefined) {
      this.unreadCountSubject.next(wsNotification.data.unreadCount);
      return;
    }

    // Historial de notificaciones
    if (wsNotification.id === 'notifications_history' && wsNotification.data?.notifications) {
      const rawNotifications = Array.isArray(wsNotification.data.notifications) 
        ? wsNotification.data.notifications 
        : [];
      
      // Procesar notificaciones del WebSocket
      const processedNotifications = this.processNotifications(rawNotifications);
      
      // Ordenar por fecha
      const sortedNotifications = processedNotifications.sort((a: any, b: any) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      
      console.log('📜 Historial WebSocket recibido:', sortedNotifications.length);
      console.log('📊 Status WebSocket:', rawNotifications.map((n: any) => ({ id: n.id.slice(-4), status: n.status, readAt: !!n.readAt })));
      console.log('📊 Desglose WebSocket procesado:', {
        leídas: sortedNotifications.filter((n: any) => n.isRead).length,
        noLeídas: sortedNotifications.filter((n: any) => !n.isRead).length
      });
      
      this.notificationsSubject.next(sortedNotifications);
      return;
    }

    // Nueva notificación en tiempo real
    this.addNewNotification(wsNotification);
  }

  // ========== MÉTODOS DE ESTADO ==========

  /**
   * Agregar nueva notificación al estado
   */
  private addNewNotification(wsNotification: WebSocketNotification): void {
    const notification: Notification = {
      id: wsNotification.id,
      userId: wsNotification.userId,
      title: wsNotification.title,
      message: wsNotification.message,
      type: wsNotification.type,
      status: wsNotification.status,
      isRead: this.isNotificationRead(wsNotification.status, wsNotification.readAt),
      data: wsNotification.data,
      createdAt: wsNotification.createdAt,
      updatedAt: wsNotification.updatedAt,
      readAt: wsNotification.readAt,
      priority: wsNotification.priority
    };

    const currentNotifications = this.notificationsSubject.value;
    const exists = currentNotifications.find(n => n.id === notification.id);
    
    if (!exists) {
      // Agregar nueva notificación al principio de la lista
      console.log('📥 Nueva notificación recibida:', notification.title);
      this.notificationsSubject.next([notification, ...currentNotifications]);
      this.updateUnreadCount();
    } else {
      // Actualizar notificación existente (por ejemplo, si se marcó como leída)
      const updatedNotifications = currentNotifications.map(n => 
        n.id === notification.id ? notification : n
      );
      this.notificationsSubject.next(updatedNotifications);
      this.updateUnreadCount();
    }
  }

  /**
   * Actualizar notificación como leída
   */
  private updateNotificationAsRead(notificationId: string): void {
    const notifications = this.notificationsSubject.value.map(notification =>
      notification.id === notificationId 
        ? { ...notification, isRead: true, readAt: new Date().toISOString() }
        : notification
    );
    this.notificationsSubject.next(notifications);
    this.updateUnreadCount();
  }

  /**
   * Marcar todas como leídas
   */
  private updateAllNotificationsAsRead(): void {
    const notifications = this.notificationsSubject.value.map(notification => ({
      ...notification,
      isRead: true,
      readAt: new Date().toISOString()
    }));
    this.notificationsSubject.next(notifications);
    this.unreadCountSubject.next(0);
  }

  /**
   * Remover notificación del estado
   */
  private removeNotificationFromState(notificationId: string): void {
    const notifications = this.notificationsSubject.value.filter(n => n.id !== notificationId);
    this.notificationsSubject.next(notifications);
    this.updateUnreadCount();
  }

  /**
   * Actualizar contador de no leídas
   */
  private updateUnreadCount(): void {
    const unreadCount = this.notificationsSubject.value.filter(n => !n.isRead).length;
    this.unreadCountSubject.next(unreadCount);
  }

  // ========== GETTERS ==========

  getCurrentNotifications(): Notification[] {
    return this.notificationsSubject.value;
  }

  getCurrentUnreadCount(): number {
    return this.unreadCountSubject.value;
  }

  /**
   * Marcar notificación individual como leída (mejorado)
   */
  markNotificationAsRead(notificationId: string): void {
    // Actualizar estado local inmediatamente
    this.updateNotificationAsRead(notificationId);
    
    // Enviar al servidor via WebSocket si está conectado
    if (this.webSocketService.connected) {
      this.webSocketService.markNotificationAsRead(notificationId);
    } else {
      // Fallback HTTP
      this.markAsRead(notificationId).subscribe();
    }
  }

  /**
   * Forzar sincronización del contador (útil para debugging)
   */
  forceSyncUnreadCount(): void {
    console.log('🔄 Forzando sincronización del contador...');
    this.getUnreadCount().subscribe({
      next: (response) => {
        console.log('📊 Contador sincronizado desde servidor:', response.data.count);
        const localCount = this.notificationsSubject.value.filter(n => !n.isRead).length;
        console.log('📊 Contador local calculado:', localCount);
      }
    });
  }

  /**
   * Método adicional: Recargar solo notificaciones no leídas
   */
  refreshUnreadNotifications(): void {
    this.getUnreadNotifications(1, 20).subscribe({
      next: (response) => {
        console.log('🔄 Notificaciones no leídas actualizadas:', response.data?.length || 0);
      },
      error: (error) => console.error('❌ Error actualizando no leídas:', error)
    });
  }

  /**
   * Debug: Mostrar estado actual del servicio
   */
  debugCurrentState(): any {
    const notifications = this.notificationsSubject.value;
    const unreadCount = this.unreadCountSubject.value;
    
    console.log('🔍 Estado actual del servicio de notificaciones:');
    console.log('📝 Total de notificaciones:', notifications.length);
    console.log('📊 Contador de no leídas:', unreadCount);
    console.log('📋 Desglose:', {
      leídas: notifications.filter(n => n.isRead).length,
      noLeídas: notifications.filter(n => !n.isRead).length
    });
    console.log('📄 Lista completa:', notifications);
    
    return {
      notifications,
      unreadCount,
      breakdown: {
        read: notifications.filter(n => n.isRead).length,
        unread: notifications.filter(n => !n.isRead).length
      }
    };
  }
}
