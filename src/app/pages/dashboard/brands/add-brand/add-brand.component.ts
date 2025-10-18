import { Component, OnInit, inject, ChangeDetectorRef, ChangeDetectionStrategy, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { BrandService } from '../../../../services/brand.service';
import { ToastService } from '../../../../services/toast.service';
import { InputComponent } from '../../../../components/input/input.component';
import { TextareaComponent } from '../../../../components/textarea/textarea.component';
import { CreateBrandRequest, UpdateBrandRequest, Brand } from '../../../../interfaces';

@Component({
  selector: 'app-add-brand',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    ReactiveFormsModule, 
    InputComponent, 
    TextareaComponent,
  ],
  templateUrl: './add-brand.component.html',
  styles: [],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AddBrandComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private brandService = inject(BrandService);
  private toastService = inject(ToastService);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);
  private ngZone = inject(NgZone);

  brandForm: FormGroup;
  isSubmitting = false;
  loading = false;
  errorMessage = '';
  isEditMode = false;
  brandId = '';
  selectedImageFile: File | null = null;
  existingImage: string | null = null;

  constructor() {
    this.brandForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      description: ['', [Validators.maxLength(200)]],
      slug: ['', [Validators.pattern(/^[a-z0-9-]+$/), Validators.maxLength(50)]],
      image: [''],
      isActive: [true]
    });
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.brandId = params['id'];
        this.loadBrand();
      }
    });
  }

  loadBrand() {
    this.loading = true;
    this.errorMessage = '';

    this.brandService.getBrand(this.brandId).subscribe({
      next: (response) => {
        if (response.success) {
          this.populateForm(response.data);
        } else {
          this.errorMessage = 'Error al cargar la marca';
          this.toastService.show('Error al cargar la marca', 'error');
        }
        this.loading = false;
        this.forceUpdate();
      },
      error: (error) => {
        this.errorMessage = 'Error de conexión. Verifica tu internet.';
        this.toastService.show('Error al cargar la marca', 'error');
        this.loading = false;
        this.forceUpdate();
      }
    });
  }

  populateForm(brand: Brand) {
    this.brandForm.patchValue({
      name: brand.name,
      description: brand.description || '',
      slug: brand.slug || '',
      isActive: brand.isActive !== undefined ? brand.isActive : true
    });

    if (brand.image) {
      this.existingImage = brand.image;
    }
  }

  generateSlug() {
    const name = this.brandForm.get('name')?.value;
    if (name) {
      const slug = name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim();
      
      this.brandForm.patchValue({ slug });
    }
  }

  onImageSelected(files: File[]) {
    if (files.length > 0) {
      this.selectedImageFile = files[0];
    }
  }

  onImageRemoved() {
    this.selectedImageFile = null;
  }

  onExistingImageRemoved() {
    this.existingImage = null;
  }

  onImageValidationError(errors: string[]) {
    errors.forEach(error => {
      this.toastService.show(error, 'error');
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.brandForm.get(fieldName);
    if (field && field.invalid && field.touched) {
      if (field.errors?.['required']) {
        return 'Este campo es requerido';
      }
      if (field.errors?.['minlength']) {
        return `Mínimo ${field.errors['minlength'].requiredLength} caracteres`;
      }
      if (field.errors?.['maxlength']) {
        return `Máximo ${field.errors['maxlength'].requiredLength} caracteres`;
      }
      if (field.errors?.['pattern']) {
        return 'Formato inválido';
      }
    }
    return '';
  }

  onSubmit() {
    if (this.brandForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    const formData = this.brandForm.value;
    
    // Aquí normalmente subirías la imagen al servidor y obtendrías la URL
    // Por ahora usamos la imagen existente o un placeholder
    const imageUrl = this.existingImage || (this.selectedImageFile ? 'placeholder-url' : '');

    const brandData = {
      ...formData,
      image: imageUrl
    };

    const request = this.isEditMode 
      ? this.brandService.updateBrand(this.brandId, brandData as UpdateBrandRequest)
      : this.brandService.createBrand(brandData as CreateBrandRequest);

    request.subscribe({
      next: (response) => {
        if (response.success) {
          const message = this.isEditMode ? 'Marca actualizada exitosamente' : 'Marca creada exitosamente';
          this.toastService.show(message, 'success');
          this.router.navigate(['/dashboard/brands']);
        } else {
          this.errorMessage = 'Error al guardar la marca';
          this.toastService.show('Error al guardar la marca', 'error');
        }
        this.isSubmitting = false;
        this.forceUpdate();
      },
      error: (error) => {
        console.error('Error guardando marca:', error);
        this.errorMessage = 'Error de conexión. Verifica tu internet.';
        this.toastService.show('Error al guardar la marca', 'error');
        this.isSubmitting = false;
        this.forceUpdate();
      }
    });
  }

  onCancel() {
    this.router.navigate(['/dashboard/brands']);
  }

  markFormGroupTouched() {
    Object.keys(this.brandForm.controls).forEach(key => {
      const control = this.brandForm.get(key);
      control?.markAsTouched();
    });
  }

  forceUpdate() {
    this.ngZone.run(() => {
      this.cdr.detectChanges();
    });
  }
} 