export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phone: string;
  profileImage?: File | null;
  shippingAgencies?: Array<{
    agencia_id: number;
    estado_id: number;
    nombre: string;
    codigo: string;
    direccion: string;
    latitud: string;
    longitud: string;
    estado: string;
  }>;
}

export interface UserResponseData {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  profileImage?: string;
  profileImageUrl?: string;
  shippingAgencies?: Array<{
    agencia_id: number;
    estado_id: number;
    nombre: string;
    codigo: string;
    direccion: string;
    latitud: string;
    longitud: string;
    estado: string;
  }>;
  createdAt?: string;
  updatedAt?: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  token: string;
  data: UserResponseData;
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  user: UserResponseData;
  token?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data?: any;
} 