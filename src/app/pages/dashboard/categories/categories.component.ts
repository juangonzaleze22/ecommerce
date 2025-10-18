import { Component, OnInit, inject, ChangeDetectorRef, OnDestroy, ChangeDetectionStrategy, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { CategoryService } from '../../../services/category.service';
import { ToastService } from '../../../services/toast.service';
import { Category } from '../../../interfaces/category.interfaces';
import { ConfirmationModalComponent, ConfirmationModalData } from '../../../components/confirmation-modal/confirmation-modal.component';
import { PaginationComponent } from '../../../components/pagination/pagination.component';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmationModalComponent, PaginationComponent],
  templateUrl: './categories.component.html',
  styles: [],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CategoriesComponent implements OnInit, OnDestroy {
  private categoryService = inject(CategoryService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private ngZone = inject(NgZone);

  categories: Category[] = [];
  loading = false;
  errorMessage: string = '';
  showDeleteModal = false;
  categoryToDelete: Category | null = null;
  deleteModalData: ConfirmationModalData = {
    title: 'Eliminar categoría',
    message: '¿Estás seguro de que quieres eliminar la categoría',
    entityType: 'categoría',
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
    this.loadCategories();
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
      this.loadCategories();
    });
  }

  forceUpdate() {
    this.ngZone.run(() => {
      this.cdr.detectChanges();
    });
  }

  loadCategories() {
    this.loading = true;
    this.errorMessage = '';

    this.categoryService.getCategoriesPaginated(
      this.currentPage,
      this.itemsPerPage,
      this.activeFilter,
      this.sortBy,
      this.sortOrder,
      this.searchQuery || undefined
    ).subscribe({
      next: (response) => {
        if (response.success) {
          this.categories = [...response.data]; // Crear nueva referencia del array
          this.totalItems = response.pagination.total;
          this.totalPages = response.pagination.totalPages;
          this.hasNextPage = response.pagination.page < response.pagination.totalPages;
          this.hasPrevPage = response.pagination.page > 1;
        } else {
          this.errorMessage = 'Error al cargar las categorías';
          this.toastService.show('Error al cargar las categorías', 'error');
        }
        this.loading = false;
        this.forceUpdate();
      },
      error: (error) => {
        console.error('Error categorías:', error);
        this.errorMessage = 'Error de conexión. Verifica tu internet.';
        this.toastService.show('Error al cargar las categorías', 'error');
        this.loading = false;
        this.forceUpdate();
      }
    });
  }

  onAddCategory() {
    this.router.navigate(['/dashboard/categories/add']);
  }

  onEditCategory(category: Category) {
    this.router.navigate(['/dashboard/categories/edit', category.id]);
  }

  onDeleteCategory(category: Category) {
    this.categoryToDelete = { ...category }; // Crear nueva referencia
    this.deleteModalData = {
      ...this.deleteModalData,
      entityName: category.name
    };
    this.showDeleteModal = true;
  }

  confirmDelete() {
    if (!this.categoryToDelete) return;

    this.categoryService.deleteCategory(this.categoryToDelete.id!).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastService.show('Categoría eliminada exitosamente', 'success');
          this.loadCategories(); // Recargar la lista
        } else {
          this.toastService.show('Error al eliminar la categoría', 'error');
        }
        this.showDeleteModal = false;
        this.categoryToDelete = null;
        this.forceUpdate();
      },
      error: (error) => {
        console.error('Error eliminando categoría:', error);
        this.toastService.show('Error al eliminar la categoría', 'error');
        this.showDeleteModal = false;
        this.categoryToDelete = null;
        this.forceUpdate();
      }
    });
  }

  cancelDelete() {
    this.showDeleteModal = false;
    this.categoryToDelete = null;
    this.forceUpdate();
  }

  getCategoryImage(category: Category): string {
    // Si la categoría tiene imagen, la usamos, sino usamos placeholder
    return category.image || '/images/placeholders/category-placeholder.svg';
  }

  // Métodos de paginación y filtros
  onPageChange(page: number) {
    this.currentPage = page;
    this.loadCategories();
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onActiveFilterChange(active: boolean | undefined) {
    this.activeFilter = active;
    this.currentPage = 1; // Reset a la primera página
    this.loadCategories();
  }

  onSortChange(sort: string) {
    this.sortOrder = sort;
    this.currentPage = 1; // Reset a la primera página
    this.loadCategories();
  }

  onItemsPerPageChange(limit: number) {
    this.itemsPerPage = limit;
    this.currentPage = 1; // Reset a la primera página
    this.loadCategories();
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
  trackByCategoryId(index: number, category: Category): string {
    return category.id || index.toString();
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
    this.loadCategories();
  }

  clearActiveFilter() {
    this.activeFilter = undefined;
    this.currentPage = 1;
    this.loadCategories();
  }

  clearSort() {
    this.sortOrder = 'asc';
    this.currentPage = 1;
    this.loadCategories();
  }

  clearFilters() {
    this.searchQuery = '';
    this.activeFilter = undefined;
    this.sortOrder = 'asc';
    this.currentPage = 1;
    this.loadCategories();
  }

  hasActiveFilters(): boolean {
    return !!this.searchQuery || this.activeFilter !== undefined || this.sortOrder !== 'asc';
  }

  getSortDisplayName(): string {
    return this.sortOrder === 'asc' ? 'Ascendente (A-Z)' : 'Descendente (Z-A)';
  }

  toggleCategoryStatus(category: Category) {
    if (!category.id) {
      this.toastService.show('Error: ID de categoría no válido', 'error');
      return;
    }

    // Cambio optimista del estado
    const originalStatus = category.isActive;
    category.isActive = !category.isActive;

    this.categoryService.toggleCategoryStatus(category.id).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastService.show(
            `Categoría ${category.isActive ? 'activada' : 'desactivada'} exitosamente`, 
            'success'
          );
          this.forceUpdate();
        } else {
          // Revertir el cambio si hay error
          category.isActive = originalStatus;
          this.toastService.show('Error al actualizar el estado de la categoría', 'error');
          this.forceUpdate();
        }
      },
      error: (error) => {
        // Revertir el cambio si hay error
        category.isActive = originalStatus;
        this.toastService.show('Error de conexión al actualizar el estado', 'error');
        this.forceUpdate();
      }
    });
  }
} 