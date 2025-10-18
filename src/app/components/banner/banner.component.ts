import { Component } from '@angular/core';
import { CarouselModule } from 'primeng/carousel';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-banner',
  standalone: true,
  imports: [CarouselModule, CommonModule],
  template: `
    <p-carousel
      [value]="slides"
      [numVisible]="1"
      [numScroll]="1"
      [circular]="true"
      [autoplayInterval]="4000"
      [showIndicators]="true"
      [showNavigators]="true"
      styleClass="h-[400px] md:h-[500px] w-full"
      contentClass="h-full"
      indicatorsContentClass=""
    >
      <ng-template pTemplate="item" let-slide>
        <div class="relative h-[400px] md:h-[500px] w-full flex items-center justify-center" [ngStyle]="{ 'background-image': 'url(' + slide.image + ')', 'background-size': 'cover', 'background-position': 'center' }">
          <div class="absolute inset-0 bg-black bg-opacity-40"></div>
          <div class="relative z-10 flex flex-col items-start justify-center h-full max-w-xl p-8">
            <h2 class="text-4xl md:text-5xl font-extrabold text-white mb-4 leading-tight" [innerHTML]="formatTitle(slide.title)"></h2>
            <p class="text-lg text-white mb-6">{{ slide.subtitle }}</p>
            <button class="bg-primary text-white px-6 py-2 rounded font-semibold hover:bg-primary-dark transition">Shop Now</button>
          </div>
        </div>
      </ng-template>
    </p-carousel>
  `,
  styles: [
    `
    :host ::ng-deep .p-carousel-content {
      height: 100% !important;
    }
    :host ::ng-deep .p-carousel-item {
      height: 100% !important;
    }
    :host ::ng-deep .p-carousel-prev-button,
    :host ::ng-deep .p-carousel-next-button {
      position: absolute !important;
      top: 42.5% !important;
      transform: translateY(-50%);
      z-index: 20;
      background: rgba(0,0,0,0.5) !important;
      color: #fff !important;
      border-radius: 50%;
      width: 48px;
      height: 48px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 8px rgba(0,0,0,0.15);
      border: none;
      cursor: pointer;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.3s;
    }
    :host ::ng-deep .p-carousel-content:hover .p-carousel-prev-button,
    :host ::ng-deep .p-carousel-content:hover .p-carousel-next-button {
      opacity: 1;
      pointer-events: auto;
    }
    :host ::ng-deep .p-carousel-prev-button {
      left: 24px !important;
    }
    :host ::ng-deep .p-carousel-next-button {
      right: 24px !important;
    }
    :host ::ng-deep .p-carousel-indicators {
      bottom: 24px !important;
    }
    .banner-img-full {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    `
  ]
})
export class BannerComponent {
  slides = [
    {
      image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80',
      title: 'PROMOCIÓN\n2x1 EN SNEAKERS',
      subtitle: 'Solo por tiempo limitado. ¡Aprovecha y renueva tu estilo!',
    },
    {
      image: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&w=1200&q=80',
      title: 'ENVÍO GRATIS\nEN PEDIDOS DESDE $50',
      subtitle: 'Compra tus zapatos favoritos y recíbelos en casa sin costo.',
    },
    {
      image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1200&q=80',
      title: 'ZAPATOS PARA TODA LA FAMILIA',
      subtitle: 'Variedad en tallas, colores y estilos para todos.',
    },
    {
      image: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1200&q=80',
      title: 'NUEVA TEMPORADA\nCOLECCIÓN INFANTIL',
      subtitle: 'Calzado cómodo y divertido para los más pequeños.',
    },
  ];

  formatTitle(title: string): string {
    return title.replace(/\n/g, '<br>');
  }
} 