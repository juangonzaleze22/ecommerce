import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-test-interceptor',
  standalone: true,
  template: `
    <div class="p-4">
      <h2 class="text-xl font-bold mb-4">Test Interceptor</h2>
      
      <div class="mb-4">
        <p><strong>Token actual:</strong> {{ currentToken || 'No hay token' }}</p>
        <p><strong>Usuario autenticado:</strong> {{ isAuthenticated ? 'Sí' : 'No' }}</p>
      </div>

      <div class="space-y-2">
        <button 
          (click)="testGetRequest()" 
          class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
          Test GET Request
        </button>
        
        <button 
          (click)="testPostRequest()" 
          class="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600">
          Test POST Request
        </button>
        
        <button 
          (click)="setTestToken()" 
          class="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600">
          Set Test Token
        </button>
        
        <button 
          (click)="clearToken()" 
          class="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600">
          Clear Token
        </button>
      </div>

      <div class="mt-4">
        <h3 class="font-bold">Logs:</h3>
        <pre class="bg-gray-100 p-2 rounded text-sm">{{ logs }}</pre>
      </div>
    </div>
  `
})
export class TestInterceptorComponent {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  
  currentToken: string | null = null;
  isAuthenticated = false;
  logs = '';

  constructor() {
    this.updateTokenInfo();
  }

  updateTokenInfo() {
    this.currentToken = this.authService.getToken();
    this.isAuthenticated = this.authService.isAuthenticated();
    this.addLog(`Token actualizado: ${this.currentToken ? 'Existe' : 'No existe'}`);
  }

  setTestToken() {
    const testToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';
    this.authService.setToken(testToken);
    this.updateTokenInfo();
    this.addLog('Token de prueba establecido');
  }

  clearToken() {
    this.authService.logout();
    this.updateTokenInfo();
    this.addLog('Token eliminado');
  }

  testGetRequest() {
    this.addLog('Enviando GET request...');
    this.http.get(`${environment.apiUrl}/test`).subscribe({
      next: (response) => {
        this.addLog('GET request exitoso');
      },
      error: (error) => {
        this.addLog(`GET request error: ${error.status} - ${error.message}`);
      }
    });
  }

  testPostRequest() {
    this.addLog('Enviando POST request...');
    this.http.post(`${environment.apiUrl}/test`, { test: 'data' }).subscribe({
      next: (response) => {
        this.addLog('POST request exitoso');
      },
      error: (error) => {
        this.addLog(`POST request error: ${error.status} - ${error.message}`);
      }
    });
  }

  private addLog(message: string) {
    const timestamp = new Date().toLocaleTimeString();
    this.logs = `[${timestamp}] ${message}\n${this.logs}`;
  }
} 