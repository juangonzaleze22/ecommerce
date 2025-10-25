import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

// Declarar Leaflet para TypeScript
declare var L: any;

@Injectable({
  providedIn: 'root'
})
export class MapService {
  private L: any = null;
  private mapInitialized = false;
  private isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    console.log('MapService constructor ejecutado, isBrowser:', this.isBrowser);
    
    if (this.isBrowser) {
      this.loadLeafletScript();
    }
  }

  /**
   * Cargar Leaflet dinámicamente desde CDN
   */
  private loadLeafletScript(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.isBrowser) {
        reject(new Error('No se puede cargar Leaflet en el servidor'));
        return;
      }

      if (typeof (window as any).L !== 'undefined') {
        this.L = (window as any).L;
        this.mapInitialized = true;
        resolve();
        return;
      }

      // Cargar Leaflet CSS si no existe
      if (!document.querySelector('link[href*="leaflet"]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }

      // Cargar Leaflet JS si no existe
      const existingScript = document.getElementById('leaflet-js') as HTMLScriptElement | null;
      if (existingScript) {
        this.L = (window as any).L;
        this.mapInitialized = true;
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.id = 'leaflet-js';
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = () => {
        this.L = (window as any).L;
        this.mapInitialized = true;
        resolve();
      };
      script.onerror = () => {
        reject(new Error('Error al cargar Leaflet'));
      };
      document.head.appendChild(script);
    });
  }

  /**
   * Esperar a que Leaflet esté disponible
   */
  async waitForLeaflet(): Promise<void> {
    console.log('waitForLeaflet llamado, mapInitialized:', this.mapInitialized, 'L disponible:', !!this.L);
    
    if (!this.isBrowser) {
      throw new Error('Leaflet no está disponible en el servidor');
    }
    
    if (this.mapInitialized && this.L) {
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      const checkLeaflet = () => {
        if (this.mapInitialized && this.L) {
          console.log('Leaflet está disponible');
          resolve();
        } else {
          setTimeout(checkLeaflet, 100);
        }
      };
      checkLeaflet();
    });
  }

  /**
   * Crear icono personalizado de MRW
   */
  createMRWIcon(): any {
    if (!this.L) {
      throw new Error('Leaflet no está disponible');
    }

    return this.L.icon({
      iconUrl: '/mrw-pin.png',
      iconSize: [60, 60], // Tamaño del icono
      iconAnchor: [26, 40], // Punto de anclaje (centro del icono)
      popupAnchor: [0, -40], // Posición del popup relativa al icono
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      shadowSize: [41, 41],
      shadowAnchor: [12, 41]
    });
  }

  /**
   * Crear mapa con configuración estándar
   */
  createMap(container: string | HTMLElement, options: MapOptions = {}): any {
    if (!this.L) {
      throw new Error('Leaflet no está disponible');
    }

    const defaultOptions = {
      center: [9.0437, -69.7489], // Guanare, Venezuela por defecto
      zoom: 15,
      zoomControl: true,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      touchZoom: true,
      boxZoom: false,
      keyboard: false,
      dragging: true
    };

    const mapOptions = { ...defaultOptions, ...options };

    const map = this.L.map(container, mapOptions);

    // Agregar capa de tiles
    this.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map);

    return map;
  }

  /**
   * Crear marcador con icono MRW
   */
  createMRWMarker(map: any, lat: number, lng: number, popupContent?: string): any {
    if (!this.L) {
      throw new Error('Leaflet no está disponible');
    }

    const icon = this.createMRWIcon();
    const marker = this.L.marker([lat, lng], { icon }).addTo(map);

    if (popupContent) {
      marker.bindPopup(popupContent);
    }

    return marker;
  }

  /**
   * Crear popup HTML para agencia MRW
   */
  createAgencyPopup(agency: any): string {
    return `
      <div class="p-3 min-w-[200px]">
        <div class="flex items-center gap-2 mb-2">
          <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
            </svg>
          </div>
          <h4 class="font-bold text-gray-900 text-sm">${agency.name || agency.nombre}</h4>
        </div>
        <div class="space-y-1">
          <p class="text-xs text-gray-600 leading-relaxed">${agency.address || agency.direccion}</p>
          <p class="text-xs text-gray-500">${agency.city || agency.estado}</p>
          <div class="flex items-center gap-1 mt-2">
            <span class="text-xs text-blue-600 font-medium">Código:</span>
            <span class="text-xs text-blue-600 font-mono bg-blue-50 px-2 py-1 rounded">${agency.code || agency.codigo}</span>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Validar coordenadas
   */
  isValidLatLng(lat: number, lng: number): boolean {
    return !isNaN(lat) && !isNaN(lng) && 
           lat >= -90 && lat <= 90 && 
           lng >= -180 && lng <= 180;
  }

  /**
   * Obtener instancia de Leaflet
   */
  getLeaflet(): any {
    return this.L;
  }

  /**
   * Verificar si Leaflet está disponible
   */
  isLeafletAvailable(): boolean {
    return this.mapInitialized && !!this.L;
  }
}

export interface MapOptions {
  center?: [number, number];
  zoom?: number;
  zoomControl?: boolean;
  scrollWheelZoom?: boolean;
  doubleClickZoom?: boolean;
  touchZoom?: boolean;
  boxZoom?: boolean;
  keyboard?: boolean;
  dragging?: boolean;
}

export interface AgencyData {
  id?: string | number;
  agencia_id?: number;
  name?: string;
  nombre?: string;
  address?: string;
  direccion?: string;
  city?: string;
  estado?: string;
  code?: string;
  codigo?: string;
  latitude?: number;
  longitude?: number;
  latitud?: string | number;
  longitud?: string | number;
}
