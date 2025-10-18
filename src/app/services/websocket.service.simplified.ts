import { Injectable, inject } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { BehaviorSubject } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

// Interface simplificada
export interface WebSocketNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  channel: string;
  status: string;
  priority: string;
  data?: any;
  sentAt?: string;
  readAt?: string;
  createdAt: string;
  updatedAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class WebSocketService {
  private authService = inject(AuthService);
  private socket: Socket | null = null;
  private isConnected = false;
  private reconnectAttempts = 0;
  private readonly maxReconnectAttempts = 5;
  private readonly reconnectDelay = 1000;

  // Estado reactivo
  private newNotificationSubject = new BehaviorSubject<WebSocketNotification | null>(null);
  private connectionStatusSubject = new BehaviorSubject<boolean>(false);

  // Observables públicos
  public newNotification$ = this.newNotificationSubject.asObservable();
  public connectionStatus$ = this.connectionStatusSubject.asObservable();

  constructor() {
    // Auto-conectar cuando el usuario se autentica
    this.authService.isAuthenticated$.subscribe(isAuth => {
      if (isAuth) {
        this.connect();
      } else {
        this.disconnect();
      }
    });
  }

  // ========== CONEXIÓN ==========

  /**
   * Conectar al WebSocket
   */
  connect(): void {
    if (this.socket?.connected) return;

    const user = this.authService.getUser();
    const token = this.authService.getToken();
    
    if (!user?.id || !token) return;

    const wsUrl = environment.wsUrl?.replace('ws://', 'http://') || 
                  environment.apiUrl?.replace('/api', '') || 
                  'http://localhost:3000';
    
    this.socket = io(wsUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: this.reconnectDelay
    });

    this.setupEventListeners();
  }

  /**
   * Desconectar del WebSocket
   */
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      this.connectionStatusSubject.next(false);
    }
  }

  // ========== EVENT LISTENERS ==========

  /**
   * Configurar listeners de eventos
   */
  private setupEventListeners(): void {
    if (!this.socket) return;

    // Conexión exitosa
    this.socket.on('connect', () => {
      this.isConnected = true;
      this.reconnectAttempts = 0;
      this.connectionStatusSubject.next(true);
      
      // Autenticar usuario
      const user = this.authService.getUser();
      if (user?.id) {
        this.socket?.emit('authenticate', user.id);
      }
    });

    // Desconexión
    this.socket.on('disconnect', () => {
      this.isConnected = false;
      this.connectionStatusSubject.next(false);
    });

    // Error de conexión
    this.socket.on('connect_error', () => {
      this.isConnected = false;
      this.connectionStatusSubject.next(false);
      this.handleReconnection();
    });

    // Notificación en tiempo real
    this.socket.on('notification', (notification: WebSocketNotification) => {
      this.newNotificationSubject.next(notification);
    });

    // Historial de notificaciones
    this.socket.on('notifications_history', (notifications: WebSocketNotification[]) => {
      const historyNotification: WebSocketNotification = {
        id: 'notifications_history',
        userId: this.authService.getUser()?.id || '',
        title: 'Historial cargado',
        message: `Se cargaron ${notifications.length} notificaciones`,
        type: 'general',
        channel: 'IN_APP',
        status: 'DELIVERED',
        priority: 'LOW',
        data: { notifications },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      this.newNotificationSubject.next(historyNotification);
    });

    // Contador de no leídas
    this.socket.on('unread_count', (count: number) => {
      this.newNotificationSubject.next({
        id: 'unread_count',
        userId: this.authService.getUser()?.id || '',
        title: 'Contador actualizado',
        message: `Tienes ${count} notificaciones no leídas`,
        type: 'general',
        channel: 'IN_APP',
        status: 'DELIVERED',
        priority: 'LOW',
        data: { unreadCount: count },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    });
  }

  // ========== MÉTODOS PÚBLICOS ==========

  /**
   * Solicitar historial de notificaciones
   */
  requestNotificationsHistory(page: number = 1, limit: number = 20, unreadOnly: boolean = false): void {
    if (this.socket?.connected) {
      this.socket.emit('get_notifications', { page, limit, unreadOnly });
    } else {
      // Intentar conectar y solicitar después
      this.connect();
      setTimeout(() => {
        if (this.socket?.connected) {
          this.socket.emit('get_notifications', { page, limit, unreadOnly });
        }
      }, 2000);
    }
  }

  /**
   * Solicitar contador de no leídas
   */
  requestUnreadCount(): void {
    if (this.socket?.connected) {
      this.socket.emit('get_unread_count');
    }
  }

  /**
   * Marcar notificación como leída
   */
  markNotificationAsRead(notificationId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('mark_notification_read', { notificationId });
    }
  }

  /**
   * Marcar todas las notificaciones como leídas
   */
  markAllNotificationsAsRead(): void {
    if (this.socket?.connected) {
      this.socket.emit('mark_all_notifications_read');
    }
  }

  /**
   * Eliminar notificación
   */
  deleteNotification(notificationId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('delete_notification', { notificationId });
    }
  }

  // ========== HELPERS ==========

  /**
   * Manejar reconexión automática
   */
  private handleReconnection(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
      
      setTimeout(() => {
        if (!this.isConnected && this.authService.isAuthenticated()) {
          this.connect();
        }
      }, delay);
    }
  }

  // ========== GETTERS ==========

  /**
   * Verificar si está conectado
   */
  get connected(): boolean {
    return this.socket?.connected || false;
  }

  /**
   * Obtener estado de conexión
   */
  getConnectionStatus(): boolean {
    return this.isConnected;
  }
}
