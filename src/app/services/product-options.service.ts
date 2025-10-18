import { Injectable } from '@angular/core';

export interface ProductOption {
  value: string;
  label: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProductOptionsService {

  constructor() { }

  getSizes(): ProductOption[] {
    return [
      { value: 'XS', label: 'XS' },
      { value: 'S', label: 'S' },
      { value: 'M', label: 'M' },
      { value: 'L', label: 'L' },
      { value: 'XL', label: 'XL' },
      { value: 'XXL', label: 'XXL' }
    ];
  }

  getColors(): ProductOption[] {
    return [
      { value: '#000000', label: 'Negro' },
      { value: '#FFFFFF', label: 'Blanco' },
      { value: '#FF0000', label: 'Rojo' },
      { value: '#0000FF', label: 'Azul' },
      { value: '#008000', label: 'Verde' },
      { value: '#FFFF00', label: 'Amarillo' },
      { value: '#808080', label: 'Gris' },
      { value: '#8B4513', label: 'Marrón' },
      { value: '#FFC0CB', label: 'Rosa' },
      { value: '#800080', label: 'Morado' }
    ];
  }

  getShoeSizes(): ProductOption[] {
    return [
      { value: '35', label: '35' },
      { value: '36', label: '36' },
      { value: '37', label: '37' },
      { value: '38', label: '38' },
      { value: '39', label: '39' },
      { value: '40', label: '40' },
      { value: '41', label: '41' },
      { value: '42', label: '42' },
      { value: '43', label: '43' },
      { value: '44', label: '44' },
      { value: '45', label: '45' },
      { value: '46', label: '46' }
    ];
  }

  // Método para obtener todas las opciones de una vez
  getAllOptions() {
    return {
      sizes: this.getSizes(),
      colors: this.getColors(),
      shoeSizes: this.getShoeSizes()
    };
  }

  // Método para agregar nuevas opciones dinámicamente
  addSize(size: string) {
    const sizes = this.getSizes();
    if (!sizes.find(s => s.value === size)) {
      sizes.push({ value: size, label: size });
    }
  }

  addColor(color: string) {
    const colors = this.getColors();
    if (!colors.find(c => c.value === color)) {
      colors.push({ value: color, label: color });
    }
  }

  addShoeSize(size: string) {
    const shoeSizes = this.getShoeSizes();
    if (!shoeSizes.find(s => s.value === size)) {
      shoeSizes.push({ value: size, label: size });
    }
  }
} 