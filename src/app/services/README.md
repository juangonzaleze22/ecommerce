# ProductOptionsService

Este servicio proporciona opciones reutilizables para productos como tamaños, colores y tallas de zapatos.

## Uso

### Importar el servicio

```typescript
import { ProductOptionsService, ProductOption } from '../../services/product-options.service';

constructor(private productOptionsService: ProductOptionsService) {}
```

### Obtener opciones individuales

```typescript
// Obtener tamaños de ropa
const sizes: ProductOption[] = this.productOptionsService.getSizes();

// Obtener colores
const colors: ProductOption[] = this.productOptionsService.getColors();

// Obtener tallas de zapatos
const shoeSizes: ProductOption[] = this.productOptionsService.getShoeSizes();
```

### Obtener todas las opciones de una vez

```typescript
const allOptions = this.productOptionsService.getAllOptions();
// allOptions.sizes
// allOptions.colors
// allOptions.shoeSizes
```

### Agregar nuevas opciones dinámicamente

```typescript
// Agregar un nuevo tamaño
this.productOptionsService.addSize('XXXL');

// Agregar un nuevo color
this.productOptionsService.addColor('Naranja');

// Agregar una nueva talla de zapato
this.productOptionsService.addShoeSize('47');
```

## Estructura de ProductOption

```typescript
interface ProductOption {
  value: string;  // Valor que se guarda en la base de datos
  label: string;  // Texto que se muestra al usuario
}
```

## Ejemplo completo en un componente

```typescript
import { Component, OnInit } from '@angular/core';
import { ProductOptionsService, ProductOption } from '../../services/product-options.service';

@Component({
  selector: 'app-my-component',
  template: `
    <div>
      <h3>Tamaños disponibles:</h3>
      <div *ngFor="let size of sizes">
        <input type="checkbox" [value]="size.value" 
               (change)="toggleSize(size.value)">
        {{ size.label }}
      </div>
    </div>
  `
})
export class MyComponent implements OnInit {
  sizes: ProductOption[] = [];
  selectedSizes: string[] = [];

  constructor(private productOptionsService: ProductOptionsService) {}

  ngOnInit() {
    this.sizes = this.productOptionsService.getSizes();
  }

  toggleSize(sizeValue: string) {
    const index = this.selectedSizes.indexOf(sizeValue);
    if (index > -1) {
      this.selectedSizes.splice(index, 1);
    } else {
      this.selectedSizes.push(sizeValue);
    }
  }
}
``` 