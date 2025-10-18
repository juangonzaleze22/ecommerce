import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ProductService } from '../../../../services/product.service';
import { CategoryService } from '../../../../services/category.service';
import { BrandService } from '../../../../services/brand.service';
import { ToastService } from '../../../../services/toast.service';
import { ProductOptionsService, ProductOption } from '../../../../services/product-options.service';
import { InputComponent } from '../../../../components/input/input.component';
import { SelectComponent, SelectOption } from '../../../../components/select/select.component';
import { TextareaComponent } from '../../../../components/textarea/textarea.component';
import { ImageInputComponent } from '../../../../components/image-input/image-input.component';
import { CreateProductRequest, UpdateProductRequest, Product } from '../../../../interfaces';

@Component({
  selector: 'app-add-product',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    ReactiveFormsModule, 
    InputComponent, 
    SelectComponent, 
    TextareaComponent, 
    ImageInputComponent
  ],
  templateUrl: './add-product.component.html',
  styles: []
})
export class AddProductComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private brandService = inject(BrandService);
  private toastService = inject(ToastService);
  private productOptionsService = inject(ProductOptionsService);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);

  productForm: FormGroup;
  isSubmitting = false;
  isLoadingCategories = false;
  isLoadingBrands = false;
  loading = false;
  errorMessage = '';
  isEditMode = false;
  productId = '';
  selectedFiles: File[] = [];
  existingImages: string[] = [];
  categories: SelectOption[] = [];
  brands: SelectOption[] = [];

  sizes: ProductOption[] = [];
  colors: ProductOption[] = [];
  shoeSizes: ProductOption[] = [];

  constructor() {
    this.productForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      price: ['', [Validators.required, Validators.min(0)]],
      stock: ['', [Validators.required, Validators.min(0)]],
      category: ['', Validators.required],
      brand: [''],
      sizes: [[]],
      colors: [[]],
      shoeSizes: [[]],
      discount: [0, [Validators.min(0), Validators.max(100)]],
      isActive: [true]
    });
  }

  ngOnInit() {
    this.productId = this.route.snapshot.paramMap.get('id') || '';
    this.isEditMode = !!this.productId;
    
    if (this.isEditMode && !this.productId) {
      this.toastService.show('ID de producto no válido', 'error');
      this.router.navigate(['/dashboard/products']);
      return;
    }

    this.loadCategories();
    this.loadBrands();
    this.loadProductOptions();
    
    if (this.isEditMode) {
      this.loadProduct();
    }
  }

  loadProduct() {
    this.loading = true;
    this.errorMessage = '';

    this.productService.getProduct(this.productId).subscribe({
      next: (response) => {
        if (response.success) {
          this.populateForm(response.data);
          this.existingImages = response.data.images || [];
        } else {
          this.errorMessage = 'Error al cargar el producto';
        }
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.errorMessage = 'Error de conexión. Verifica tu internet.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  populateForm(product: Product) {
    // Parsear arrays que pueden venir como strings JSON desde la API
    const parseArrayField = (field: any): string[] => {
      if (!field) return [];
      
      if (Array.isArray(field)) {
        if (field.length === 1 && typeof field[0] === 'string' && field[0].startsWith('[')) {
          // Es un array con un string JSON, lo parseamos
          try {
            return JSON.parse(field[0]);
          } catch {
            return [];
          }
        } else {
          // Es un array normal de strings
          return field as string[];
        }
      }
      
      return [];
    };

    const shoeSizes = parseArrayField(product.shoeSizes);
    const sizes = parseArrayField(product.sizes);
    const colors = parseArrayField(product.colors);

    // Obtener el ID de la categoría
    const categoryId = typeof product.category === 'string' 
      ? product.category 
      : product.category.id || '';
    
    console.log('ID de categoría del producto:', categoryId);

    // Obtener el ID de la marca
    const brandId = product.brand 
      ? (typeof product.brand === 'string' 
          ? product.brand 
          : product.brand.id || '')
      : '';
    
    console.log('ID de marca del producto:', brandId);

    this.productForm.patchValue({
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      category: categoryId,
      brand: brandId,
      sizes: sizes,
      colors: colors,
      shoeSizes: shoeSizes,
      discount: product.discount || 0,
      isActive: product.isActive !== undefined ? product.isActive : true
    });
    this.cdr.detectChanges();
  }

  loadCategories() {
    this.isLoadingCategories = true;
    this.categoryService.getActiveCategories().subscribe({
      next: (response) => {

        console.log("here categories", response)
        this.categories = response.data.map(category => ({
          value: category.id, // Usar siempre el id como value
          label: category.name
        }));
        console.log('Categorías cargadas:', this.categories);
        this.isLoadingCategories = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.toastService.show('Error al cargar las categorías', 'error');
        this.isLoadingCategories = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadBrands() {
    this.isLoadingBrands = true;
    this.brandService.getActiveBrands().subscribe({
      next: (response) => {
        this.brands = response.data.map(brand => ({
          value: brand.id, // Usar siempre el _id como value
          label: brand.name
        }));
        console.log('Marcas cargadas:', this.brands);
        this.isLoadingBrands = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.toastService.show('Error al cargar las marcas', 'error');
        this.isLoadingBrands = false;
        this.cdr.detectChanges();
      }
    });
  }


  loadProductOptions() {
    this.sizes = this.productOptionsService.getSizes();
    this.colors = this.productOptionsService.getColors();
    this.shoeSizes = this.productOptionsService.getShoeSizes();
    this.cdr.detectChanges();
  }

  onFilesSelected(files: File[]) {
    this.selectedFiles = files;
    this.cdr.detectChanges();
  }

  onFilesRemoved(index: number) {
    this.selectedFiles.splice(index, 1);
    this.cdr.detectChanges();
  }

  onExistingImageRemoved(index: number) {
    this.existingImages.splice(index, 1);
    this.cdr.detectChanges();
  }

  onImageValidationError(errors: string[]) {
    errors.forEach(error => {
      this.toastService.show(error, 'error');
    });
  }

  toggleSelection(array: string[], item: string) {
    const index = array.indexOf(item);
    if (index > -1) {
      array.splice(index, 1);
    } else {
      array.push(item);
    }
    this.cdr.detectChanges();
  }

  isSelected(array: string[], item: string): boolean {
    return array.includes(item);
  }

  onSubmit() {
    if (this.productForm.valid) {
      this.isSubmitting = true;
      
      if (this.isEditMode) {
        // Modo edición
        const productData: UpdateProductRequest = {
          name: this.productForm.get('name')?.value,
          description: this.productForm.get('description')?.value,
          price: this.productForm.get('price')?.value,
          stock: this.productForm.get('stock')?.value,
          categoryId: this.productForm.get('category')?.value,
          brandId: this.productForm.get('brand')?.value || undefined,
          sizes: this.productForm.get('sizes')?.value || [],
          colors: this.productForm.get('colors')?.value || [],
          shoeSizes: this.productForm.get('shoeSizes')?.value || [],
          discount: this.productForm.get('discount')?.value || 0,
          isActive: this.productForm.get('isActive')?.value,
          images: this.existingImages
        };
        
        console.log('Datos del producto a actualizar:', productData);

        this.productService.updateProduct(this.productId, productData, this.selectedFiles).subscribe({
          next: (response) => {
            this.isSubmitting = false;
            this.toastService.show('Producto actualizado exitosamente', 'success');
            this.router.navigate(['/dashboard/products']);
          },
          error: (error) => {
            this.isSubmitting = false;
            this.toastService.show('Error al actualizar el producto. Inténtalo de nuevo.', 'error');
          }
        });
      } else {
        // Modo creación
        const productData: CreateProductRequest = {
          name: this.productForm.get('name')?.value,
          description: this.productForm.get('description')?.value,
          price: this.productForm.get('price')?.value,
          stock: this.productForm.get('stock')?.value,
          categoryId: this.productForm.get('category')?.value,
          brandId: this.productForm.get('brand')?.value || undefined,
          sizes: this.productForm.get('sizes')?.value || [],
          colors: this.productForm.get('colors')?.value || [],
          shoeSizes: this.productForm.get('shoeSizes')?.value || [],
          discount: this.productForm.get('discount')?.value || 0,
          isActive: this.productForm.get('isActive')?.value
        };

        this.productService.createProduct(productData, this.selectedFiles).subscribe({
          next: (response) => {
            this.isSubmitting = false;
            this.toastService.show('Producto creado exitosamente', 'success');
            this.router.navigate(['/dashboard/products']);
          },
          error: (error) => {
            this.isSubmitting = false;
            this.toastService.show('Error al crear el producto. Inténtalo de nuevo.', 'error');
          }
        });
      }
    } else {
      this.markFormGroupTouched();
    }
  }

  markFormGroupTouched() {
    Object.keys(this.productForm.controls).forEach(key => {
      const control = this.productForm.get(key);
      control?.markAsTouched();
    });
    this.cdr.detectChanges();
  }

  cancel() {
    this.router.navigate(['/dashboard/products']);
  }

  getErrorMessage(controlName: string): string {
    const control = this.productForm.get(controlName);
    if (control?.errors && control.touched) {
      if (control.errors['required']) {
        return 'Este campo es requerido';
      }
      if (control.errors['minlength']) {
        return `Mínimo ${control.errors['minlength'].requiredLength} caracteres`;
      }
      if (control.errors['min']) {
        return `El valor mínimo es ${control.errors['min'].min}`;
      }
      if (control.errors['max']) {
        return `El valor máximo es ${control.errors['max'].max}`;
      }
    }
    return '';
  }
} 