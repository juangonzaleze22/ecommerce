import { Component, Input, Output, EventEmitter, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-profile-image-input',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-3">
      <label class="block text-sm font-medium text-gray-700">{{ label }}</label>
      
      <div class="flex items-center gap-4">
        <!-- Imagen actual/preview -->
        <div class="relative">
          <div class="w-20 h-20 rounded-full overflow-hidden border-2 border-gray-200 bg-gray-50 flex items-center justify-center">
            @if (previewImage) {
              <img [src]="previewImage" alt="Preview" class="w-full h-full object-cover">
            } @else if (currentImage) {
              <img [src]="currentImage" alt="Current" class="w-full h-full object-cover">
            } @else {
              <svg class="w-8 h-8 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"></path>
              </svg>
            }
          </div>
          
          <!-- Botón de eliminar si hay preview -->
          @if (previewImage) {
            <button 
              type="button"
              (click)="removeImage()"
              class="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center hover:bg-red-600 transition-colors"
            >
              <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          }
        </div>

        <!-- Botón de selección -->
        <div class="flex-1">
          <input 
            type="file" 
            accept="image/*"
            (change)="onFileSelected($event)"
            class="hidden"
            [id]="inputId"
            [disabled]="disabled"
          >
          <label 
            [for]="inputId" 
            class="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            [class.cursor-not-allowed]="disabled"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
            </svg>
            {{ previewImage ? 'Cambiar imagen' : 'Seleccionar imagen' }}
          </label>
          <p class="text-xs text-gray-500 mt-1">{{ helpText }}</p>
        </div>
      </div>

      <!-- Mensaje de error -->
      <p *ngIf="error" class="text-sm text-red-600">{{ error }}</p>
    </div>
  `,
  styles: []
})
export class ProfileImageInputComponent implements OnDestroy {
  @Input() label = 'Foto de perfil';
  @Input() placeholder = 'Haz clic para seleccionar una imagen';
  @Input() helpText = 'PNG, JPG, GIF hasta 5MB';
  @Input() error?: string;
  @Input() disabled?: boolean;
  @Input() currentImage?: string;
  @Input() maxFileSize = 5 * 1024 * 1024; // 5MB

  @Output() fileSelected = new EventEmitter<File | null>();
  @Output() validationError = new EventEmitter<string>();

  selectedFile: File | null = null;
  previewImage: string | null = null;
  inputId = `profile-image-input-${Math.random().toString(36).substr(2, 9)}`;

  constructor(private cdr: ChangeDetectorRef) {}

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      // Verificar tipo de archivo
      if (!file.type.startsWith('image/')) {
        this.validationError.emit(`${file.name} no es una imagen válida`);
        return;
      }

      // Verificar tamaño
      if (file.size > this.maxFileSize) {
        this.validationError.emit(`${file.name} es demasiado grande (máximo ${this.maxFileSize / (1024 * 1024)}MB)`);
        return;
      }

      // Limpiar imagen anterior si existe
      if (this.previewImage) {
        URL.revokeObjectURL(this.previewImage);
      }

      this.selectedFile = file;
      this.previewImage = URL.createObjectURL(file);
      this.fileSelected.emit(file);
      
      // Forzar la detección de cambios
      this.cdr.detectChanges();
    }
  }

  removeImage() {
    if (this.previewImage) {
      URL.revokeObjectURL(this.previewImage);
    }
    
    this.selectedFile = null;
    this.previewImage = null;
    this.fileSelected.emit(null);
    
    // Limpiar el input
    const input = document.getElementById(this.inputId) as HTMLInputElement;
    if (input) {
      input.value = '';
    }
    
    // Forzar la detección de cambios
    this.cdr.detectChanges();
  }

  getFile(): File | null {
    return this.selectedFile;
  }

  // Limpiar recursos cuando el componente se destruye
  ngOnDestroy() {
    if (this.previewImage) {
      URL.revokeObjectURL(this.previewImage);
    }
  }
}
