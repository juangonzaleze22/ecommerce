import { Component, OnInit, inject, ChangeDetectorRef, ChangeDetectionStrategy, signal, computed, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { ProductCardComponent } from '../../components/product-card/product-card.component';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { CategoryService } from '../../services/category.service';
import { BrandService } from '../../services/brand.service';
import { ToastService } from '../../services/toast.service';
import { Product, PaginatedProductsResponse } from '../../interfaces/product.interfaces';
import { Category } from '../../interfaces/category.interfaces';
import { Brand } from '../../interfaces/brand.interfaces';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { CardProductsHorizontalComponent } from '../../components/card-products-horizontal/card-products-horizontal.component';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule, CardProductsHorizontalComponent, ProductCardComponent, PaginationComponent],
  templateUrl: `./products.component.html`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: []
})
export class ProductsComponent implements OnInit, OnDestroy {
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private brandService = inject(BrandService);
  private toastService = inject(ToastService);
  private cdr = inject(ChangeDetectorRef);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroy$ = new Subject<void>();

  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  brands = signal<Brand[]>([]);
  pagination = signal<any>(null);
  loading = signal(false);
  errorMessage = signal<string>('');
  
  currentPage = signal(1);
  itemsPerPage = 12;
  searchQuery = signal('');
  selectedCategories = signal<string[]>([]);
  selectedBrands = signal<string[]>([]);
  selectedColors = signal<string[]>([]);
  sortBy = signal('name');
  showDiscounts = false;
  showCategories = true;
  showBrands = true;
  showDiscountsCollapse = true;
  viewMode: 'list' | 'grid' = 'list';

  hasProducts = computed(() => this.products().length > 0);
  hasError = computed(() => this.errorMessage().length > 0);

  private searchSubject = new Subject<string>();

  constructor() {
  }

  ngOnInit() {
    this.loadCategories();
    this.loadBrands();
    this.setupSearchDebounce();
    this.loadQueryParams();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadQueryParams() {
    this.route.queryParams.pipe(takeUntil(this.destroy$)).subscribe(params => {
      if (params['search']) {
        this.searchQuery.set(params['search']);
        this.currentPage.set(1);
        this.loadProducts();
      } else {
        this.searchQuery.set('');
        this.currentPage.set(1);
        this.loadProducts();
      }
    });
  }

  setupSearchDebounce() {
    this.searchSubject.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(searchTerm => {
      this.currentPage.set(1);
      this.loadProducts();
    });
  }

  loadCategories() {
    this.categoryService.getCategories().pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        if (response.success) {
          this.categories.set(response.data);
          this.cdr.markForCheck();
        }
      },
      error: (error) => {
        this.toastService.show('Error al cargar las categorías', 'error');
      }
    });
  }

  loadBrands() {
    this.brandService.getActiveBrands().pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        if (response.success) {
          this.brands.set(response.data);
          this.cdr.markForCheck();
        }
      },
      error: (error) => {
        this.toastService.show('Error al cargar las marcas', 'error');
      }
    });
  }

  loadProducts() {
    this.loading.set(true);
    this.errorMessage.set('');
    
    let sortParam: string | undefined;
    if (this.sortBy() === 'price-asc') sortParam = 'asc';
    else if (this.sortBy() === 'price-desc') sortParam = 'desc';

    let searchParam: string | undefined;
    if (this.searchQuery() && this.searchQuery().trim().length > 0) {
      searchParam = this.searchQuery().trim();
    }

    let brandParam: string | undefined;
    if (this.selectedBrands().length > 0) {
      brandParam = this.selectedBrands().join(',');
    }

    let categoryParam: string | undefined;
    if (this.selectedCategories().length > 0) {
      categoryParam = this.selectedCategories().join(',');
    }

    let discountParam: boolean | undefined;
    if (this.showDiscounts) {
      discountParam = true;
    }

    this.productService.getProductsPaginated({
      page: this.currentPage(),
      limit: this.itemsPerPage,
      category: categoryParam,
      search: searchParam,
      sortPrice: sortParam,
      brand: brandParam,
      discount: discountParam
    }).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response: PaginatedProductsResponse) => {

        if (response.success) {
          this.products.set(response.data);   
          const pag = response.pagination;
          this.pagination.set({
            currentPage: pag.page,
            totalPages: pag.totalPages,
            totalItems: pag.total,
            itemsPerPage: pag.limit
          });
        } else {
          this.toastService.show('Error al cargar los productos', 'error');
        }
        this.loading.set(false);
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error productos:', error);
        this.toastService.show('Error al cargar los productos', 'error');
        this.errorMessage.set('Error al cargar los productos');
        this.loading.set(false);
        this.cdr.markForCheck();
      }
    });
  }

  onPageChange(page: number) {
    this.currentPage.set(page);
    this.loadProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onSearchChange() {
    const queryParams = { ...this.route.snapshot.queryParams };
    if (this.searchQuery().trim()) {
      queryParams['search'] = this.searchQuery().trim();
    } else {
      delete queryParams['search'];
    }
    this.router.navigate([], { queryParams, replaceUrl: true });
    
    this.searchSubject.next(this.searchQuery());
  }

  onCategoryChange(categoryId: string, checked: boolean) {
    const currentCategories = this.selectedCategories();
    let newCategories: string[];
    
    if (checked) {
      newCategories = [...currentCategories, categoryId];
    } else {
      newCategories = currentCategories.filter(id => id !== categoryId);
    }
    
    this.selectedCategories.set(newCategories);
    this.currentPage.set(1);
    this.loadProducts();
  }

  onBrandChange(brandId: string, checked: boolean) {
    const currentBrands = this.selectedBrands();
    let newBrands: string[];
    
    if (checked) {
      newBrands = [...currentBrands, brandId];
    } else {
      newBrands = currentBrands.filter(id => id !== brandId);
    }
    
    this.selectedBrands.set(newBrands);
    this.currentPage.set(1);
    this.loadProducts();
  }

  onColorChange(color: string, checked: boolean) {
    const currentColors = this.selectedColors();
    let newColors: string[];
    
    if (checked) {
      newColors = [...currentColors, color];
    } else {
      newColors = currentColors.filter(c => c !== color);
    }
    
    this.selectedColors.set(newColors);
    this.currentPage.set(1);
    this.loadProducts();
  }

  onSortChange() {
    this.currentPage.set(1);
    this.loadProducts();
  }

  toggleDiscounts(event: Event) {
    this.showDiscounts = (event.target as HTMLInputElement).checked;
    this.currentPage.set(1);
    this.loadProducts();
  }

  resetFilters() {
    this.selectedCategories.set([]);
    this.selectedBrands.set([]);
    this.showDiscounts = false;
    this.currentPage.set(1);
    this.loadProducts();
  }

  getProductImage(product: Product): string {
    if (product.images && product.images.length > 0) {
      return product.images[0];
    }
    return '/images/placeholders/product-placeholder.svg';
  }

  isNewProduct(product: Product): boolean {
    if (!product.createdAt) return false;
    const createdAt = new Date(product.createdAt);
    const now = new Date();
    const diffInDays = (now.getTime() - createdAt.getTime()) / (1000 * 3600 * 24);
    return diffInDays <= 30;
  }

  trackByProductId(index: number, product: Product): string {
    return product.id || index.toString();
  }

  getChecked(event: Event): boolean {
    return (event.target as HTMLInputElement).checked;
  }
} 