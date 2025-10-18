import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError } from 'rxjs';
import { environment } from '../../environments/environment';
import { 
  Category, 
  CreateCategoryRequest, 
  UpdateCategoryRequest,
  CategoriesResponse, 
  CategoryResponse,
  PaginatedCategoriesResponse
} from '../interfaces/category.interfaces';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private apiUrl = `${environment.apiUrl}/categories`;

  constructor(private http: HttpClient) { }

  // Obtener todas las categorías
  getCategories(): Observable<CategoriesResponse> {
    return this.http.get<CategoriesResponse>(this.apiUrl);
  }

  // Obtener categorías con paginación y filtros
  getCategoriesPaginated(
    page: number = 1,
    limit: number = 20,
    active?: boolean,
    sortBy: string = 'name',
    sort: string = 'asc',
    search?: string
  ): Observable<PaginatedCategoriesResponse> {
    let params = new HttpParams();
    if (page) params = params.set('page', page.toString());
    if (limit) params = params.set('limit', limit.toString());
    if (active !== undefined) params = params.set('active', String(active));
    if (sortBy) params = params.set('sortBy', sortBy);
    if (sort) params = params.set('sort', sort);
    if (search) params = params.set('search', search);

    return this.http.get<PaginatedCategoriesResponse>(this.apiUrl, { params });
  }

  // Obtener una categoría por ID
  getCategory(id: string): Observable<CategoryResponse> {
    return this.http.get<CategoryResponse>(`${this.apiUrl}/${id}`);
  }

  // Crear una nueva categoría
  createCategory(categoryData: CreateCategoryRequest): Observable<CategoryResponse> {
    return this.http.post<CategoryResponse>(this.apiUrl, categoryData);
  }

  // Actualizar una categoría
  updateCategory(id: string, categoryData: UpdateCategoryRequest): Observable<CategoryResponse> {
    return this.http.put<CategoryResponse>(`${this.apiUrl}/${id}`, categoryData);
  }

  // Eliminar una categoría
  deleteCategory(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.apiUrl}/${id}`);
  }

  // Obtener categorías activas
  getActiveCategories(): Observable<CategoriesResponse> {
    return this.http.get<CategoriesResponse>(`${this.apiUrl}/active`);
  }

  // Cambiar estado activo/inactivo de una categoría
  toggleCategoryStatus(id: string): Observable<CategoryResponse> {
    return this.http.put<CategoryResponse>(`${this.apiUrl}/${id}/toggle-status`, {});
  }
} 