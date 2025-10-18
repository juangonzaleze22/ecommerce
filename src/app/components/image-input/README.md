# Componente Image Input

Este componente maneja la subida de imágenes para productos con validaciones y limitaciones para evitar saturar la base de datos.

## Características

- **Límite de imágenes**: Máximo 5 imágenes por producto
- **Validación de tipos**: Solo acepta archivos de imagen (PNG, JPG, GIF)
- **Validación de tamaño**: Máximo 10MB por archivo
- **Preview en tiempo real**: Muestra las imágenes seleccionadas
- **Gestión de imágenes existentes**: Permite eliminar imágenes ya subidas
- **Contador visual**: Muestra el total de imágenes seleccionadas
- **Deshabilitación automática**: Se deshabilita cuando se alcanza el límite
- **Notificaciones de error**: Muestra errores de validación

## Uso

```html
<app-image-input 
  label="Imágenes del Producto" 
  placeholder="Haz clic para seleccionar imágenes"
  helpText="PNG, JPG, GIF hasta 10MB" 
  [existingImages]="existingImages"
  (filesSelected)="onFilesSelected($event)"
  (filesRemoved)="onFilesRemoved($event)"
  (existingImageRemoved)="onExistingImageRemoved($event)"
  (validationError)="onImageValidationError($event)">
</app-image-input>
```

## Inputs

- `label` (string): Etiqueta del campo (opcional, por defecto: "Imágenes")
- `placeholder` (string): Texto del placeholder (opcional)
- `helpText` (string): Texto de ayuda (opcional)
- `error` (string): Mensaje de error (opcional)
- `disabled` (boolean): Deshabilitar el componente (opcional)
- `maxFiles` (number): Número máximo de archivos (opcional, por defecto: 5)
- `maxFileSize` (number): Tamaño máximo por archivo en bytes (opcional, por defecto: 10MB)
- `existingImages` (string[]): Array de URLs de imágenes existentes (opcional)

## Outputs

- `filesSelected` (File[]): Se emite cuando se seleccionan archivos válidos
- `filesRemoved` (number): Se emite cuando se elimina un archivo (índice)
- `existingImageRemoved` (number): Se emite cuando se elimina una imagen existente (índice)
- `validationError` (string[]): Se emite cuando hay errores de validación

## Validaciones

### Límite de archivos
- **Máximo 5 imágenes** por producto (configurable)
- Considera tanto imágenes existentes como nuevas
- Se deshabilita automáticamente cuando se alcanza el límite

### Tipos de archivo
- Solo acepta archivos de imagen: `image/*`
- Formatos soportados: PNG, JPG, JPEG, GIF, WebP

### Tamaño de archivo
- **Máximo 10MB** por archivo (configurable)
- Validación en tiempo real

## Interfaz visual

### Contador de imágenes
- Muestra el total actual vs el máximo permitido
- Ejemplo: "Total de imágenes: 3/5"
- Indicador visual cuando se alcanza el límite

### Preview de imágenes
- Grid responsive de imágenes
- Botones de eliminación con hover
- Separación entre imágenes existentes y nuevas

### Estados del componente
- **Normal**: Permite selección de archivos
- **Límite alcanzado**: Deshabilitado con mensaje
- **Error**: Muestra mensajes de validación
- **Carga**: Spinner durante el procesamiento

## Gestión de memoria

- Usa `URL.createObjectURL()` para previews eficientes
- Libera automáticamente las URLs con `URL.revokeObjectURL()`
- Limpia recursos en `ngOnDestroy()`

## Ejemplo de implementación

```typescript
export class AddProductComponent {
  existingImages: string[] = [];
  selectedFiles: File[] = [];

  onFilesSelected(files: File[]) {
    this.selectedFiles = files;
  }

  onFilesRemoved(index: number) {
    this.selectedFiles.splice(index, 1);
  }

  onExistingImageRemoved(index: number) {
    this.existingImages.splice(index, 1);
  }

  onImageValidationError(errors: string[]) {
    errors.forEach(error => {
      this.toastService.show(error, 'error');
    });
  }
}
```

## Beneficios

✅ **Optimización de base de datos**: Evita saturación con límite de 5 imágenes  
✅ **Experiencia de usuario**: Feedback visual claro sobre límites  
✅ **Validación robusta**: Múltiples capas de validación  
✅ **Gestión de memoria**: Limpieza automática de recursos  
✅ **Responsive**: Funciona en todos los dispositivos  
✅ **Accesibilidad**: Soporte para navegación por teclado 