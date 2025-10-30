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
          <span class="absolute top-2 left-2 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg z-20">-{{discount}}%</span>
        }
        @if (isNew && !discount) {
          <span class="absolute top-2 left-2 bg-purple-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg z-20">Nuevo</span>
        }
        @if (isHot && !discount && !isNew) {
          <span class="absolute top-2 left-2 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg z-20">HOT</span>
        }
        <img 
          [src]="image || '/images/placeholders/product-placeholder.svg'" 
          [alt]="name" 
          width="400" 
          height="400" 
          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
          loading="lazy"
          decoding="async"
          class="object-contain w-full h-full transition-transform duration-300 group-hover:scale-105" 
          style="max-width:100%; max-height:100%; width:auto; height:auto;"
          [attr.view-transition-name]="'product-image-' + id" 
        />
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
      <div class="text-sm text-gray-700 text-center font-medium mb-1 line-clamp-2 mt-2">{{name}}</div>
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