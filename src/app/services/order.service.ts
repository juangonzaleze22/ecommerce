import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { 
  CreateOrderRequest, 
  Order, 
  OrderResponse, 
  OrdersResponse, 
  PaginatedOrdersResponse,
  PaymentValidationStatus,
  OrderStatus,
  UserOrdersResponse
} from '../interfaces/order.interfaces';

export interface UserOrderFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  paymentStatus?: string;
  month?: number;
  year?: number;
  dateFrom?: string;
  dateTo?: string;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private apiUrl = `${environment.apiUrl}/orders`;

  constructor(private http: HttpClient) { }

  // Crear una nueva orden
  createOrder(orderData: CreateOrderRequest): Observable<OrderResponse> {
    const formData = new FormData();
    
    // Agregar datos de la orden
    formData.append('items', JSON.stringify(orderData.items));
    formData.append('shippingAddress', JSON.stringify(orderData.shippingAddress));
    formData.append('paymentInfo', JSON.stringify(orderData.paymentInfo));
    formData.append('subtotal', orderData.subtotal.toString());
    formData.append('total', orderData.total.toString());
    formData.append('currency', orderData.currency);
    
    if (orderData.notes) {
      formData.append('notes', orderData.notes);
    }

    // Agregar archivo de comprobante si existe
    if (orderData.paymentInfo.comprobanteFile) {
      formData.append('comprobante', orderData.paymentInfo.comprobanteFile);
    }

    return this.http.post<OrderResponse>(this.apiUrl, formData);
  }

  // Obtener todas las órdenes del usuario por id (método original)
  getUserOrders(userId: string): Observable<UserOrdersResponse> {
    return this.http.get<UserOrdersResponse>(`${this.apiUrl}/user/${userId}`);
  }

  // Obtener órdenes del usuario con filtros y paginación
  getUserOrdersFiltered(userId: string, filters: UserOrderFilters = {}): Observable<UserOrdersResponse> {
    let params = new HttpParams();

    // Agregar parámetros de filtros si están definidos
    if (filters.page !== undefined) params = params.set('page', filters.page.toString());
    if (filters.limit !== undefined) params = params.set('limit', filters.limit.toString());
    if (filters.search) params = params.set('search', filters.search);
    if (filters.status) params = params.set('status', filters.status);
    if (filters.paymentStatus) params = params.set('paymentStatus', filters.paymentStatus);
    if (filters.month !== undefined) params = params.set('month', filters.month.toString());
    if (filters.year !== undefined) params = params.set('year', filters.year.toString());
    if (filters.dateFrom) params = params.set('dateFrom', filters.dateFrom);
    if (filters.dateTo) params = params.set('dateTo', filters.dateTo);

    return this.http.get<UserOrdersResponse>(`${this.apiUrl}/user/${userId}`, { params });
  }

  // Obtener una orden específica
  getOrder(orderId: string): Observable<OrderResponse> {
    return this.http.get<OrderResponse>(`${this.apiUrl}/${orderId}`);
  }

  // Obtener órdenes con paginación (para admin)
  getOrdersPaginated(
    page: number = 1,
    limit: number = 20,
    search?: string,
    status?: OrderStatus,
    paymentValidationStatus?: PaymentValidationStatus
  ): Observable<PaginatedOrdersResponse> {
    let params = new URLSearchParams();
    params.set('page', page.toString());
    params.set('limit', limit.toString());
    
    if (search) params.set('search', search);
    if (status) params.set('status', status);
    if (paymentValidationStatus) params.set('paymentValidationStatus', paymentValidationStatus);

    return this.http.get<PaginatedOrdersResponse>(`${this.apiUrl}?${params.toString()}`);
  }

  // Actualizar estado de una orden (para admin)
  updateOrderStatus(orderId: string, status: OrderStatus): Observable<OrderResponse> {
    return this.http.put<OrderResponse>(`${this.apiUrl}/${orderId}/status`, { status });
  }

  // Actualizar estado de validación de pago de una orden (para admin)
  updatePaymentValidationStatus(orderId: string, paymentValidationStatus: PaymentValidationStatus): Observable<OrderResponse> {
    return this.http.put<OrderResponse>(`${this.apiUrl}/${orderId}/payment-status`, { paymentStatus: paymentValidationStatus });
  }

  // Actualizar estado de pago de una orden (para admin) - método legacy
  updatePaymentStatus(orderId: string, paymentStatus: string): Observable<OrderResponse> {
    return this.http.put<OrderResponse>(`${this.apiUrl}/${orderId}/payment-status`, { paymentStatus });
  }

  // Cancelar una orden
  cancelOrder(orderId: string): Observable<OrderResponse> {
    return this.http.put<OrderResponse>(`${this.apiUrl}/${orderId}/cancel`, {});
  }

  // Obtener estadísticas de órdenes (para admin)
  getOrderStats(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/stats`);
  }
} 