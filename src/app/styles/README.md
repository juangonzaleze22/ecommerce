# Estilos Globales de PrimeNG

Este archivo documenta los estilos globales aplicados a los componentes de PrimeNG en la aplicación.

## Ubicación
Los estilos se encuentran en `src/styles.css` y se aplican globalmente a toda la aplicación.

## Componentes Estilizados

### 1. Modales (p-dialog)
- **Overlay**: Fondo oscuro con blur (rgba(0, 0, 0, 0.8))
- **Panel**: Fondo blanco con bordes redondeados y sombra
- **Header/Footer**: Bordes separadores y padding consistente

### 2. Botones (p-button)
- **Danger**: Rojo (#dc2626) con hover más oscuro
- **Text**: Gris con bordes y hover suave

### 3. Inputs (p-inputtext, p-dropdown)
- **Bordes**: Gris claro con focus azul
- **Border-radius**: 0.5rem para consistencia
- **Focus**: Sombra azul sutil

### 4. Tablas (p-datatable)
- **Header**: Fondo gris claro con bordes
- **Filas**: Hover suave y bordes separadores
- **Border-radius**: 0.5rem en el contenedor

### 5. Mensajes (p-message)
- **Success**: Verde claro
- **Error**: Rojo claro
- **Warning**: Amarillo claro
- **Info**: Azul claro

### 6. Otros Componentes
- **Tooltips**: Bordes redondeados y sombra
- **Overlays**: Bordes y sombras consistentes
- **Menús**: Estilo moderno con hover
- **Paginación**: Estilo limpio con highlight azul
- **Sliders**: Bordes redondeados
- **Checkboxes/Radio**: Bordes y estados consistentes

## Colores Utilizados

### Primarios
- **Azul**: #3b82f6 (focus, highlights)
- **Rojo**: #dc2626 (danger buttons)
- **Gris**: #374151 (text)

### Fondos
- **Blanco**: #ffffff (modals, content)
- **Gris claro**: #f9fafb (headers, hover)
- **Gris muy claro**: #f3f4f6 (hover states)

### Bordes
- **Gris claro**: #d1d5db (default borders)
- **Gris medio**: #e5e7eb (separators)

## Convenciones

1. **Border-radius**: 0.5rem para inputs, 0.75rem para modales
2. **Padding**: 1.5rem para modales, 0.75rem-1rem para otros
3. **Sombras**: Consistente con Tailwind (0 25px 50px -12px rgba(0, 0, 0, 0.25))
4. **Z-index**: 9999 para overlay, 10000 para modales

## Uso

Los estilos se aplican automáticamente a todos los componentes de PrimeNG. Para componentes específicos, usar las clases CSS correspondientes:

```html
<!-- Modal con estilos personalizados -->
<p-dialog styleClass="delete-confirmation-dialog">
  <!-- Contenido -->
</p-dialog>

<!-- Botón con estilos personalizados -->
<p-button styleClass="p-button-danger">
  Eliminar
</p-button>
```

## Mantenimiento

Para agregar nuevos estilos:
1. Agregar al archivo `src/styles.css`
2. Seguir las convenciones establecidas
3. Documentar cambios aquí
4. Probar en diferentes componentes 