import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable, BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { objectToFormData } from '../utils';
import { ShippingAgency } from '../interfaces/shipping';
import { CartService } from './cart.service';
import { NotificationService } from './notification.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();
  
  private userUpdatedSubject = new BehaviorSubject<void>(undefined);
  public userUpdated$ = this.userUpdatedSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) { 
    // Solo inicializar en el navegador para evitar problemas con SSR
    if (this.isBrowser) {
      const initialAuthState = this.isAuthenticated();
      this.isAuthenticatedSubject.next(initialAuthState);
    }
  }

  private updateAuthState() {
    if (this.isBrowser) {
      const isAuth = this.isAuthenticated();
      this.isAuthenticatedSubject.next(isAuth);
    }
  }

  setToken(token: string) {
    if (this.isBrowser) {
      localStorage.setItem('token', token);
      this.updateAuthState();
    }
  }

  getToken(): string | null {
    if (this.isBrowser) {
      try {
        const token = localStorage.getItem('token');
        
        if (token && token !== 'null' && token !== 'undefined' && token.trim() !== '') {
          
          return token;
        } else {
          return null;
        }
      } catch (error) {
        return null;
      }
    } else {
      }
    return null;
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    return !!token;
  }

  logout() {
    if (this.isBrowser) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      const cartService = inject(CartService);
      cartService.clearCart();
      
      this.updateAuthState();
    }
  }

  setSession(token: string, user: any) {
    if (this.isBrowser) {
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      this.updateAuthState();
    }
  }

  handleLoginResponse(res: any) {
    if (res && res.token && res.user) {
      this.setSession(res.token, res.user);
    } else {
      
    }
  }

  getUser() {
    if (this.isBrowser) {
      try {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
      } catch (error) {
        console.error('Error parsing user from localStorage:', error);
        return null;
      }
    }
    return null;
  }

  getRole(): string | null {
    const user = this.getUser();
    return user?.role || null;
  }

  isAdmin(): boolean {
    return this.getRole() === 'ADMIN';
  }

  redirectAfterLogin(router: Router) {
    if (this.isAdmin()) {
      this.router.navigate(['/dashboard']);
    } else {
      this.router.navigate(['/']);
    }
  }

  isTokenExpired(): boolean {
    const token = this.getToken();
    if (!token) return true;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      
      return payload.exp < currentTime;
    } catch (error) {
      return true;
    }
  }

  refreshToken(): Observable<any> {
    return this.http.post(`${environment.apiUrl}/auth/refresh`, {});
  }

  clearExpiredToken() {
    if (this.isTokenExpired()) {
      this.logout();
    }
  }

  login(email: string, password: string): Observable<any> {
    return this.http.post(`${environment.apiUrl}/auth/login`, { email, password });
  }

  loginWithGoogle(): Observable<any> {
    return this.http.get(`${environment.apiUrl}/auth/google`);
  }

  loginWithFacebook(): Observable<any> {
    return this.http.get(`${environment.apiUrl}/auth/facebook`);
  }

  register(data: { name: string; email: string; password: string; phone: string; profileImage?: File | null; shippingAgencies?: Array<ShippingAgency> }): Observable<any> {  
    const formData = data;
    return this.http.post(`${environment.apiUrl}/auth/register`, formData);
  }

  updateProfile(data: { name: string; phone: string; profileImage?: File | null }): Observable<any> {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('phone', data.phone);

    if (data.profileImage) {
      formData.append('profileImage', data.profileImage);
    }

    return this.http.put(`${environment.apiUrl}/auth/profile`, formData);
  }

  // Método para notificar que el usuario se actualizó
  notifyUserUpdated() {
    this.userUpdatedSubject.next();
  }
} 