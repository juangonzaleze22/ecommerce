import { Component, OnInit, inject, ChangeDetectorRef, OnDestroy, ChangeDetectionStrategy, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { BrandService } from '../../../services/brand.service';
import { ToastService } from '../../../services/toast.service';
import { Brand } from '../../../interfaces/brand.interfaces';
import { ConfirmationModalComponent, ConfirmationModalData } from '../../../components/confirmation-modal/confirmation-modal.component';
import { PaginationComponent } from '../../../components/pagination/pagination.component';

@Component({
  selector: 'app-brands',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmationModalComponent, PaginationComponent],
  templateUrl: './brands.component.html',
  styles: [],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BrandsComponent implements OnInit, OnDestroy {
  private brandService = inject(BrandService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private ngZone = inject(NgZone);

  brands: Brand[] = [];
  loading = false;
  errorMessage: string = '';
  showDeleteModal = false;
  brandToDelete: Brand | null = null;
  deleteModalData: ConfirmationModalData = {
    title: 'Eliminar marca',
    message: '¿Estás seguro de que quieres eliminar la marca',
    entityType: 'marca',
    confirmText: 'Eliminar',
    cancelText: 'Cancelar',
    confirmColor: 'danger'
  };
  
  // Paginación y filtros
  currentPage = 1;
  itemsPerPage = 20;
  totalItems = 0;
  totalPages = 0;
  hasNextPage = false;
  hasPrevPage = false;
  
  // Filtros
  activeFilter: boolean | undefined = undefined;
  sortOrder: string = 'asc';
  sortBy: string = 'name'; // 'name' o 'active'
  searchQuery = '';

  // Debounce para búsqueda
  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  constructor() {}

  ngOnInit() {
    this.loadBrands();
    this.setupSearchDebounce();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  setupSearchDebounce() {
    this.searchSubject.pipe(
      debounceTime(300), 
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(searchTerm => {
      this.currentPage = 1;
      this.loadBrands();
    });
  }

  forceUpdate() {
    this.ngZone.run(() => {
      this.cdr.detectChanges();
    });
  }

  loadBrands() {
    this.loading = true;
    this.errorMessage = '';

    this.brandService.getBrandsPaginated(
      this.currentPage,
      this.itemsPerPage,
      this.activeFilter,
      this.sortBy,
      this.sortOrder,
      this.searchQuery || undefined
    ).subscribe({
      next: (response) => {
        if (response.success) {
          this.brands = [...response.data]; // Crear nueva referencia del array
          this.totalItems = response.pagination.total;
          this.totalPages = response.pagination.totalPages;
          this.hasNextPage = response.pagination.page < response.pagination.totalPages;
          this.hasPrevPage = response.pagination.page > 1;
        } else {
          this.errorMessage = 'Error al cargar las marcas';
          this.toastService.show('Error al cargar las marcas', 'error');
        }
        this.loading = false;
        this.forceUpdate();
      },
      error: (error) => {
        console.error('Error marcas:', error);
        this.errorMessage = 'Error de conexión. Verifica tu internet.';
        this.toastService.show('Error al cargar las marcas', 'error');
        this.loading = false;
        this.forceUpdate();
      }
    });
  }

  onAddBrand() {
    this.router.navigate(['/dashboard/brands/add']);
  }

  onEditBrand(brand: Brand) {
    this.router.navigate(['/dashboard/brands/edit', brand.id]);
  }

  onDeleteBrand(brand: Brand) {
    this.brandToDelete = { ...brand }; // Crear nueva referencia
    this.deleteModalData = {
      ...this.deleteModalData,
      entityName: brand.name
    };
    this.showDeleteModal = true;
  }

  confirmDelete() {
    if (!this.brandToDelete) return;

    this.brandService.deleteBrand(this.brandToDelete.id!).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastService.show('Marca eliminada exitosamente', 'success');
          this.loadBrands(); // Recargar la lista
        } else {
          this.toastService.show('Error al eliminar la marca', 'error');
        }
        this.showDeleteModal = false;
        this.brandToDelete = null;
        this.forceUpdate();
      },
      error: (error) => {
        console.error('Error eliminando marca:', error);
        this.toastService.show('Error al eliminar la marca', 'error');
        this.showDeleteModal = false;
        this.brandToDelete = null;
        this.forceUpdate();
      }
    });
  }

  cancelDelete() {
    this.showDeleteModal = false;
    this.brandToDelete = null;
    this.forceUpdate();
  }

  getBrandImage(brand: Brand): string {
    // Si la marca tiene imagen, la usamos, sino usamos placeholder
    return brand.image || '/images/placeholders/category-placeholder.svg';
  }

  // Métodos de paginación y filtros
  onPageChange(page: number) {
    this.currentPage = page;
    this.loadBrands();
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onActiveFilterChange(active: boolean | undefined) {
    this.activeFilter = active;
    this.currentPage = 1; // Reset a la primera página
    this.loadBrands();
  }

  onSortChange(sort: string) {
    this.sortOrder = sort;
    this.currentPage = 1; // Reset a la primera página
    this.loadBrands();
  }

  onItemsPerPageChange(limit: number) {
    this.itemsPerPage = limit;
    this.currentPage = 1; // Reset a la primera página
    this.loadBrands();
  }

  // Métodos helper para eventos del template
  onActiveFilterChangeEvent(event: Event) {
    const target = event.target as HTMLSelectElement;
    const value = target.value;
    this.onActiveFilterChange(value === '' ? undefined : value === 'true');
  }

  onSortChangeEvent(event: Event) {
    const target = event.target as HTMLSelectElement;
    this.onSortChange(target.value);
  }

  onItemsPerPageChangeEvent(event: Event) {
    const target = event.target as HTMLSelectElement;
    this.onItemsPerPageChange(+target.value);
  }

  // TrackBy para *ngFor
  trackByBrandId(index: number, brand: Brand): string {
    return brand.id || index.toString();
  }

  // Helper para Math.min en template
  get Math() {
    return Math;
  }

  // Métodos de búsqueda y filtros
  onSearchChange() {
    this.searchSubject.next(this.searchQuery);
  }

  clearSearch() {
    this.searchQuery = '';
    this.currentPage = 1;
    this.loadBrands();
  }

  clearActiveFilter() {
    this.activeFilter = undefined;
    this.currentPage = 1;
    this.loadBrands();
  }

  clearSort() {
    this.sortOrder = 'asc';
    this.currentPage = 1;
    this.loadBrands();
  }

  clearFilters() {
    this.searchQuery = '';
    this.activeFilter = undefined;
    this.sortOrder = 'asc';
    this.currentPage = 1;
    this.loadBrands();
  }

  hasActiveFilters(): boolean {
    return !!this.searchQuery || this.activeFilter !== undefined || this.sortOrder !== 'asc';
  }

  getSortDisplayName(): string {
    return this.sortOrder === 'asc' ? 'Ascendente (A-Z)' : 'Descendente (Z-A)';
  }

  toggleBrandStatus(brand: Brand) {
    if (!brand.id) {
      this.toastService.show('Error: ID de marca no válido', 'error');
      return;
    }

    // Cambio optimista del estado
    const originalStatus = brand.isActive;
    brand.isActive = !brand.isActive;

    this.brandService.toggleBrandStatus(brand.id).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastService.show(
            `Marca ${brand.isActive ? 'activada' : 'desactivada'} exitosamente`, 
            'success'
          );
          this.forceUpdate();
        } else {
          // Revertir el cambio si hay error
          brand.isActive = originalStatus;
          this.toastService.show('Error al actualizar el estado de la marca', 'error');
          this.forceUpdate();
        }
      },
      error: (error) => {
        // Revertir el cambio si hay error
        brand.isActive = originalStatus;
        this.toastService.show('Error de conexión al actualizar el estado', 'error');
        this.forceUpdate();
      }
    });
  }
} 