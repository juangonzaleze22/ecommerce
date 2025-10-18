# ConfirmationModalComponent

Un modal de confirmación genérico y reutilizable que puede ser usado para cualquier tipo de confirmación en la aplicación.

## Características

- **Genérico**: Puede ser usado para eliminar productos, categorías, usuarios, etc.
- **Personalizable**: Título, mensaje, colores y textos de botones configurables
- **Responsive**: Se adapta a diferentes tamaños de pantalla
- **Accesible**: Soporte para navegación por teclado y lectores de pantalla
- **Loading state**: Muestra estado de carga durante operaciones

## Uso

### Importar el componente

```typescript
import { ConfirmationModalComponent, ConfirmationModalData } from './components/confirmation-modal/confirmation-modal.component';
```

### Configurar los datos del modal

```typescript
deleteModalData: ConfirmationModalData = {
  title: 'Eliminar producto',
  message: '¿Estás seguro de que quieres eliminar el producto',
  entityName: 'Nombre del producto',
  entityType: 'producto',
  confirmText: 'Eliminar',
  cancelText: 'Cancelar',
  confirmColor: 'danger' // 'danger' | 'warning' | 'primary'
};
```

### Usar en el template

```html
<app-confirmation-modal
  [(visible)]="showDeleteModal"
  [data]="deleteModalData"
  [loading]="deleting"
  (confirm)="onConfirm()"
  (cancel)="onCancel()"
></app-confirmation-modal>
```

## Propiedades

### Inputs

- `visible: boolean` - Controla la visibilidad del modal
- `data: ConfirmationModalData` - Datos de configuración del modal
- `loading: boolean` - Estado de carga (opcional)

### Outputs

- `visibleChange: EventEmitter<boolean>` - Emite cambios en la visibilidad
- `confirm: EventEmitter<void>` - Emite cuando se confirma la acción
- `cancel: EventEmitter<void>` - Emite cuando se cancela la acción

## Interfaz ConfirmationModalData

```typescript
interface ConfirmationModalData {
  title: string;                    // Título del modal
  message: string;                  // Mensaje principal
  entityName?: string;              // Nombre de la entidad a eliminar
  entityType?: string;              // Tipo de entidad (ej: "producto", "categoría")
  confirmText?: string;             // Texto del botón confirmar
  cancelText?: string;              // Texto del botón cancelar
  confirmColor?: 'danger' | 'warning' | 'primary'; // Color del botón confirmar e icono
}
```

## Colores disponibles

- `danger` - Rojo (para eliminaciones)
- `warning` - Amarillo (para advertencias)
- `primary` - Azul (para confirmaciones generales)

## Ejemplos de uso

### Eliminar producto

```typescript
deleteModalData: ConfirmationModalData = {
  title: 'Eliminar producto',
  message: '¿Estás seguro de que quieres eliminar el producto',
  entityName: product.name,
  entityType: 'producto',
  confirmText: 'Eliminar',
  cancelText: 'Cancelar',
  confirmColor: 'danger'
};
```

### Desactivar categoría

```typescript
deleteModalData: ConfirmationModalData = {
  title: 'Desactivar categoría',
  message: '¿Estás seguro de que quieres desactivar la categoría',
  entityName: category.name,
  entityType: 'categoría',
  confirmText: 'Desactivar',
  cancelText: 'Cancelar',
  confirmColor: 'warning'
};
```

### Confirmar acción general

```typescript
deleteModalData: ConfirmationModalData = {
  title: 'Confirmar acción',
  message: '¿Estás seguro de que quieres realizar esta acción?',
  confirmText: 'Confirmar',
  cancelText: 'Cancelar',
  confirmColor: 'primary'
};
```

## Estilos

El modal usa PrimeNG Dialog con estilos personalizados de Tailwind CSS. Los colores y estilos se adaptan automáticamente según la configuración del `confirmColor`. 