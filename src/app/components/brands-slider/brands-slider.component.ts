import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CarouselModule } from 'primeng/carousel';

@Component({
  selector: 'app-brands-slider',
  standalone: true,
  imports: [CommonModule, CarouselModule],
  template: `
    <div class="w-full bg-gray-200 py-8">
      <div class="max-w-6xl mx-auto">
        <p-carousel
          [value]="brands"
          [numVisible]="6"
          [numScroll]="1"
          [circular]="true"
          [autoplayInterval]="2000"
          [responsiveOptions]="responsiveOptions"
          [showIndicators]="false"
          [showNavigators]="false"
          styleClass="w-full"
          contentClass="items-center"
        >
          <ng-template pTemplate="item" let-brand>
            <div class="flex flex-col items-center justify-center h-20">
              <img [src]="brand.logo" [alt]="brand.name" class="h-14 w-auto object-contain grayscale opacity-80" />
            </div>
          </ng-template>
        </p-carousel>
      </div>
    </div>
  `,
  styles: [
    `
      :host ::ng-deep .p-carousel-content {
        align-items: center !important;
      }
      :host ::ng-deep .p-carousel-item {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 80px;
      }
    `
  ]
})
export class BrandsSliderComponent {
  brands = [
    { name: 'Adidas', logo: 'https://www.ansonika.com/allaia/img/brands/logo_2.png' },
    { name: 'Nike', logo: 'https://www.ansonika.com/allaia/img/brands/logo_3.png' },
    { name: 'Puma', logo: 'https://www.ansonika.com/allaia/img/brands/logo_3.png' },
    { name: 'Reebok', logo: 'https://www.ansonika.com/allaia/img/brands/logo_4.png' },
    { name: 'Kelme', logo: 'https://www.ansonika.com/allaia/img/brands/logo_1.png' },
    { name: 'Vans', logo: 'https://www.ansonika.com/allaia/img/brands/logo_5.png' },
    { name: 'Converse', logo: 'https://www.ansonika.com/allaia/img/brands/logo_6.png' },
    { name: 'New Balance', logo: 'https://www.ansonika.com/allaia/img/brands/logo_1.png' },
  ];

  responsiveOptions = [
    {
      breakpoint: '1024px',
      numVisible: 5,
      numScroll: 1
    },
    {
      breakpoint: '768px',
      numVisible: 3,
      numScroll: 1
    },
    {
      breakpoint: '560px',
      numVisible: 2,
      numScroll: 1
    }
  ];
} 