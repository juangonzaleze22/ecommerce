import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, OnChanges, SimpleChanges, ViewChild, ElementRef, AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Agency, AgencyService } from '../../services/agency.service';
// Importación dinámica de Leaflet para evitar problemas en SSR
type LeafletModule = any;
import { ButtonComponent } from '../button/button.component';
import { DialogModule } from 'primeng/dialog';

@Component({
  selector: 'app-agency-selector-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonComponent, DialogModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p-dialog 
      [(visible)]="isOpen" 
      (onHide)="closeModal()"
      [modal]="true"
      [closable]="true"
      header="Seleccionar Agencias de Envío"
      [style]="{ width: '1100px', maxWidth: '90vw' }"
      [contentStyle]="{ padding: '0' }"
      [dismissableMask]="true"
    >
      <div class="flex-1 overflow-hidden flex flex-col" style="height: 70vh; max-height: calc(90vh - 140px)">
            <!-- Search and Filters -->
            <div class="p-4 lg:p-6 border-b bg-gray-50">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">
                    Buscar agencia
                  </label>
                  <input
                    type="text"
                    [(ngModel)]="searchTerm"
                    (input)="filterAgencies()"
                    placeholder="Nombre, dirección o estado..."
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">
                    Filtrar por estado
                  </label>
                  <select
                    [(ngModel)]="selectedStateFilter"
                    (change)="onStateFilterChange()"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Todos los estados</option>
                    @for (state of states; track state.id) {
                      <option [value]="state.id">{{ state.name }}</option>
                    }
                  </select>
                </div>
              </div>
            </div>

            <!-- Selected Agencies Counter -->
            @if (selectedAgencies.length > 0) {
              <div class="px-6 py-3 bg-blue-50 border-b">
                <p class="text-sm text-blue-700">
                  <span class="font-medium">{{ selectedAgencies.length }}</span> 
                  {{ selectedAgencies.length === 1 ? 'agencia seleccionada' : 'agencias seleccionadas' }}
                </p>
              </div>
            }

            <!-- Split content: list + map -->
            <div class="flex-1 overflow-hidden flex flex-col lg:flex-row">
              <!-- Agencies List -->
              <div class="flex-1 overflow-y-auto p-4 lg:p-6 min-h-[240px]">
                @if (loading) {
                  <div class="flex justify-center items-center h-32">
                    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                } @else if (filteredAgencies.length === 0) {
                  <div class="text-center py-8">
                    <svg class="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                    </svg>
                    <p class="text-gray-500">No se encontraron agencias</p>
                    @if (searchTerm || selectedStateFilter) {
                      <button 
                        (click)="clearFilters()"
                        class="mt-2 text-blue-600 hover:text-blue-700 text-sm"
                      >
                        Limpiar filtros
                      </button>
                    }
                  </div>
                } @else {
                  <div class="grid grid-cols-1 gap-4">
                    @for (agency of filteredAgencies; track agency.agencia_id) {
                      <div class="group relative bg-white border border-gray-200 rounded-xl p-4 md:p-5 hover:shadow-lg hover:border-blue-300 transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
                           [class.bg-gradient-to-r]="isSelected(agency.agencia_id)"
                           [class.from-blue-50]="isSelected(agency.agencia_id)"
                           [class.to-indigo-50]="isSelected(agency.agencia_id)"
                           [class.border-blue-400]="isSelected(agency.agencia_id)"
                           [class.shadow-lg]="isSelected(agency.agencia_id)"
                           (click)="toggleAgency(agency)">
                        
                        <!-- Indicador de selección -->
                        <div class="absolute top-3 right-3">
                          <div class="w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200"
                               [class.bg-blue-600]="isSelected(agency.agencia_id)"
                               [class.border-blue-600]="isSelected(agency.agencia_id)"
                               [class.bg-white]="!isSelected(agency.agencia_id)"
                               [class.border-gray-300]="!isSelected(agency.agencia_id)">
                            @if (isSelected(agency.agencia_id)) {
                              <svg class="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                              </svg>
                            }
                          </div>
                        </div>

                        <!-- Header con icono y nombre -->
                        <div class="flex items-start space-x-4 mb-3">
                          <div class="flex-shrink-0">
                            <div class="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                              <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                              </svg>
                            </div>
                          </div>
                          <div class="flex-1 min-w-0">
                            <h3 class="text-md font-semibold text-gray-900 group-hover:text-blue-700 transition-colors duration-200 truncate">
                              {{ agency.nombre }}
                            </h3>
                            <div class="flex items-center mt-1">
                              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                {{ agency.estado }}
                              </span>
                            </div>
                          </div>
                        </div>

                        <!-- Información de la agencia -->
                        <div class="space-y-2">
                          <div class="flex items-start space-x-2">
                            <svg class="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                            </svg>
                            <p class="text-xs text-gray-600 leading-relaxed">
                              {{ agency.direccion }}
                            </p>
                          </div>
                          
                          <div class="flex items-center space-x-2">
                            <svg class="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
                            </svg>
                            <span class="text-xs text-gray-500 font-mono bg-gray-100 px-2 py-1 rounded">
                              {{ agency.codigo }}
                            </span>
                          </div>
                        </div>

                        <!-- Efecto de selección -->
                        @if (isSelected(agency.agencia_id)) {
                          <div class="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-indigo-500/5 rounded-xl pointer-events-none"></div>
                        }
                      </div>
                    }
                  </div>
                }
              </div>

              <!-- Map (solo en cliente) - Responsive -->
              @if (isBrowser) {
                <div class="lg:w-1/2 border-t lg:border-t-0 lg:border-l bg-white flex flex-col hidden sm:flex" 
                     style="min-height: 300px; max-height: 400px;">
                  <div class="flex-1 relative" style="min-height: 300px; max-height: 400px;">
                    <div #mapContainer class="w-full h-full"></div> 
                  </div>
                  <div class="px-4 py-2 text-xs text-gray-500 border-t bg-gray-50">
                    Se muestran pines solo de las agencias seleccionadas.
                  </div>
                </div>
              }
            </div>
      </div>

      <!-- Footer -->
      <div class="flex items-center justify-between p-6 border-t bg-gray-50">
        <div class="text-sm text-gray-600">
          {{ filteredAgencies.length }} agencias disponibles
        </div>
        <div class="flex space-x-3">
          <app-button 
            color="secondary" 
            (click)="closeModal()"
          >
            Cancelar
          </app-button>
          <app-button 
            color="primary" 
            (click)="confirmSelection()"
            [disabled]="selectedAgencies.length === 0"
          >
            Confirmar Selección ({{ selectedAgencies.length }})
          </app-button>
        </div>
      </div>
    </p-dialog>
  `,
  host: { ngSkipHydration: 'true' },
  styles: [
    `:host ::ng-deep .leaflet-container { width: 100%; height: 100%; }`
  ]
})
export class AgencySelectorModalComponent implements OnInit, OnDestroy, OnChanges, AfterViewInit {
  @Input() isOpen = false;
  @Input() initialSelectedAgencies: Agency[] = [];
  @Output() close = new EventEmitter<void>();
  @Output() agenciesSelected = new EventEmitter<Agency[]>();
  @ViewChild('mapContainer') mapContainer?: ElementRef<HTMLDivElement>;

  agencies: Agency[] = [];
  filteredAgencies: Agency[] = [];
  selectedAgencies: Agency[] = [];
  states: {id: number, name: string}[] = [];
  
  searchTerm = '';
  selectedStateFilter = '';
  loading = false;

  private L?: LeafletModule;
  private map?: any;
  private markersLayer?: any;

  constructor(
    private agencyService: AgencyService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadData();
    this.selectedAgencies = [...this.initialSelectedAgencies];
    // Intentar preparar mapa cuando se abra por primera vez
    if (this.isOpen) {
      setTimeout(() => this.ensureMapInitialized(), 0);
    }
  }

  get isBrowser(): boolean {
    return typeof window !== 'undefined';
  }

  ngAfterViewInit(): void {
    if (this.isOpen) {
      this.ensureMapInitialized();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isOpen']) {
      if (this.isOpen) {
        // Inicializar mapa cuando se abre el modal
        setTimeout(() => this.ensureMapInitialized(), 0);
      } else {
        // Destruir mapa al cerrar el modal para evitar referencias a contenedores removidos
        this.destroyMap();
      }
    }
    if (changes['initialSelectedAgencies'] && !changes['initialSelectedAgencies'].firstChange) {
      this.selectedAgencies = [...this.initialSelectedAgencies];
      this.refreshMarkers();
      this.fitToMarkers();
    }
  }

  ngOnDestroy(): void {
    this.destroyMap();
  }

  loadData() {
    this.loading = true;
    
    // Cargar agencias
    this.agencyService.getAgencies().subscribe(agencies => {
      this.agencies = agencies;
      this.filteredAgencies = agencies;
      this.loading = false;
    });

    // Cargar estados
    this.agencyService.getStates().subscribe(states => {
      this.states = states;
    });
  }

  filterAgencies() {
    let filtered = [...this.agencies];

    // Filtrar por término de búsqueda
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase().trim();
      filtered = filtered.filter(agency => 
        agency.nombre.toLowerCase().includes(term) ||
        agency.direccion.toLowerCase().includes(term) ||
        agency.estado.toLowerCase().includes(term) ||
        agency.codigo.toLowerCase().includes(term)
      );
    }

    // Filtrar por estado
    if (this.selectedStateFilter) {
      filtered = filtered.filter(agency => 
        agency.estado_id.toString() === this.selectedStateFilter
      );
    }

    this.filteredAgencies = filtered;
  }

  clearFilters() {
    this.searchTerm = '';
    this.selectedStateFilter = '';
    this.filterAgencies();
  }

  onStateFilterChange() {
    this.filterAgencies();
    if (!this.map) return;
    const currentZoom = this.map.getZoom?.() ?? 5;
    const stateId = this.selectedStateFilter ? Number(this.selectedStateFilter) : undefined;
    if (!stateId) return;
    const agenciesInState = this.agencies.filter(a => a.estado_id === stateId);
    const coords = agenciesInState
      .map(a => [Number(a.latitud), Number(a.longitud)] as [number, number])
      .filter(([lat, lng]) => this.isValidLatLng(lat, lng));
    if (coords.length === 0) return;
    const avgLat = coords.reduce((sum, [lat]) => sum + lat, 0) / coords.length;
    const avgLng = coords.reduce((sum, [, lng]) => sum + lng, 0) / coords.length;
    this.map.setView([avgLat, avgLng], currentZoom, { animate: true });
  }

  isSelected(agencyId: number): boolean {
    return this.selectedAgencies.some(agency => agency.agencia_id === agencyId);
  }

  toggleAgency(agency: Agency) {
    const index = this.selectedAgencies.findIndex(a => a.agencia_id === agency.agencia_id);
    
    if (index > -1) {
      // Remover si ya está seleccionada
      this.selectedAgencies.splice(index, 1);
    } else {
      // Agregar si no está seleccionada
      this.selectedAgencies.push(agency);
      // Enfocar en la agencia seleccionada con zoom cercano
      const lat = Number(agency.latitud);
      const lng = Number(agency.longitud);
      if (this.map && this.isValidLatLng(lat, lng)) {
        this.map.setView([lat, lng], 14, { animate: true });
      }
    }
    this.refreshMarkers();
    // Mantener zoom para otras interacciones
  }

  confirmSelection() {
    this.agenciesSelected.emit([...this.selectedAgencies]);
    this.closeModal();
  }

  closeModal() {
    this.close.emit();
  }

  private ensureMapInitialized(retryCount: number = 0) {
    if (this.map || !this.mapContainer?.nativeElement) {
      // Ya existe o aún no está en DOM
      if (this.map) {
        // Ajustar tamaño por si el modal cambió
        this.map.invalidateSize();
        this.refreshMarkers();
        this.fitToMarkers();
      }
      return;
    }

    // Cargar Leaflet dinámicamente desde CDN solo en cliente
    if (!this.L) {
      if (typeof window === 'undefined' || typeof document === 'undefined') return;
      const existing = document.getElementById('leaflet-js') as HTMLScriptElement | null;
      const assignAndContinue = () => {
        // @ts-ignore
        this.L = (window as any).L;
        if (this.L) this.ensureMapInitialized(retryCount);
      };
      if (existing) {
        assignAndContinue();
        return;
      }
      const script = document.createElement('script');
      script.id = 'leaflet-js';
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
      script.crossOrigin = '';
      script.async = true;
      script.onload = () => assignAndContinue();
      document.head.appendChild(script);
      return;
    }

    // Esperar a que el contenedor tenga tamaño visible (altura > 0)
    const el = this.mapContainer.nativeElement;
    const hasSize = el.offsetWidth > 0 && el.offsetHeight > 0;
    if (!hasSize) {
      if (retryCount < 10) {
        setTimeout(() => this.ensureMapInitialized(retryCount + 1), 100);
      }
      return;
    }

    // Crear iconos personalizados
    this.createCustomIcons();

    this.map = this.L.map(this.mapContainer.nativeElement, {
      center: [7.5, -66.5],
      zoom: 5,
      zoomControl: true
    });

    this.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap'
    }).addTo(this.map);

    this.markersLayer = this.L.layerGroup().addTo(this.map);
    this.refreshMarkers();
    this.fitToMarkers();
    // Asegurar tamaño correcto tras renderizar
    setTimeout(() => this.map?.invalidateSize(), 150);
  }

  private destroyMap() {
    try {
      if (this.map) {
        this.map.remove();
      }
    } finally {
      this.map = undefined;
      this.markersLayer = undefined;
      // No limpiamos this.L para no reinyectar el script innecesariamente
    }
  }

  private refreshMarkers() {
    if (!this.map || !this.markersLayer || !this.L) return;
    this.markersLayer.clearLayers();

    // Hacer el método disponible globalmente para el popup
    (window as any).removeAgencyFromMap = (agencyId: number) => this.removeAgencyFromMap(agencyId);

    for (const agency of this.selectedAgencies) {
      const lat = Number(agency.latitud);
      const lng = Number(agency.longitud);
      if (!this.isValidLatLng(lat, lng)) continue;
      
      // Usar el icono personalizado MRW
      const icon = (this as any).customIcon || undefined;
      const marker = this.L.marker([lat, lng], { icon });
      marker.bindPopup(`
        <div class="p-2">
          <div class="mb-2">
            <strong>${this.escapeHtml(agency.nombre)}</strong><br>
            <span class="text-xs text-gray-600">${this.escapeHtml(agency.estado)}</span><br>
            <span class="text-xs text-gray-500">${this.escapeHtml(agency.direccion)}</span>
          </div>
          <button 
            onclick="window.removeAgencyFromMap(${agency.agencia_id})"
            class="bg-red-500 hover:bg-red-600 text-white text-xs px-3 py-1 rounded transition-colors"
          >
            Quitar agencia
          </button>
        </div>
      `);
      marker.addTo(this.markersLayer);
    }
  }

  private fitToMarkers() {
    if (!this.map) return;
    const validCoords = this.selectedAgencies
      .map(a => [Number(a.latitud), Number(a.longitud)] as [number, number])
      .filter(([lat, lng]) => this.isValidLatLng(lat, lng));

    if (validCoords.length === 0) {
      this.map.setView([7.5, -66.5], 5);
      return;
    }
    const bounds = this.L.latLngBounds(validCoords);
    this.map.fitBounds(bounds, { padding: [20, 20] });
  }

  private isValidLatLng(lat: number, lng: number): boolean {
    return Number.isFinite(lat) && Number.isFinite(lng) && lat <= 90 && lat >= -90 && lng <= 180 && lng >= -180;
  }

  private escapeHtml(text: string): string {
    const map: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
    return text.replace(/[&<>"']/g, (m) => map[m]);
  }

  // Crear iconos personalizados para los marcadores
  createCustomIcons() {
    // Crear icono personalizado usando la imagen MRW
    const customIcon = this.L.icon({
      iconUrl: 'mrw-pin.png',
      iconSize: [60, 60], // Tamaño del icono
      iconAnchor: [26, 40], // Punto de anclaje (centro del icono)
      popupAnchor: [0, -40], // Posición del popup relativa al icono
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      shadowSize: [41, 41],
      shadowAnchor: [12, 41]
    });

    // Guardar el icono personalizado
    (this as any).customIcon = customIcon;
  }

  // Método global para ser llamado desde el popup del mapa
  removeAgencyFromMap(agencyId: number) {
    const index = this.selectedAgencies.findIndex(a => a.agencia_id === agencyId);
    if (index > -1) {
      // Remover directamente de la selección
      this.selectedAgencies.splice(index, 1);
      // Actualizar marcadores en el mapa
      this.refreshMarkers();
      // Forzar detección de cambios con OnPush
      this.cdr.detectChanges();
    }
  }
}
