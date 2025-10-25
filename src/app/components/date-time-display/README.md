# DateTimeDisplayComponent

Un componente reutilizable para mostrar fechas y horas con iconos personalizados.

## Características

- 📅 **Icono de calendario** para la fecha
- 🕐 **Icono de reloj** para la hora
- 🎨 **Personalizable** con clases CSS
- 📱 **Responsive** y accesible
- 🌍 **Localización** en español

## Uso Básico

```html
<app-date-time-display [date]="order.createdAt"></app-date-time-display>
```

## Propiedades

| Propiedad | Tipo | Default | Descripción |
|-----------|------|---------|-------------|
| `date` | `string \| Date \| null` | `null` | Fecha a mostrar |
| `format` | `'short' \| 'medium' \| 'long'` | `'medium'` | Formato de fecha |
| `showIcons` | `boolean` | `true` | Mostrar iconos |
| `showSeparator` | `boolean` | `true` | Mostrar separador (•) |
| `showDate` | `boolean` | `true` | Mostrar fecha |
| `showTime` | `boolean` | `true` | Mostrar hora |
| `containerClass` | `string` | `'text-sm'` | Clases del contenedor |
| `dateClass` | `string` | `''` | Clases de la fecha |
| `timeClass` | `string` | `''` | Clases de la hora |
| `iconClass` | `string` | `''` | Clases de los iconos |

## Ejemplos de Uso

### Uso Básico
```html
<app-date-time-display [date]="order.createdAt"></app-date-time-display>
```

### Solo Fecha
```html
<app-date-time-display 
  [date]="order.createdAt" 
  [showTime]="false">
</app-date-time-display>
```

### Solo Hora
```html
<app-date-time-display 
  [date]="order.createdAt" 
  [showDate]="false">
</app-date-time-display>
```

### Sin Iconos
```html
<app-date-time-display 
  [date]="order.createdAt" 
  [showIcons]="false">
</app-date-time-display>
```

### Personalizado
```html
<app-date-time-display 
  [date]="order.createdAt" 
  format="long"
  containerClass="text-lg font-bold"
  dateClass="text-blue-600"
  timeClass="text-green-600"
  iconClass="text-purple-500">
</app-date-time-display>
```

## Formatos de Fecha

- **short**: `18/10/25` (dd/MM/yy)
- **medium**: `18/10/2025` (dd/MM/yyyy)
- **long**: `vie, 18 oct 2025` (weekday, dd MMM yyyy)

## Formato de Hora

Siempre en formato 24 horas: `14:30`

## Estados de Error

Si la fecha es inválida o nula, se muestra:
- Fecha: `--/--/----`
- Hora: `--:--`
