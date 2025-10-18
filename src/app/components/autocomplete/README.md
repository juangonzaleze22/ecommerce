# Componente Autocomplete

Este componente proporciona funcionalidad de autocompletado para búsquedas de productos en el navbar.

## Características

- **Búsqueda en tiempo real**: Muestra sugerencias mientras el usuario escribe
- **Debounce**: Espera 300ms después de que el usuario deje de escribir para hacer la búsqueda
- **Navegación con teclado**: Usa las flechas arriba/abajo para navegar por las sugerencias
- **Selección con Enter**: Selecciona la sugerencia actual o ejecuta la búsqueda
- **Cierre con Escape**: Cierra las sugerencias
- **Cierre automático**: Se cierra al hacer clic fuera del componente
- **Estados de carga**: Muestra un spinner mientras busca
- **Sin resultados**: Muestra un mensaje cuando no hay resultados

## Uso

```html
<app-autocomplete 
  placeholder="Buscar productos..."
  (search)="onSearch($event)"
  (suggestionSelected)="onSuggestionSelected($event)"
></app-autocomplete>
```

## Inputs

- `placeholder` (string): Texto del placeholder del input (opcional, por defecto: "Buscar productos...")

## Outputs

- `search` (string): Se emite cuando el usuario ejecuta una búsqueda (Enter o clic en el botón)
- `suggestionSelected` (Product): Se emite cuando el usuario selecciona una sugerencia

## Funcionalidad

### Búsqueda automática
- Se activa después de escribir 3 o más caracteres
- Usa el endpoint específico `GET /api/products/search` con parámetros:
  - `q`: término de búsqueda (requerido)
  - `page`: página para paginación (opcional, default: 1)
  - `limit`: límite de resultados (opcional, default: 10)
- Muestra hasta 10 sugerencias por página
- Soporte para cargar más resultados con paginación

### Navegación con teclado
- **Flecha abajo**: Selecciona la siguiente sugerencia
- **Flecha arriba**: Selecciona la sugerencia anterior
- **Enter**: Selecciona la sugerencia actual o ejecuta la búsqueda
- **Escape**: Cierra las sugerencias

### Interfaz visual
- Muestra imagen, nombre, categoría y precio de cada producto
- Resalta la sugerencia seleccionada con el teclado
- Efectos hover en las sugerencias
- Spinner de carga durante la búsqueda
- Mensaje cuando no hay resultados
- Botón "Cargar más resultados" cuando hay paginación disponible

## Integración con el Navbar

El componente está integrado en el navbar y:
1. Navega a `/products` con el término de búsqueda como query parameter
2. Cuando se selecciona una sugerencia, navega a `/products` con el nombre del producto como búsqueda

## Dependencias

- `ProductService`: Para realizar las búsquedas
  - `searchProductsAutocomplete()`: Método específico para autocomplete con paginación
- `FormsModule`: Para el two-way binding del input
- `CommonModule`: Para las directivas de Angular

## Endpoint utilizado

```
GET /api/products/search
```

**Parámetros:**
- `q`: término de búsqueda (requerido)
- `page`: página para paginación (opcional, default: 1)
- `limit`: límite de resultados (opcional, default: 10)

**Respuesta:**
```json
{
  "success": true,
  "data": [Product[]],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 50,
    "itemsPerPage": 10,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
``` 