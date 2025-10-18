# Paginación y Filtros - Módulo de Categorías

Este documento describe las funcionalidades de paginación y filtros implementadas en el módulo de categorías.

## Parámetros de Paginación

### Endpoint
```
GET /api/categories
```

### Parámetros Soportados

| Parámetro | Tipo | Default | Descripción |
|-----------|------|---------|-------------|
| `page` | number | 1 | Número de página (mínimo 1) |
| `limit` | number | 20 | Elementos por página (máximo 100) |
| `active` | boolean | false | Filtrar solo categorías activas |
| `sort` | string | 'asc' | Ordenamiento: 'asc' o 'desc' |

### Ejemplos de Uso

```typescript
// Obtener primera página con 20 elementos
GET /api/categories?page=1&limit=20

// Filtrar solo categorías activas
GET /api/categories?active=true

// Ordenar por nombre descendente
GET /api/categories?sort=desc

// Combinar filtros
GET /api/categories?page=2&limit=50&active=true&sort=asc
```

## Funcionalidades Implementadas

### 1. Paginación
- **Navegación por páginas**: Botones anterior/siguiente
- **Números de página**: Navegación directa a páginas específicas
- **Información de resultados**: "Mostrando X-Y de Z categorías"
- **Scroll automático**: Vuelve al inicio al cambiar de página

### 2. Filtros
- **Estado de categoría**: Todos / Activas / Inactivas
- **Ordenamiento**: A-Z / Z-A
- **Elementos por página**: 10, 20, 50, 100

### 3. Controles de Interfaz
- **Selectores intuitivos**: Dropdowns para cada filtro
- **Reset automático**: Al cambiar filtros, vuelve a la página 1
- **Estados visuales**: Loading, error, vacío
- **Responsive**: Funciona en todos los dispositivos

## Estructura de Respuesta

```typescript
interface PaginatedCategoriesResponse {
  success: boolean;
  data: Category[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}
```

## Componentes Utilizados

### CategoryService
```typescript
getCategoriesPaginated(
  page: number = 1,
  limit: number = 20,
  active?: boolean,
  sort: string = 'asc'
): Observable<PaginatedCategoriesResponse>
```

### PaginationComponent
- Maneja la navegación entre páginas
- Muestra números de página con ellipsis
- Botones anterior/siguiente
- Estados disabled para límites

## Flujo de Datos

1. **Inicialización**: Carga primera página con filtros por defecto
2. **Cambio de filtro**: Reset a página 1 y recarga datos
3. **Cambio de página**: Mantiene filtros y carga nueva página
4. **Actualización**: Recarga datos después de operaciones CRUD

## Validaciones

### Frontend
- **Página mínima**: 1
- **Límite máximo**: 100
- **Ordenamiento válido**: 'asc' o 'desc'
- **Estado válido**: boolean o undefined

### Backend (esperado)
- **Validación de parámetros**: Tipos y rangos
- **Límites de seguridad**: Máximo 100 elementos por página
- **Ordenamiento seguro**: Solo campos permitidos

## Optimizaciones

### Performance
- **Lazy loading**: Carga bajo demanda
- **TrackBy**: Optimización de *ngFor
- **Change detection**: Optimizado con ChangeDetectorRef
- **Debounce**: Evita múltiples requests

### UX
- **Loading states**: Spinners durante carga
- **Error handling**: Mensajes claros de error
- **Empty states**: Mensajes cuando no hay resultados
- **Smooth transitions**: Animaciones suaves

## Configuración

### Valores por Defecto
```typescript
currentPage = 1;
itemsPerPage = 20;
activeFilter = undefined; // Todos
sortOrder = 'asc';
```

### Límites
```typescript
const MAX_ITEMS_PER_PAGE = 100;
const MIN_PAGE = 1;
const VALID_SORT_ORDERS = ['asc', 'desc'];
```

## Uso en el Frontend

### Filtros Disponibles
1. **Estado**: Dropdown con opciones "Todos", "Activas", "Inactivas"
2. **Ordenamiento**: Dropdown con opciones "A-Z", "Z-A"
3. **Elementos por página**: Dropdown con opciones 10, 20, 50, 100

### Navegación
- **Botones de página**: Números directos y ellipsis
- **Anterior/Siguiente**: Navegación secuencial
- **Información**: Contador de resultados actuales

## Beneficios

✅ **Escalabilidad**: Maneja grandes volúmenes de datos  
✅ **Performance**: Carga solo datos necesarios  
✅ **UX**: Navegación intuitiva y rápida  
✅ **Flexibilidad**: Múltiples opciones de filtrado  
✅ **Consistencia**: Mismo patrón que otros módulos 