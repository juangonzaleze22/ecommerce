# Módulo de Categorías

Este módulo permite gestionar las categorías de productos en el dashboard administrativo.

## Estructura

```
src/app/pages/dashboard/categories/
├── categories.component.ts          # Lista principal de categorías
├── categories.component.html        # Template de la lista
├── add-category/
│   ├── add-category.component.ts    # Formulario de crear/editar
│   └── add-category.component.html  # Template del formulario
└── README.md                        # Esta documentación
```

## Funcionalidades

### Lista de Categorías (`categories.component`)
- **Vista en grid**: Muestra categorías en un diseño de tarjetas
- **Información mostrada**:
  - Nombre de la categoría
  - Descripción (si existe)
  - Slug (URL amigable)
  - Estado (Activa/Inactiva)
  - Fecha de creación
- **Acciones**:
  - Crear nueva categoría
  - Editar categoría existente
  - Eliminar categoría (con confirmación)
- **Estados**:
  - Loading con spinner
  - Error con mensaje descriptivo
  - Estado vacío con call-to-action

### Formulario de Categoría (`add-category.component`)
- **Modo dual**: Crear nueva categoría o editar existente
- **Campos**:
  - **Nombre**: Requerido, 2-50 caracteres
  - **Descripción**: Opcional, máximo 200 caracteres
  - **Slug**: Opcional, solo letras minúsculas, números y guiones
  - **Estado activo**: Checkbox para activar/desactivar
- **Funcionalidades**:
  - Generación automática de slug desde el nombre
  - Validación en tiempo real
  - Manejo de errores de validación
  - Estados de carga y envío

## Rutas

```typescript
// Rutas del módulo
{ path: 'categories', component: CategoriesComponent },
{ path: 'categories/add', component: AddCategoryComponent },
{ path: 'categories/edit/:id', component: AddCategoryComponent }
```

## Interfaz de Usuario

### Diseño Responsive
- **Mobile**: 1 columna
- **Tablet**: 2 columnas
- **Desktop**: 3-4 columnas

### Estilos Consistentes
- Mismo diseño que el módulo de productos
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
- `CategoryService`: Operaciones CRUD
- `ToastService`: Notificaciones
- `Router`: Navegación

### Componentes Reutilizables
- `InputComponent`: Campos de texto
- `TextareaComponent`: Campo de descripción
- `DeleteConfirmationModalComponent`: Confirmación de eliminación

## API Endpoints

El módulo utiliza los siguientes endpoints del `CategoryService`:

```typescript
// Obtener todas las categorías
GET /api/categories

// Obtener una categoría específica
GET /api/categories/:id

// Crear nueva categoría
POST /api/categories

// Actualizar categoría
PUT /api/categories/:id

// Eliminar categoría
DELETE /api/categories/:id

// Obtener categorías activas
GET /api/categories/active
```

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
2. Hacer clic en "Categorías" en el sidebar
3. Ver lista de categorías existentes

### Crear Categoría
1. Hacer clic en "Nueva Categoría"
2. Llenar el formulario
3. Hacer clic en "Crear"

### Editar Categoría
1. En la lista, hacer clic en "Editar"
2. Modificar los campos necesarios
3. Hacer clic en "Actualizar"

### Eliminar Categoría
1. En la lista, hacer clic en el botón de eliminar
2. Confirmar la acción en el modal
3. La categoría se elimina permanentemente

## Beneficios

✅ **Organización**: Mejor estructura de productos  
✅ **SEO**: URLs amigables con slugs  
✅ **Flexibilidad**: Categorías activas/inactivas  
✅ **Escalabilidad**: Fácil agregar nuevas categorías  
✅ **Consistencia**: Mismo estilo que otros módulos 