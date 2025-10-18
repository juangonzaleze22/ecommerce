import { Category } from './category.interfaces';
import { Brand } from './brand.interfaces';

export interface Product {
  id?: string;
  name: string;
  description: string;
  price: number;
  oldPrice?: number; // Precio original antes de descuento
  stock: number;
  category: string | Category; // Puede ser un ID (string) o un objeto populado
  brand?: string | Brand; // Puede ser un ID (string) o un objeto populado
  images?: string[];
  sizes?: string[];
  colors?: string[];
  shoeSizes?: string[];
  discount?: number;
  inStock?: boolean;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CreateProductRequest {
  name: string;
  description: string;
  price: number;
  stock: number;
  categoryId: string; // Para crear, siempre es un string (ID de categoría)
  brandId?: string; // Para crear, siempre es un string (ID de marca)
  images?: string[];
  sizes?: string[];
  colors?: string[];
  shoeSizes?: string[];
  discount?: number;
  isActive?: boolean;
}

export interface UpdateProductRequest extends Partial<CreateProductRequest> {}

export interface ProductResponse {
  success: boolean;
  data: Product;
}

export interface ProductsResponse {
  success: boolean;
  data: Product[];
}

export interface PaginatedProductsResponse {
  success: boolean;
  data: Product[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
} 