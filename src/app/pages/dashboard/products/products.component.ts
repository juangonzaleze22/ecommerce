import { Component, OnInit, inject, OnDestroy, ChangeDetectorRef, NgZone, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ProductService } from '../../../services/product.service';
import { CategoryService } from '../../../services/category.service';
import { ToastService } from '../../../services/toast.service';
import { PaginationComponent } from '../../../components/pagination/pagination.component';
import { ToastHostComponent } from '../../../components/toast/toast-host.component';
import { ConfirmationModalComponent, ConfirmationModalData } from '../../../components/confirmation-modal/confirmation-modal.component';
import { FormsModule } from '@angular/forms';
import { Product, PaginatedProductsResponse } from '../../../interfaces/product.interfaces';
import { Category } from '../../../interfaces/category.interfaces';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, RouterLink, PaginationComponent, ToastHostComponent, ConfirmationModalComponent, FormsModule],
  templateUrl: './products.component.html',
  styles: []
})
export class ProductsComponent implements OnInit, OnDestroy {
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private toastService = inject(ToastService);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);

  products: Product[] = [];
  categories: Category[] = [];
  pagination: any = null;
  loading = false;
  errorMessage = '';

  // Filtros
  currentPage = 1;
  itemsPerPage = 10;
  searchQuery = '';
  selectedCategories: string[] = [];
  selectedStatus = '';
  selectedSort = '';
  selectedColors: string[] = [];
  selectedBrands: string[] = [];
  activeFilter: boolean | undefined = undefined;

  // Opciones de filtros
  availableColors: string[] = [];
  availableBrands: string[] = [];

  // Modal de eliminación
  showDeleteModal = false;
  productToDelete: Product | null = null;
  deletingProduct = false;
  deleteModalData: ConfirmationModalData = {
    title: 'Eliminar producto',
    message: '¿Estás seguro de que quieres eliminar el producto',
    entityType: 'producto',
    confirmText: 'Eliminar',
    cancelText: 'Cancelar',
    confirmColor: 'danger'
  };

  // Debounce para búsqueda
  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  ngOnInit() {
    this.loadCategories();
    this.loadProducts();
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
      this.loadProducts();
    });
  }

  loadCategories() {
    this.categoryService.getCategories().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response) => {
        if (response.success) {
          this.categories = response.data;
          this.forceUpdate();
        }
      },
      error: (error) => {
        // Error silencioso para categorías
      }
    });
  }

  loadProducts() {
    this.loading = true;
    this.errorMessage = '';
    
    let inStock: boolean | undefined;
    if (this.selectedStatus === 'in-stock') {
      inStock = true;
    } else if (this.selectedStatus === 'out-of-stock') {
      inStock = false;
    }

    // Si hay múltiples categorías seleccionadas, no usar filtro del servidor para permitir filtrado múltiple
    // Si solo hay una, usarla en el servidor para mejor rendimiento
    const categoryForServer = this.selectedCategories.length === 1 ? this.selectedCategories[0] : undefined;
    
    this.productService.getProductsPaginated({
      page: this.currentPage,
      limit: this.itemsPerPage,
      category: categoryForServer,
      search: this.searchQuery || undefined,
      inStock: inStock,
      sortPrice: this.selectedSort || undefined,
      active: this.activeFilter
    }).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response: any) => {
        if (response.success) {
          let filteredProducts = [...response.data]; // Crear nueva referencia del array
          
          // Aplicar filtros de color y marca del lado del cliente
          filteredProducts = this.applyClientSideFilters(filteredProducts);
          
          this.products = filteredProducts;
          
          if (response.pagination) {
            this.pagination = { ...response.pagination }; // Crear nueva referencia del objeto
          } else {
            // Crear paginación básica del lado cliente
            this.pagination = {
              currentPage: 1,
              totalPages: 1,
              totalItems: filteredProducts.length,
              itemsPerPage: filteredProducts.length,
              hasNextPage: false,
              hasPrevPage: false
            };
          }
          
          // Extraer colores y marcas únicos de los productos originales (sin filtrar)
          this.extractUniqueFilters();
        } else {
          this.errorMessage = response.message || 'Error al cargar productos';
          this.products = [];
          this.pagination = null;
        }
        this.loading = false;
        
        // Forzar detección de cambios
        this.forceUpdate();
      },
      error: (error) => {
        this.errorMessage = 'Error de conexión. Verifica tu internet.';
        this.loading = false;
        this.products = [];
        this.pagination = null;
        
        // Forzar detección de cambios
        this.forceUpdate();
      }
    });
  }

  // Aplicar filtros del lado del cliente
  applyClientSideFilters(products: Product[]): Product[] {
    let filtered = products;

    // Filtrar por categorías múltiples (si hay múltiples seleccionadas o ninguna fue usada en el servidor)
    if (this.selectedCategories.length > 0) {
      filtered = filtered.filter(product => {
        let productCategoryId = '';
        if (typeof product.category === 'string') {
          productCategoryId = product.category;
        } else if (product.category && typeof product.category === 'object' && 'id' in product.category) {
          productCategoryId = product.category.id;
        }
        return this.selectedCategories.includes(productCategoryId);
      });
    }

    // Filtrar por colores
    if (this.selectedColors.length > 0) {
      filtered = filtered.filter(product => {
        if (!product.colors || !Array.isArray(product.colors)) {
          return false;
        }
        return this.selectedColors.some(selectedColor => 
          product.colors!.some(productColor => 
            productColor.toLowerCase() === selectedColor.toLowerCase()
          )
        );
      });
    }

    // Filtrar por marcas
    if (this.selectedBrands.length > 0) {
      filtered = filtered.filter(product => {
        const productName = product.name.toLowerCase();
        return this.selectedBrands.some(brand => 
          productName.includes(brand.toLowerCase())
        );
      });
    }

    return filtered;
  }

  // Extraer colores y marcas únicos de los productos
  extractUniqueFilters() {
    const allColors = new Set<string>();
    const allBrands = new Set<string>();

    // Usar todos los productos cargados, no solo los filtrados
    this.productService.getProductsBasic().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response) => {
        if (response.success) {
          response.data.forEach(product => {
            // Extraer colores
            if (product.colors && Array.isArray(product.colors)) {
              product.colors.forEach(color => {
                if (color && color.trim()) {
                  allColors.add(color.trim());
                }
              });
            }

            // Extraer marcas (asumiendo que están en el nombre o descripción)
            // Para este ejemplo, voy a extraer marcas comunes del nombre del producto
            const brandKeywords = ['adidas', 'nike', 'vans', 'puma', 'reebok', 'converse', 'new balance'];
            const productName = product.name.toLowerCase();
            
            brandKeywords.forEach(brand => {
              if (productName.includes(brand)) {
                allBrands.add(brand.charAt(0).toUpperCase() + brand.slice(1));
              }
            });
          });

          this.availableColors = Array.from(allColors).sort();
          this.availableBrands = Array.from(allBrands).sort();
          this.forceUpdate();
        }
      },
      error: (error) => {
        // Error silencioso para filtros
      }
    });
  }

  // Método para forzar la actualización de la UI
  forceUpdate() {
    // Usar setTimeout para asegurar que se ejecute en el siguiente ciclo
    setTimeout(() => {
      this.cdr.markForCheck();
      this.cdr.detectChanges();
    }, 0);
  }

  onPageChange(page: number) {
    this.currentPage = page;
    this.loadProducts();
  }

  onSearchChange() {
    this.searchSubject.next(this.searchQuery);
  }

  onCategoryChange(categoryId: string, isChecked: boolean) {
    if (isChecked) {
      if (!this.selectedCategories.includes(categoryId)) {
        this.selectedCategories.push(categoryId);
      }
    } else {
      this.selectedCategories = this.selectedCategories.filter(id => id !== categoryId);
    }
    this.currentPage = 1;
    this.loadProducts();
  }

  onStatusChange() {
    this.currentPage = 1;
    this.loadProducts();
  }

  onSortChange() {
    this.currentPage = 1;
    this.loadProducts();
  }

  onActiveFilterChange(active: boolean | undefined) {
    this.activeFilter = active;
    this.currentPage = 1; // Reset a la primera página
    this.loadProducts();
  }

  // Métodos para filtros de color
  onColorChange(color: string, isChecked: boolean) {
    if (isChecked) {
      if (!this.selectedColors.includes(color)) {
        this.selectedColors.push(color);
      }
    } else {
      this.selectedColors = this.selectedColors.filter(c => c !== color);
    }
    this.currentPage = 1;
    this.loadProducts();
  }

  clearColors() {
    this.selectedColors = [];
    this.currentPage = 1;
    this.loadProducts();
  }

  // Métodos para filtros de marca
  onBrandChange(brand: string, isChecked: boolean) {
    if (isChecked) {
      if (!this.selectedBrands.includes(brand)) {
        this.selectedBrands.push(brand);
      }
    } else {
      this.selectedBrands = this.selectedBrands.filter(b => b !== brand);
    }
    this.currentPage = 1;
    this.loadProducts();
  }

  clearBrands() {
    this.selectedBrands = [];
    this.currentPage = 1;
    this.loadProducts();
  }

  // Métodos para limpiar filtros
  clearFilters() {
    this.searchQuery = '';
    this.selectedCategories = [];
    this.selectedStatus = '';
    this.selectedSort = '';
    this.selectedColors = [];
    this.selectedBrands = [];
    this.activeFilter = undefined;
    this.currentPage = 1;
    this.loadProducts();
  }

  clearSearch() {
    this.searchQuery = '';
    this.currentPage = 1;
    this.loadProducts();
  }

  clearCategory() {
    this.selectedCategories = [];
    this.currentPage = 1;
    this.loadProducts();
  }

  clearStatus() {
    this.selectedStatus = '';
    this.currentPage = 1;
    this.loadProducts();
  }

  clearSort() {
    this.selectedSort = '';
    this.currentPage = 1;
    this.loadProducts();
  }

  clearActiveFilter() {
    this.activeFilter = undefined;
    this.currentPage = 1;
    this.loadProducts();
  }

  // Verificar si hay filtros activos
  hasActiveFilters(): boolean {
    return !!(this.searchQuery || this.selectedCategories.length > 0 || this.selectedStatus || this.selectedSort || this.selectedColors.length > 0 || this.selectedBrands.length > 0 || this.activeFilter !== undefined);
  }

  // Obtener nombre de categoría por ID
  getCategoryNameById(categoryId: string): string {
    const category = this.categories.find(cat => cat.id === categoryId);
    return category ? category.name : categoryId;
  }

  // Obtener nombre de visualización para el ordenamiento
  getSortDisplayName(sortValue: string): string {
    switch (sortValue) {
      case 'asc':
        return 'Precio: menor a mayor';
      case 'desc':
        return 'Precio: mayor a menor';
      default:
        return sortValue;
    }
  }

  // Obtener nombre de categoría de un producto
  getCategoryName(product: Product): string {
    if (typeof product.category === 'string') {
      return this.getCategoryNameById(product.category);
    } else {
      return product.category.name;
    }
  }

  // TrackBy para optimizar el rendimiento
  trackByProductId(index: number, product: Product): string {
    return product.id || index.toString();
  }

  editProduct(id: string) {
    this.router.navigate(['/dashboard/products/edit', id]);
  }

  // Métodos para el modal de eliminación
  openDeleteModal(product: Product) {
    this.productToDelete = product;
    this.deleteModalData = {
      ...this.deleteModalData,
      entityName: product.name
    };
    this.showDeleteModal = true;
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.productToDelete = null;
    this.deletingProduct = false;
  }

  onDeleteConfirm() {
    if (!this.productToDelete || !this.productToDelete.id) {
      this.toastService.show('Error: Producto no válido', 'error');
      return;
    }

    this.deletingProduct = true;
    
    this.productService.deleteProduct(this.productToDelete.id).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastService.show('Producto eliminado exitosamente', 'success');
          this.closeDeleteModal();
          this.loadProducts(); // Recargar la lista
        } else {
          this.toastService.show(response.message || 'Error al eliminar el producto', 'error');
        }
        this.deletingProduct = false;
      },
      error: (error) => {
        this.toastService.show('Error de conexión al eliminar el producto', 'error');
        this.deletingProduct = false;
      }
    });
  }

  onDeleteCancel() {
    this.closeDeleteModal();
  }

  toggleProductStatus(product: Product) {
    if (!product.id) {
      this.toastService.show('Error: ID de producto no válido', 'error');
      return;
    }

    console.log('Toggle product status:', product.id, 'Current status:', product.isActive);

    // Cambio optimista del estado
    const originalStatus = product.isActive;
    product.isActive = !product.isActive;

    this.productService.toggleProductStatus(product.id).subscribe({
      next: (response) => {
        console.log('Toggle response:', response);
        if (response.success) {
          this.toastService.show(
            `Producto ${product.isActive ? 'activado' : 'desactivado'} exitosamente`, 
            'success'
          );
          this.forceUpdate();
        } else {
          // Revertir el cambio si hay error
          product.isActive = originalStatus;
          this.toastService.show('Error al actualizar el estado del producto', 'error');
          this.forceUpdate();
        }
      },
      error: (error) => {
        console.error('Toggle error:', error);
        // Revertir el cambio si hay error
        product.isActive = originalStatus;
        this.toastService.show(`Error de conexión al actualizar el estado: ${error.message || error.statusText || 'Error desconocido'}`, 'error');
        this.forceUpdate();
      }
    });
  }
} 