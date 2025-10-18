# Módulo de Marcas

Este módulo permite gestionar las marcas de productos en el sistema, siguiendo el mismo patrón de diseño y funcionalidad que el módulo de categorías.

## Características

### Funcionalidades Principales
- **Listado de marcas** con paginación y filtros
- **Creación de nuevas marcas** con formulario completo
- **Edición de marcas existentes** con pre-carga de datos
- **Eliminación de marcas** con confirmación modal
- **Búsqueda en tiempo real** con debounce
- **Filtros por estado** (Activas/Inactivas/Todas)
- **Ordenamiento** (Ascendente/Descendente)

### Campos de Marca
- **Nombre**: Requerido, 2-50 caracteres
- **Descripción**: Opcional, máximo 200 caracteres
- **Slug**: Opcional, generación automática disponible
- **Imagen**: Opcional, máximo 1 imagen
- **Estado**: Activa/Inactiva

## Estructura de Archivos

```
src/app/pages/dashboard/brands/
├── brands.component.ts          # Componente principal (listado)
├── brands.component.html        # Template del listado
├── add-brand/
│   ├── add-brand.component.ts   # Componente de creación/edición
│   └── add-brand.component.html # Template del formulario
└── README.md                    # Este archivo
```

## Componentes

### BrandsComponent
- **Propósito**: Listado principal de marcas
- **Funcionalidades**: 
  - Paginación
  - Filtros y búsqueda
  - Acciones CRUD
  - Estados de carga y error

### AddBrandComponent
- **Propósito**: Creación y edición de marcas
- **Funcionalidades**:
  - Formulario reactivo con validaciones
  - Generación automática de slug
  - Subida de imágenes
  - Modo creación/edición

## Servicios

### BrandService
Endpoints utilizados:
- `GET /api/brands` - Listado con paginación
- `GET /api/brands/:id` - Obtener marca específica
- `POST /api/brands` - Crear nueva marca
- `PUT /api/brands/:id` - Actualizar marca
- `DELETE /api/brands/:id` - Eliminar marca
- `GET /api/brands/active` - Marcas activas

## Interfaces

### Brand
```typescript
interface Brand {
  _id: string;
  name: string;
  description?: string;
  slug?: string;
  image?: string;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
```

## Diseño y UX

### Layout Responsivo
- **Mobile**: 1 columna
- **Tablet**: 2 columnas
- **Desktop**: 3-4 columnas

### Estilos Consistentes
- Mismo diseño que el módulo de categorías
- Colores primarios del tema
- Iconos SVG consistentes
- Transiciones suaves

### Estados Visuales
- **Hover**: Efectos en tarjetas y botones
- **Loading**: Spinners animados
- **Error**: Mensajes en rojo con iconos
- **Success**: Notificaciones toast

## Validaciones

### Nombre
- Requerido
- Mínimo 2 caracteres
- Máximo 50 caracteres

### Descripción
- Opcional
- Máximo 200 caracteres

### Slug
- Opcional
- Solo letras minúsculas, números y guiones
- Máximo 50 caracteres
- Generación automática disponible

## Integración

### Servicios Utilizados
- `BrandService`: Operaciones CRUD
- `ToastService`: Notificaciones
- `Router`: Navegación

### Componentes Reutilizables
- `InputComponent`: Campos de texto
- `TextareaComponent`: Campo de descripción
- `ImageInputComponent`: Subida de imágenes
- `ConfirmationModalComponent`: Confirmación de eliminación
- `PaginationComponent`: Paginación

## Características Técnicas

### Performance
- **TrackBy**: Optimización de `*ngFor`
- **Lazy Loading**: Carga bajo demanda
- **Change Detection**: Optimizado con `ChangeDetectorRef`

### Accesibilidad
- **ARIA labels**: Etiquetas descriptivas
- **Keyboard navigation**: Navegación por teclado
- **Focus management**: Manejo de focus en formularios

### UX/UI
- **Feedback inmediato**: Validaciones en tiempo real
- **Estados claros**: Loading, error, success
- **Navegación intuitiva**: Breadcrumbs y botones de volver

## Uso

### Navegación
1. Acceder al dashboard
2. Hacer clic en "Marcas" en el sidebar
3. Usar los filtros y búsqueda para encontrar marcas
4. Hacer clic en "Agregar Marca" para crear una nueva
5. Usar los botones de acción para editar o eliminar

### Creación de Marca
1. Hacer clic en "Agregar Marca"
2. Completar el formulario
3. Opcionalmente generar slug automáticamente
4. Subir imagen si es necesario
5. Guardar

### Edición de Marca
1. Hacer clic en el botón de editar en la tabla
2. Modificar los campos necesarios
3. Guardar cambios

### Eliminación de Marca
1. Hacer clic en el botón de eliminar
2. Confirmar en el modal
3. La marca se elimina permanentemente

## Rutas

- `/dashboard/brands` - Listado de marcas
- `/dashboard/brands/add` - Crear nueva marca
- `/dashboard/brands/edit/:id` - Editar marca existente 