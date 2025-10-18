import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError } from 'rxjs';
import { environment } from '../../environments/environment';
import { 
  Product, 
  CreateProductRequest, 
  UpdateProductRequest,
  ProductsResponse, 
  ProductResponse, 
  PaginatedProductsResponse 
} from '../interfaces/product.interfaces';
import { Category } from '../interfaces/category.interfaces';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = `${environment.apiUrl}/products`;

  constructor(private http: HttpClient) { }

  // Obtener todos los productos
  getProducts(): Observable<ProductsResponse> {
    return this.http.get<ProductsResponse>(this.apiUrl);
  }

  // Obtener productos con paginación, filtros y búsqueda
  getProductsPaginated(params: {
    page?: number;
    limit?: number;
    category?: string;
    search?: string;
    inStock?: boolean;
    sortPrice?: string;
    active?: boolean;
    brand?: string;
    discount?: boolean;
  } = {}): Observable<PaginatedProductsResponse> {
    let httpParams = new HttpParams();

    // Parámetros de paginación
    if (params.page) {
      httpParams = httpParams.set('page', params.page.toString());
    }
    if (params.limit) {
      httpParams = httpParams.set('limit', params.limit.toString());
    }

    // Filtros
    if (params.category) {
      httpParams = httpParams.set('category', params.category);
    }
    if (params.search) {
      httpParams = httpParams.set('search', params.search);
    }
    if (params.brand) {
      httpParams = httpParams.set('brand', params.brand);
    }
    if (params.inStock !== undefined) {
      httpParams = httpParams.set('inStock', params.inStock.toString());
    }
    if (params.sortPrice) {
      httpParams = httpParams.set('sortPrice', params.sortPrice);
    }
    if (params.active !== undefined) {
      httpParams = httpParams.set('active', params.active.toString());
    }
    if (params.discount !== undefined) {
      httpParams = httpParams.set('onSale', params.discount.toString());
    }

    return this.http.get<PaginatedProductsResponse>(`${this.apiUrl}`, { params: httpParams });
  }

  // Método de respaldo para cuando el backend no soporta paginación
  getProductsBasic(): Observable<ProductsResponse> {
    return this.http.get<ProductsResponse>(this.apiUrl);
  }

  // Obtener un producto por ID
  getProduct(id: string): Observable<ProductResponse> {
    return this.http.get<ProductResponse>(`${this.apiUrl}/${id}`);
  }

  // Crear un nuevo producto
  createProduct(productData: CreateProductRequest, images?: File[]): Observable<ProductResponse> {
    const formData = new FormData();
    
    // Agregar datos del producto
    formData.append('name', productData.name);
    formData.append('description', productData.description);
    formData.append('price', productData.price.toString());
    formData.append('stock', productData.stock.toString());
    formData.append('categoryId', productData.categoryId);
    
    // Agregar marca si existe
    if (productData.brandId) {
      formData.append('brandId', productData.brandId);
    }
    
    if (productData.discount !== undefined) {
      formData.append('discount', productData.discount.toString());
    }
    
    if (productData.sizes && productData.sizes.length > 0) {
      formData.append('sizes', JSON.stringify(productData.sizes));
    }
    
    if (productData.colors && productData.colors.length > 0) {
      formData.append('colors', JSON.stringify(productData.colors));
    }
    
    if (productData.shoeSizes && productData.shoeSizes.length > 0) {
      formData.append('shoeSizes', JSON.stringify(productData.shoeSizes));
    }
    
    if (productData.isActive !== undefined) {
      formData.append('isActive', productData.isActive.toString());
    }
    
    // Agregar imágenes si existen
    if (images && images.length > 0) {
      images.forEach((image, index) => {
        formData.append('images', image);
      });
    }

    console.log('FormData creado para crear producto:');
    for (let [key, value] of formData.entries()) {
      console.log(`${key}:`, value);
    }

    return this.http.post<ProductResponse>(this.apiUrl, formData);
  }

  // Actualizar un producto
  updateProduct(id: string, productData: UpdateProductRequest, images?: File[]): Observable<ProductResponse> {
    const formData = new FormData();
    
    // Agregar datos del producto
    Object.keys(productData).forEach(key => {
      const value = productData[key as keyof UpdateProductRequest];
      if (value !== undefined) {
        if (Array.isArray(value)) {
          formData.append(key, JSON.stringify(value));
        } else {
          formData.append(key, value.toString());
        }
      }
    });
    
    // Agregar imágenes si existen
    if (images && images.length > 0) {
      images.forEach((image, index) => {
        formData.append('images', image);
      });
    }

    console.log('FormData creado para actualizar producto:');
    for (let [key, value] of formData.entries()) {
      console.log(`${key}:`, value);
    }

    return this.http.put<ProductResponse>(`${this.apiUrl}/${id}`, formData);
  }

  // Eliminar un producto
  deleteProduct(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.apiUrl}/${id}`);
  }

  // Buscar productos
  searchProducts(query: string): Observable<ProductsResponse> {
    return this.http.get<ProductsResponse>(`${this.apiUrl}/search?q=${query}`);
  }

  // Buscar productos para autocomplete (endpoint específico)
  searchProductsAutocomplete(
    query: string, 
    page: number = 1, 
    limit: number = 10
  ): Observable<PaginatedProductsResponse> {
    let params = new HttpParams()
      .set('q', query)
      .set('page', page.toString())
      .set('limit', limit.toString());

    return this.http.get<PaginatedProductsResponse>(`${this.apiUrl}/search`, { params });
  }

  // Filtrar productos por categoría
  getProductsByCategory(category: string): Observable<ProductsResponse> {
    return this.http.get<ProductsResponse>(`${this.apiUrl}/category/${category}`);
  }

  // Obtener productos más recientes
  getRecentProducts(): Observable<ProductsResponse> {
    return this.http.get<ProductsResponse>(`${this.apiUrl}?sortBy=recent`);
  }

  // Obtener productos en oferta
  getSaleProducts(): Observable<ProductsResponse> {
    return this.http.get<ProductsResponse>(`${this.apiUrl}?onSale=true`);
  }

  // Obtener productos con descuento
  getDiscountProducts(): Observable<ProductsResponse> {
    return this.http.get<ProductsResponse>(`${this.apiUrl}?onDiscount=true`);
  }

  // Obtener productos relacionados
  getRelatedProducts(id: string) {
    return this.http.get<ProductsResponse>(`${this.apiUrl}/related/${id}`);
  }

  // Helper method para obtener el nombre de la categoría
  getCategoryName(product: Product): string {
    if (typeof product.category === 'string') {
      return product.category; // Es un ID, no tenemos el nombre
    } else if (product.category && typeof product.category === 'object') {
      return product.category.name || '';
    } else {
      return '';
    }
  }

  // Helper method para obtener el ID de la categoría
  getCategoryId(product: Product): string {
    if (typeof product.category === 'string') {
      return product.category;
    } else if (product.category && typeof product.category === 'object') {
      return product.category.id || '';
    } else {
      return '';
    }
  }

  // Cambiar estado activo/inactivo de un producto
  toggleProductStatus(id: string): Observable<ProductResponse> {
    // Usar PUT directamente ya que algunos servidores no soportan PATCH
    console.log('Calling toggle endpoint:', `${this.apiUrl}/${id}/toggle-status`);
    return this.http.put<ProductResponse>(`${this.apiUrl}/${id}/toggle-status`, {});
  }
} 