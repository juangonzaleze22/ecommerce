import { Component, OnInit, inject, ChangeDetectorRef, ChangeDetectionStrategy, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CategoryService } from '../../../../services/category.service';
import { ToastService } from '../../../../services/toast.service';
import { InputComponent } from '../../../../components/input/input.component';
import { TextareaComponent } from '../../../../components/textarea/textarea.component';
import { CreateCategoryRequest, UpdateCategoryRequest, Category } from '../../../../interfaces';

@Component({
  selector: 'app-add-category',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    ReactiveFormsModule, 
    InputComponent, 
    TextareaComponent,
  ],
  templateUrl: './add-category.component.html',
  styles: [],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AddCategoryComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private categoryService = inject(CategoryService);
  private toastService = inject(ToastService);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);
  private ngZone = inject(NgZone);

  categoryForm: FormGroup;
  isSubmitting = false;
  loading = false;
  errorMessage = '';
  isEditMode = false;
  categoryId = '';
  selectedImageFile: File | null = null;
  existingImage: string | null = null;

  constructor() {
    this.categoryForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      description: ['', [Validators.maxLength(200)]],
      slug: ['', [Validators.pattern(/^[a-z0-9-]+$/), Validators.maxLength(50)]],
      image: [''],
      isActive: [true]
    });
  }

  ngOnInit() {
    this.categoryId = this.route.snapshot.params['id'];
    if (this.categoryId) {
      this.isEditMode = true;
      this.loadCategory();
    }
  }

  forceUpdate() {
    this.ngZone.run(() => {
      this.cdr.detectChanges();
    });
  }

  loadCategory() {
    this.loading = true;
    this.errorMessage = '';

    this.categoryService.getCategory(this.categoryId).subscribe({
      next: (response) => {
        if (response.success) {
          this.populateForm(response.data);
        } else {
          this.errorMessage = 'Error al cargar la categoría';
          this.toastService.show('Error al cargar la categoría', 'error');
        }
        this.loading = false;
        this.forceUpdate();
      },
      error: (error) => {
        this.errorMessage = 'Error de conexión. Verifica tu internet.';
        this.toastService.show('Error al cargar la categoría', 'error');
        this.loading = false;
        this.forceUpdate();
      }
    });
  }

  populateForm(category: Category) {
    this.categoryForm.patchValue({
      name: category.name,
      description: category.description || '',
      slug: category.slug || '',
      image: category.image || '',
      isActive: category.isActive !== false
    });
    
    // Guardar la imagen existente para mostrarla en el componente
    this.existingImage = category.image || null;
    this.forceUpdate();
  }

  generateSlug() {
    const name = this.categoryForm.get('name')?.value;
    if (name) {
      const slug = name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim();
      
      this.categoryForm.patchValue({ slug });
    }
  }

  onSubmit() {
    if (this.categoryForm.valid) {
      this.isSubmitting = true;
      
      if (this.isEditMode) {
        // Modo edición
        const categoryData: UpdateCategoryRequest = {
          name: this.categoryForm.get('name')?.value,
          description: this.categoryForm.get('description')?.value,
          slug: this.categoryForm.get('slug')?.value,
          image: this.categoryForm.get('image')?.value,
          isActive: this.categoryForm.get('isActive')?.value
        };

        this.categoryService.updateCategory(this.categoryId, categoryData).subscribe({
          next: (response) => {
            this.isSubmitting = false;
            this.toastService.show('Categoría actualizada exitosamente', 'success');
            this.router.navigate(['/dashboard/categories']);
          },
          error: (error) => {
            this.isSubmitting = false;
            this.toastService.show('Error al actualizar la categoría. Inténtalo de nuevo.', 'error');
          }
        });
      } else {
        // Modo creación
        const categoryData: CreateCategoryRequest = {
          name: this.categoryForm.get('name')?.value,
          description: this.categoryForm.get('description')?.value,
          slug: this.categoryForm.get('slug')?.value,
          image: this.categoryForm.get('image')?.value,
          isActive: this.categoryForm.get('isActive')?.value
        };

        this.categoryService.createCategory(categoryData).subscribe({
          next: (response) => {
            this.isSubmitting = false;
            this.toastService.show('Categoría creada exitosamente', 'success');
            this.router.navigate(['/dashboard/categories']);
          },
          error: (error) => {
            this.isSubmitting = false;
            this.toastService.show('Error al crear la categoría. Inténtalo de nuevo.', 'error');
          }
        });
      }
    } else {
      this.markFormGroupTouched();
    }
  }

  onCancel() {
    this.router.navigate(['/dashboard/categories']);
  }

  markFormGroupTouched() {
    Object.keys(this.categoryForm.controls).forEach(key => {
      const control = this.categoryForm.get(key);
      control?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.categoryForm.get(fieldName);
    if (field?.errors && field?.touched) {
      if (field.errors['required']) {
        return 'Este campo es requerido';
      }
      if (field.errors['minlength']) {
        return `Mínimo ${field.errors['minlength'].requiredLength} caracteres`;
      }
      if (field.errors['maxlength']) {
        return `Máximo ${field.errors['maxlength'].requiredLength} caracteres`;
      }
      if (field.errors['pattern']) {
        return 'Solo letras minúsculas, números y guiones';
      }
    }
    return '';
  }

  onImageSelected(files: File[]) {
    if (files.length > 0) {
      this.selectedImageFile = files[0];
      this.forceUpdate();
    }
  }

  onImageRemoved() {
    this.selectedImageFile = null;
    this.forceUpdate();
  }

  onExistingImageRemoved() {
    this.existingImage = null;
    this.forceUpdate();
  }

  onImageValidationError(errors: string[]) {
    if (errors.length > 0) {
      this.toastService.show(errors[0], 'error');
    }
  }
} 