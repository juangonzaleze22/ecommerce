import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError } from 'rxjs';
import { environment } from '../../environments/environment';
import { 
  Brand, 
  CreateBrandRequest, 
  UpdateBrandRequest,
  BrandsResponse, 
  BrandResponse,
  PaginatedBrandsResponse
} from '../interfaces/brand.interfaces';

@Injectable({
  providedIn: 'root'
})
export class BrandService {
  private apiUrl = `${environment.apiUrl}/brands`;

  constructor(private http: HttpClient) { }

  // Obtener todas las marcas
  getBrands(): Observable<BrandsResponse> {
    return this.http.get<BrandsResponse>(this.apiUrl);
  }

  // Obtener marcas con paginación y filtros
  getBrandsPaginated(
    page: number = 1,
    limit: number = 20,
    active?: boolean,
    sortBy: string = 'name',
    sort: string = 'asc',
    search?: string
  ): Observable<PaginatedBrandsResponse> {
    let params = new HttpParams();
    if (page) params = params.set('page', page.toString());
    if (limit) params = params.set('limit', limit.toString());
    if (active !== undefined) params = params.set('active', String(active));
    if (sortBy) params = params.set('sortBy', sortBy);
    if (sort) params = params.set('sort', sort);
    if (search) params = params.set('search', search);

    return this.http.get<PaginatedBrandsResponse>(this.apiUrl, { params });
  }

  // Obtener una marca por ID
  getBrand(id: string): Observable<BrandResponse> {
    return this.http.get<BrandResponse>(`${this.apiUrl}/${id}`);
  }

  // Crear una nueva marca
  createBrand(brandData: CreateBrandRequest): Observable<BrandResponse> {
    return this.http.post<BrandResponse>(this.apiUrl, brandData);
  }

  // Actualizar una marca
  updateBrand(id: string, brandData: UpdateBrandRequest): Observable<BrandResponse> {
    return this.http.put<BrandResponse>(`${this.apiUrl}/${id}`, brandData);
  }

  // Eliminar una marca
  deleteBrand(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.apiUrl}/${id}`);
  }

  // Obtener marcas activas
  getActiveBrands(): Observable<BrandsResponse> {
    return this.http.get<BrandsResponse>(`${this.apiUrl}/active`);
  }

  // Cambiar estado activo/inactivo de una marca
  toggleBrandStatus(id: string): Observable<BrandResponse> {
    // Usar PUT directamente ya que algunos servidores no soportan PATCH
    console.log('Calling toggle endpoint:', `${this.apiUrl}/${id}/toggle-status`);
    return this.http.put<BrandResponse>(`${this.apiUrl}/${id}/toggle-status`, {});
  }
} 