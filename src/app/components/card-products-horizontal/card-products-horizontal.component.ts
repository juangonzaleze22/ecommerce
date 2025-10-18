import { Component, Input } from '@angular/core';
import { Product } from '../../interfaces/product.interfaces';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-card-products-horizontal',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="flex bg-white rounded-lg shadow overflow-hidden mb-4">
      <!-- Imagen y badge -->
      <a class="relative w-60 flex-shrink-0 flex flex-col items-center justify-center p-4" [routerLink]="['/product', product.id]">
        <img [src]="product.images && product.images.length > 0 ? product.images[0] : '/public/images/placeholders/product-placeholder.svg'" [alt]="product.name || ''" class="w-44 h-44 object-contain rounded-lg bg-gray-100" [attr.view-transition-name]="'product-image-' + product.id">
        <span *ngIf="product.discount && product.discount > 0" class="absolute top-4 left-4 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">-{{ product.discount }}%</span>
        <span *ngIf="false" class="absolute bottom-4 left-4 bg-white text-red-600 text-xs font-bold px-2 py-1 rounded flex items-center gap-1"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3"></path><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2" fill="none"></circle></svg> ODD 00:00:00</span>
      </a>
      <!-- Info producto -->
      <div class="flex-1 p-6 flex flex-col justify-between">
        <div>
          <div class="flex items-center gap-2 mb-1">
            <ng-container *ngFor="let star of [1,2,3,4,5]; let i = index">
              <svg *ngIf="i < 4" class="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.967a1 1 0 00.95.69h4.178c.969 0 1.371 1.24.588 1.81l-3.385 2.46a1 1 0 00-.364 1.118l1.287 3.966c.3.922-.755 1.688-1.54 1.118l-3.385-2.46a1 1 0 00-1.175 0l-3.385 2.46c-.784.57-1.838-.196-1.54-1.118l1.287-3.966a1 1 0 00-.364-1.118L2.045 9.394c-.783-.57-.38-1.81.588-1.81h4.178a1 1 0 00.95-.69l1.286-3.967z"/></svg>
              <svg *ngIf="i >= 4" class="w-4 h-4 text-gray-300" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.967a1 1 0 00.95.69h4.178c.969 0 1.371 1.24.588 1.81l-3.385 2.46a1 1 0 00-.364 1.118l1.287 3.966c.3.922-.755 1.688-1.54 1.118l-3.385-2.46a1 1 0 00-1.175 0l-3.385 2.46c-.784.57-1.838-.196-1.54-1.118l1.287-3.966a1 1 0 00-.364-1.118L2.045 9.394c-.783-.57-.38-1.81.588-1.81h4.178a1 1 0 00.95-.69l1.286-3.967z"/></svg>
            </ng-container>
          </div>
          <a [routerLink]="['/product', product.id]" class="text-xl font-semibold text-gray-900 hover:underline">{{ product.name }}</a>
          <p class="text-gray-600 text-sm mb-2 line-clamp-2">{{ product.description }}</p>
        </div>
        <div class="flex items-end gap-4 mt-2">
          <div>
            <span class="text-2xl font-bold text-blue-700">{{ product.price | currency:'USD' }}</span>
            <span *ngIf="product.oldPrice && product.oldPrice > product.price" class="text-gray-400 line-through ml-2">{{ product.oldPrice | currency:'USD' }}</span>
          </div>
          <div class="flex gap-2 ml-auto">
            <button (click)="toggleFavorite()" [class.bg-red-100]="isFavorite" class="w-10 h-10 flex items-center justify-center rounded-full border border-gray-300 hover:bg-red-200 transition-all duration-200" title="Agregar a favoritos">
              <svg class="w-5 h-5" [attr.fill]="isFavorite ? 'red' : 'none'" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
            </button>
            <button (click)="shareWhatsApp()" class="w-10 h-10 flex items-center justify-center rounded-full border border-gray-300 hover:bg-gray-100 transition-all duration-200" title="Compartir">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path d="M4 12v2a4 4 0 004 4h8a4 4 0 004-4v-2"/>
                <path d="M16 6l-4-4-4 4M12 2v14"/>
              </svg>
            </button>
            <a [routerLink]="['/product', product.id]" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold text-sm flex items-center justify-center ml-2">Ver producto</a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class CardProductsHorizontalComponent {
  @Input() product!: Product;
  isFavorite: boolean = false; // Local state for favorite

  constructor(private cartService: CartService, private toast: ToastService) {}

  addToCart() {
    const product = this.cartService.createProductFromCard({
      id: this.product.id,
      name: this.product.name,
      price: this.product.price,
      oldPrice: this.product.oldPrice,
      image: this.product.images && this.product.images.length > 0 ? this.product.images[0] : '',
      discount: this.product.discount,
      rating: 5 // o el valor real si lo tienes
    });
    this.cartService.addToCart(product, 1);
    this.toast.show('Producto agregado al carrito', 'success');
  }

  toggleFavorite() {
    this.isFavorite = !this.isFavorite;
  }

  shareWhatsApp() {
    const url = window.location.origin + '/product/' + (this.product.id || '');
    let mensaje = `¡Mira este producto!%0A`;
    mensaje += `*${this.product.name}*%0A`;
    mensaje += `Precio: $${this.product.price}%0A`;
    if (this.product.description) mensaje += `${this.product.description}%0A`;
    const imagen = this.product.images && this.product.images.length > 0 ? this.product.images[0] : '';
    if (imagen) mensaje += `%0AImagen: ${imagen}`;
    mensaje += `%0A${url}`;
    const whatsappUrl = `https://wa.me/?text=${mensaje}`;
    window.open(whatsappUrl, '_blank');
  }
} 