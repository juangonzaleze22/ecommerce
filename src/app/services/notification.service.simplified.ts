import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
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
  isRead: boolean;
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
  }

  // ========== MÉTODOS PRINCIPALES ==========

  /**
   * Cargar notificaciones iniciales
   */
  loadInitialNotifications(): void {
    if (typeof window === 'undefined' || !this.authService.isAuthenticated()) {
      return;
    }

    // Conectar WebSocket y solicitar datos
    this.webSocketService.connect();
    this.webSocketService.requestNotificationsHistory(1, 20);
    this.webSocketService.requestUnreadCount();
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
   * Obtener notificaciones via HTTP (fallback)
   */
  getNotifications(page: number = 1, limit: number = 20): Observable<NotificationResponse> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());

    return this.http.get<NotificationResponse>(`${this.baseUrl}`, { params }).pipe(
      tap(response => {
        if (response.success && Array.isArray(response.data)) {
          this.notificationsSubject.next(response.data);
        }
      }),
      catchError(error => {
        console.error('Error obteniendo notificaciones:', error);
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
      const notifications = Array.isArray(wsNotification.data.notifications) 
        ? wsNotification.data.notifications.filter((n: any) => !n.isRead)
        : [];
      this.notificationsSubject.next(notifications);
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
      isRead: wsNotification.status === 'READ' || !!wsNotification.readAt,
      data: wsNotification.data,
      createdAt: wsNotification.createdAt,
      updatedAt: wsNotification.updatedAt,
      readAt: wsNotification.readAt,
      priority: wsNotification.priority
    };

    const currentNotifications = this.notificationsSubject.value;
    const exists = currentNotifications.find(n => n.id === notification.id);
    
    if (!exists && !notification.isRead) {
      this.notificationsSubject.next([notification, ...currentNotifications]);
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
}
