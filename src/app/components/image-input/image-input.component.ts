import { Component, Input, Output, EventEmitter, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-image-input',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">{{ label }}</label>
        <div class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
          <input 
            type="file" 
            multiple 
            accept="image/*"
            (change)="onFileSelected($event)"
            class="hidden"
            [id]="inputId"
            [disabled]="disabled || (existingImages.length + selectedFiles.length >= maxFiles)"
          >
          <label [for]="inputId" class="cursor-pointer" [class.cursor-not-allowed]="disabled || (existingImages.length + selectedFiles.length >= maxFiles)">
            <svg class="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
              <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <p class="mt-2 text-sm text-gray-600">{{ placeholder }}</p>
            <p class="text-xs text-gray-500">{{ helpText }}</p>
            <p class="text-xs text-gray-400 mt-1">Máximo {{ maxFiles }} imágenes</p>
          </label>
        </div>
      </div>

      <!-- Contador de imágenes -->
      <div class="flex justify-between items-center text-sm text-gray-600">
        <span>Total de imágenes: {{ existingImages.length + selectedFiles.length }}/{{ maxFiles }}</span>
        <span *ngIf="existingImages.length + selectedFiles.length >= maxFiles" class="text-red-500 text-xs">
          Límite alcanzado
        </span>
      </div>

      <!-- Imágenes existentes -->
      <div *ngIf="existingImages.length > 0" class="space-y-2">
        <h4 class="text-sm font-medium text-gray-700">Imágenes existentes:</h4>
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <div *ngFor="let image of existingImages; let i = index" class="relative group">
            <img [src]="image" alt="Existing" class="w-full h-32 object-cover rounded-lg">
            <button 
              type="button"
              (click)="removeExistingImage(i)"
              class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Preview de nuevas imágenes -->
      <div *ngIf="previewImages.length > 0" class="space-y-2">
        <h4 class="text-sm font-medium text-gray-700">Nuevas imágenes:</h4>
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <div *ngFor="let image of previewImages; let i = index" class="relative group">
            <img [src]="image" alt="Preview" class="w-full h-32 object-cover rounded-lg">
            <button 
              type="button"
              (click)="removeImage(i)"
              class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Mensaje de error -->
      <p *ngIf="error" class="text-sm text-red-600">{{ error }}</p>
    </div>
  `,
  styles: []
})
export class ImageInputComponent implements OnDestroy {
  @Input() label = 'Imágenes';
  @Input() placeholder = 'Haz clic para seleccionar imágenes';
  @Input() helpText = 'PNG, JPG, GIF hasta 10MB';
  @Input() error?: string;
  @Input() disabled?: boolean;
  @Input() maxFiles = 5;
  @Input() maxFileSize = 10 * 1024 * 1024; // 10MB
  @Input() existingImages: string[] = [];

  @Output() filesSelected = new EventEmitter<File[]>();
  @Output() filesRemoved = new EventEmitter<number>();
  @Output() existingImageRemoved = new EventEmitter<number>();
  @Output() validationError = new EventEmitter<string[]>();

  selectedFiles: File[] = [];
  previewImages: string[] = [];
  inputId = `image-input-${Math.random().toString(36).substr(2, 9)}`;

  constructor(private cdr: ChangeDetectorRef) {}

  onFileSelected(event: any) {
    const files = event.target.files;
    if (files) {
      const validFiles: File[] = [];
      const errors: string[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // Verificar tipo de archivo
        if (!file.type.startsWith('image/')) {
          errors.push(`${file.name} no es una imagen válida`);
          continue;
        }

        // Verificar tamaño
        if (file.size > this.maxFileSize) {
          errors.push(`${file.name} es demasiado grande (máximo ${this.maxFileSize / (1024 * 1024)}MB)`);
          continue;
        }

        // Verificar número máximo de archivos (incluyendo existentes)
        const totalImages = this.existingImages.length + this.selectedFiles.length + validFiles.length;
        if (totalImages >= this.maxFiles) {
          errors.push(`Máximo ${this.maxFiles} imágenes permitidas (${this.existingImages.length} existentes + ${this.selectedFiles.length} nuevas)`);
          break;
        }

        validFiles.push(file);
      }

      // Mostrar errores si los hay
      if (errors.length > 0) {
        this.validationError.emit(errors);
      }

      // Procesar archivos válidos
      this.processFiles(validFiles);
      this.filesSelected.emit(this.selectedFiles);
    }
  }

  private processFiles(files: File[]) {
    files.forEach(file => {
      this.selectedFiles.push(file);
      
      // Crear preview usando URL.createObjectURL para mejor rendimiento
      const imageUrl = URL.createObjectURL(file);
      this.previewImages.push(imageUrl);
    });
    
    // Forzar la detección de cambios
    this.cdr.detectChanges();
  }

  removeImage(index: number) {
    // Liberar la URL del objeto para evitar memory leaks
    if (this.previewImages[index]) {
      URL.revokeObjectURL(this.previewImages[index]);
    }
    
    this.selectedFiles.splice(index, 1);
    this.previewImages.splice(index, 1);
    this.filesRemoved.emit(index);
    
    // Forzar la detección de cambios
    this.cdr.detectChanges();
  }

  removeExistingImage(index: number) {
    this.existingImageRemoved.emit(index);
  }

  clearAll() {
    // Liberar todas las URLs de objetos
    this.previewImages.forEach(url => {
      URL.revokeObjectURL(url);
    });
    
    this.selectedFiles = [];
    this.previewImages = [];
    
    // Forzar la detección de cambios
    this.cdr.detectChanges();
  }

  getFiles(): File[] {
    return this.selectedFiles;
  }

  // Limpiar recursos cuando el componente se destruye
  ngOnDestroy() {
    this.clearAll();
  }
} 