import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductCardComponent } from '../product-card/product-card.component';
import { ProductCard } from '../../interfaces/product-card.interfaces';
import { CarouselModule } from 'primeng/carousel';
import { SectionTitleComponent } from '../section-title/section-title.component';
import { ProductService } from '../../services/product.service';
import { Product } from '../../interfaces/product.interfaces';
import { ChangeDetectorRef } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-products-gallery',
  standalone: true,
  imports: [CommonModule, ProductCardComponent, CarouselModule, SectionTitleComponent, RouterModule],
  template: `
    <div *ngIf="loading" class="text-center py-10">Cargando productos...</div>
    <div *ngIf="error && !loading" class="text-center text-red-500 py-10">{{ error }}</div>
    <div *ngIf="!loading && !error" class="w-full max-w-6xl mx-auto px-2 flex flex-col gap-8 my-16">
      <!-- Slider: Todos -->
      <div>
        <app-section-title title="Todos los productos" subtitle="Explora nuestro catálogo completo" />
        <ng-container *ngIf="!loading; else loadingTpl">
          <ng-container *ngIf="products.length > 0; else noProductsTpl">
            <p-carousel
              [value]="products"
              [numVisible]="4"
              [numScroll]="1"
              [circular]="true"
              [autoplayInterval]="0"
              [responsiveOptions]="responsiveOptions"
              [showIndicators]="false"
              [showNavigators]="showProductsNavigators"
            >
              <ng-template pTemplate="item" let-product>
                <app-product-card
                  [id]="product.id"
                  [image]="product.image"
                  [name]="product.name"
                  [price]="product.price"
                  [oldPrice]="product.oldPrice"
                  [rating]="product.rating"
                  [isNew]="product.isNew"
                  [isHot]="product.isHot"
                  [discount]="product.discount"
                  [offerEndsIn]="product.offerEndsIn"
                ></app-product-card>
              </ng-template>
            </p-carousel>
          </ng-container>
        </ng-container>
      </div>
      <!-- Slider: Más ofertas -->
      <div>
        <app-section-title title="Más ofertas" subtitle="Productos con las mejores promociones" />
        <ng-container *ngIf="!loadingSale; else loadingSaleTpl">
          <ng-container *ngIf="saleProductsArr.length > 0; else noSaleTpl">
            <p-carousel
              [value]="saleProductsArr"
              [numVisible]="4"
              [numScroll]="1"
              [circular]="true"
              [autoplayInterval]="0"
              [responsiveOptions]="responsiveOptions"
              [showIndicators]="false"
              [showNavigators]="showSaleNavigators">
             <ng-template pTemplate="item" let-product>
                <app-product-card
                  [id]="product.id"
                  [image]="product.image"
                  [name]="product.name"
                  [price]="product.price"
                  [oldPrice]="product.oldPrice"
                  [rating]="product.rating"
                  [isNew]="product.isNew"
                  [isHot]="product.isHot"
                  [discount]="product.discount"
                  [offerEndsIn]="product.offerEndsIn"
                ></app-product-card>
              </ng-template>
            </p-carousel>
          </ng-container>
        </ng-container>
      </div>
      <!-- Slider: Más recientes -->
      <div>
        <app-section-title title="Más recientes" subtitle="Los productos agregados más recientemente" />
        <ng-container *ngIf="!loadingRecent; else loadingRecentTpl">
          <ng-container *ngIf="recentProductsArr.length > 0; else noRecentTpl">
            <p-carousel
              [value]="recentProductsArr"
              [numVisible]="4"
              [numScroll]="1"
              [circular]="true"
              [autoplayInterval]="0"
              [responsiveOptions]="responsiveOptions"
              [showIndicators]="false"
              [showNavigators]="showRecentNavigators"
            >
              <ng-template pTemplate="item" let-product>
                <app-product-card
                  [id]="product.id"
                  [image]="product.image"
                  [name]="product.name"
                  [price]="product.price"
                  [oldPrice]="product.oldPrice"
                  [rating]="product.rating"
                  [isNew]="product.isNew"
                  [isHot]="product.isHot"
                  [discount]="product.discount"
                  [offerEndsIn]="product.offerEndsIn"
                ></app-product-card>
              </ng-template>
            </p-carousel>
          </ng-container>
        </ng-container>
        <div class="flex justify-center mt-8">
          <a routerLink="/products" class="bg-primary text-white px-8 py-3 rounded font-bold hover:bg-primary-dark transition text-lg shadow cursor-pointer">
            Ver Todos los productos
          </a>
        </div>
      </div>
      <ng-template #loadingTpl><div class="text-center py-10">Cargando productos...</div></ng-template>
      <ng-template #noProductsTpl><div class="text-center py-10 text-gray-400">No hay productos para mostrar.</div></ng-template>
      <ng-template #loadingSaleTpl><div class="text-center py-10">Cargando productos en oferta...</div></ng-template>
      <ng-template #noSaleTpl><div class="text-center py-10 text-gray-400">No hay productos en oferta.</div></ng-template>
      <ng-template #loadingRecentTpl><div class="text-center py-10">Cargando productos más recientes...</div></ng-template>
      <ng-template #noRecentTpl><div class="text-center py-10 text-gray-400">No hay productos recientes para mostrar.</div></ng-template>
    </div>
  `,
  styles: [
    `
      :host ::ng-deep .p-carousel-content {
        --p-carousel-content-gap: 1rem;
     
      }
      :host ::ng-deep .p-carousel-item {
        min-width: 0 !important;
        max-width: none !important;
       /*  width: 100%; */
       /* flex: 0 0 25%; */
        box-sizing: border-box;
        padding-bottom: 24px;
      }
      :host ::ng-deep app-product-card {
        width: 100%;
        height: 100%;
      }
    `
  ]
})
export class ProductsGalleryComponent implements OnInit {
  products: ProductCard[] = [];
  saleProductsArr: ProductCard[] = [];
  recentProductsArr: ProductCard[] = [];
  loading = true;
  loadingSale = true;
  loadingRecent = true;
  error = '';
  errorSale = '';
  errorRecent = '';

