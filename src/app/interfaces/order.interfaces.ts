export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
  subtotal: number;
  discount?: number;
}

export interface AgencyInfo {
  id: number;
  name: string;
  address: string;
  city: string;
  code: string;
  latitude: string;
  longitude: string;
}

export interface ShippingAddress {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  agencies?: AgencyInfo[];
  selectedAgencyId?: number;
}

export interface PaymentInfo {
  method: 'C2P' | 'receipt' | 'pagomovil';
  // Para C2P y pagomovil
  tipoId?: string;
  numeroId?: string;
  phone?: string;
  ammount?: number;
  code_reference?: string;
  // Para C2P específicamente
  banco?: string;
  clavePagoMovil?: string;
  // Para comprobante
  receiptMethod?: 'pagomovil' | 'binance' | 'zelle';
  comprobanteFile?: File;
  comprobanteUrl?: string;
}

export interface CreateOrderRequest {
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  paymentInfo: PaymentInfo;
  subtotal: number;
  total: number;
  currency: string;
  notes?: string;
}

// Estados de validación de pago
export type PaymentValidationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

// Estados de la orden
export type OrderStatus = 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED';

export interface Order {
  id: string;
  userId: string;
  orderItems: OrderItem[];
  shippingAddress: ShippingAddress;
  paymentInfo: PaymentInfo;
  subtotal: number;
  total: number;
  currency: string;
  status: OrderStatus; // Estados de la orden
  paymentValidationStatus: PaymentValidationStatus; // Estados de validación de pago
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  user: User;
}

interface User {
  email: string;
  id: string;
  name: string;
  profileImage: string;
  profileImageUrl: string;
  userId: string;
}

export interface OrderResponse {
  success: boolean;
  data: Order;
  message?: string;
}

export interface OrdersResponse {
  success: boolean;
  data: Order[];
  message?: string;
}

export interface PaginatedOrdersResponse {
  success: boolean;
  data: Order[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// Interfaces específicas para el GET de órdenes del usuario
export interface UserOrderProduct {
  id: string;
  name: string;
  price: string;
  oldPrice?: string;
  discount?: number;
  images: string[];
}

export interface UserOrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  price: string;
  selectedSize?: string;
  selectedColor?: string;
  selectedShoeSize?: string;
  productName: string;
  productImage?: string;
  product: UserOrderProduct;
}

export interface UserOrder {
  id: string;
  userId: string;
  subtotal: string;
  total: string;
  currency: string;
  status: OrderStatus;
  paymentMethod: string;
  paymentStatus: PaymentValidationStatus;
  comprobanteFile?: string;
  notes?: string;
  shippingAddress: ShippingAddress;
  paymentInfo: PaymentInfo;
  agencyId?: string;
  createdAt: string;
  updatedAt: string;
  orderItems: UserOrderItem[];
}

export interface UserOrdersResponse {
  success: boolean;
  data: UserOrder[];
  message?: string;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
} 