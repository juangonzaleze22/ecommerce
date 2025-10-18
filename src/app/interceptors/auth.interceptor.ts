import {
  HttpRequest,
  HttpHandlerFn,
  HttpEvent,
  HttpInterceptorFn
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { inject } from '@angular/core';
import { timeout, catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (
  request: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  
  try {
    const authService = inject(AuthService);
    const token = authService.getToken();
    
    let authRequest = request;
    
    if (token) {
      authRequest = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    } else {
    }
    
    
    // Agregar timeout global de 15 segundos
    return next(authRequest).pipe(
      timeout(15000), // 15 segundos
      catchError((error) => {
        if (error.name === 'TimeoutError') {
          return throwError(() => new Error('La petición tardó demasiado. Intenta de nuevo.'));
        }
        return throwError(() => error);
      })
    );
    
  } catch (error) {
    console.error('Error en interceptor de autenticación:', error);
    return next(request);
  }
}; 