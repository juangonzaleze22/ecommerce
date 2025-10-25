import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

export interface UserAgency {
  id?: string;
  agencyId?: string;
  isDefault?: boolean;
  agency?: {
    agencia_id: number;
    estado_id: number;
    nombre: string;
    codigo: string;
    direccion: string;
    latitud: string;
    longitud: string;
    estado: string;
  };
  // Campos alternativos para compatibilidad
  agencia_id?: number;
  estado_id?: number;
  nombre?: string;
  codigo?: string;
  direccion?: string;
  latitud?: string;
  longitud?: string;
  estado?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AddAgencyRequest {
  agencyId: string;
  isDefault?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class UserAgencyService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  /**
   * Obtiene todas las agencias del usuario
   */
  getUserAgencies(): Observable<UserAgency[]> {
    const token = this.authService.getToken();
    console.log('Token disponible:', !!token);
    console.log('URL:', `${environment.apiUrl}/auth/shipping-agencies`);
    
    return this.http.get<any>(`${environment.apiUrl}/auth/shipping-agencies`).pipe(
      catchError((error) => {
        console.error('Error en getUserAgencies:', error);
        if (error.status === 401) {
          console.log('Error 401: Token inválido o expirado');
          return throwError(() => new Error('No autorizado. Por favor, inicia sesión nuevamente.'));
        }
        return throwError(() => error);
      })
    );
  }

  /**
   * Agrega una nueva agencia al usuario
   */
  addUserAgency(data: AddAgencyRequest): Observable<UserAgency> {
    return this.http.post<UserAgency>(`${environment.apiUrl}/auth/shipping-agencies`, data);
  }

  /**
   * Elimina una agencia del usuario
   */
  removeUserAgency(relationId: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${environment.apiUrl}/auth/shipping-agencies/${relationId}`);
  }

  /**
   * Marca una agencia como predeterminada
   */
  setDefaultAgency(relationId: string): Observable<UserAgency> {
    return this.http.put<UserAgency>(`${environment.apiUrl}/auth/shipping-agencies/${relationId}/default`, {});
  }
}
