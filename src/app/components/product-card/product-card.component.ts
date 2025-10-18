import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductCard } from '../../interfaces/product-card.interfaces';
import { RouterModule } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="bg-white rounded-lg shadow flex flex-col items-center relative group h-[360px] overflow-hidden transition-all duration-300 hover:shadow-xl m-2">
      <a [routerLink]="['/product', id]" class="absolute inset-0 z-10" style="cursor:pointer;"></a>
      <div class="relative w-full aspect-square flex items-center justify-center bg-gray-50 overflow-hidden mb-2">
        @if (discount) {
          <span class="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded z-20">-{{discount}}%</span>
        }
        @if (isNew && !discount) {
          <span class="absolute top-2 left-2 bg-purple-500 text-white text-xs font-bold px-2 py-1 rounded z-20">NEW</span>
        }
        @if (isHot && !discount && !isNew) {
          <span class="absolute top-2 left-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded z-20">HOT</span>
        }
        <img [src]="image" [alt]="name" class="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105" style="max-width:400px; max-height:400px;" [attr.view-transition-name]="'product-image-' + id" />
        <div class="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-30">
          <button (click)="toggleFavorite($event)" [class.bg-red-100]="isFavorite" class="flex items-center justify-center w-10 h-10 bg-white rounded-full shadow hover:bg-red-200 transition" title="Agregar a favoritos">
            <svg class="w-5 h-5" [attr.fill]="isFavorite ? 'red' : 'none'" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.636l1.318-1.318a4.5 4.5 0 116.364 6.364L12 21.364l-7.682-7.682a4.5 4.5 0 010-6.364z"/></svg>
          </button>
          <button (click)="shareWhatsApp($event)" class="flex items-center justify-center w-10 h-10 bg-white rounded-full shadow hover:bg-gray-100 transition" title="Compartir">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path d="M4 12v2a4 4 0 004 4h8a4 4 0 004-4v-2"/>
              <path d="M16 6l-4-4-4 4M12 2v14"/>
            </svg>
          </button>
        </div>
        @if (offerEndsIn) {
          <div class="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 bg-black/70 text-white text-xs font-bold px-3 py-1 rounded shadow flex items-center gap-1">
            <svg class="w-4 h-4 text-red-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
            <span>{{offerEndsIn}}</span>
          </div>
        }
      </div>
      <div class="flex items-center justify-center mb-1 mt-2">
        @for (star of [1,2,3,4,5]; track star) {
          <svg *ngIf="rating >= star; else emptyStar" class="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.967a1 1 0 00.95.69h4.175c.969 0 1.371 1.24.588 1.81l-3.38 2.455a1 1 0 00-.364 1.118l1.287 3.966c.3.922-.755 1.688-1.54 1.118l-3.38-2.455a1 1 0 00-1.176 0l-3.38 2.455c-.784.57-1.838-.196-1.54-1.118l1.287-3.966a1 1 0 00-.364-1.118L2.049 9.394c-.783-.57-.38-1.81.588-1.81h4.175a1 1 0 00.95-.69l1.286-3.967z"/></svg>
          <ng-template #emptyStar>
            <svg class="w-4 h-4 text-gray-300" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.967a1 1 0 00.95.69h4.175c.969 0 1.371 1.24.588 1.81l-3.38 2.455a1 1 0 00-.364 1.118l1.287 3.966c.3.922-.755 1.688-1.54 1.118l-3.38-2.455a1 1 0 00-1.176 0l-3.38 2.455c-.784.57-1.838-.196-1.54-1.118l1.287-3.966a1 1 0 00-.364-1.118L2.049 9.394c-.783-.57-.38-1.81.588-1.81h4.175a1 1 0 00.95-.69l1.286-3.967z"/></svg>
          </ng-template>
        }
      </div>
      <div class="text-sm text-gray-700 text-center font-medium mb-1 line-clamp-2">{{name}}</div>
      <div class="flex items-center gap-2 mb-1 pb-3">
        <span class="text-primary font-bold text-base">{{ price | currency:'USD' }}</span>
        @if (discount && oldPrice) {
          <span class="text-gray-400 text-xs line-through">{{ oldPrice | currency:'USD' }}</span>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .aspect-square { aspect-ratio: 1/1; }
      .line-clamp-2 {
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: normal;
      }
    `
  ]
})
export class ProductCardComponent implements ProductCard {
  @Input() image!: string;
  @Input() name!: string;
  @Input() price!: number;
  @Input() oldPrice?: number;
  @Input() rating: number = 0;
  @Input() isNew?: boolean;
  @Input() isHot?: boolean;
  @Input() discount?: number;
  @Input() offerEndsIn?: string;
  @Input() id?: string;
  isFavorite = false;
  constructor(private cartService: CartService, private toast: ToastService) {}
  addToCart(event: Event) {
    event.stopPropagation();
    event.preventDefault();
    if (this.id && this.name && this.price) {
      const product = this.cartService.createProductFromCard(this);
      this.cartService.addToCart(product, 1);
      this.toast.show('Producto agregado al carrito', 'success');
    }
  }
  toggleFavorite(event: Event) {
    event.stopPropagation();
    event.preventDefault();
    this.isFavorite = !this.isFavorite;
  }
  shareWhatsApp(event: Event) {
    event.stopPropagation();
    event.preventDefault();
    const url = window.location.origin + '/product/' + (this.id || '');
    let mensaje = `¡Mira este producto!%0A`;
    mensaje += `*${this.name}*%0A`;
    mensaje += `Precio: $${this.price}%0A`;
    if (this.image) mensaje += `%0AImagen: ${this.image}`;
    mensaje += `%0A${url}`;
    const whatsappUrl = `https://wa.me/?text=${mensaje}`;
    window.open(whatsappUrl, '_blank');
  }
} 