  showProductsNavigators = false;
  showSaleNavigators = false;
  showRecentNavigators = false;

  responsiveOptions = [
    {
      breakpoint: '1024px',
      numVisible: 3,
      numScroll: 1
    },
    {
      breakpoint: '768px',
      numVisible: 2,
      numScroll: 1
    },
    {
      breakpoint: '560px',
      numVisible: 1,
      numScroll: 1
    }
  ];

  constructor(private productService: ProductService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    // Todos los productos
    this.productService.getProducts().subscribe({
      next: (res) => {
        this.products = (res.data || []).map(this.mapProductToCard);
        this.showProductsNavigators = this.products.length > 4;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = 'Error al cargar todos los productos';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
    // Más ofertas
    this.productService.getSaleProducts().subscribe({
      next: (res) => {
        this.saleProductsArr = (res.data || []).map(this.mapProductToCard);
        this.showSaleNavigators = this.saleProductsArr.length > 4;
        this.loadingSale = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorSale = 'Error al cargar productos en oferta';
        this.loadingSale = false;
        this.cdr.detectChanges();
      }
    });
    // Más recientes
    this.productService.getRecentProducts().subscribe({
      next: (res) => {
        const now = new Date();
        this.recentProductsArr = (res.data || []).map(p => {
          const card = this.mapProductToCard(p);
          let isNew = false;
          if (p.createdAt) {
            const created = new Date(p.createdAt);
            const diffMs = now.getTime() - created.getTime();
            const diffDays = diffMs / (1000 * 60 * 60 * 24);
            isNew = diffDays <= 1;
          }
          return { ...card, isNew };
        });
        this.showRecentNavigators = this.recentProductsArr.length > 4;
        this.loadingRecent = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorRecent = 'Error al cargar productos más recientes';
        this.loadingRecent = false;
        this.cdr.detectChanges();
      }
    });
  }

  mapProductToCard(product: Product): ProductCard {
    return {
              id: product.id,
      image: product.images && product.images.length > 0 ? product.images[0] : '/images/placeholders/product-placeholder.svg',
      name: product.name,
      price: product.price,
      oldPrice: product.oldPrice && product.oldPrice > product.price ? product.oldPrice : undefined,
      rating: 5, // Aquí puedes ajustar si tienes ratings en el backend
      discount: product.discount,
      // Puedes agregar lógica para isNew, isHot, offerEndsIn si tienes esos datos
    };
  }

  get popularProducts(): ProductCard[] {
    // Aquí puedes ajustar la lógica si tienes ratings reales
    return this.products.filter(p => p.rating >= 5);
  }

  get saleProducts(): ProductCard[] {
    return this.products.filter(p => p.discount);
  }
} 