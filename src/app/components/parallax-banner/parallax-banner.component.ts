import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-parallax-banner',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="relative w-screen left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] h-[320px] md:h-[400px] flex items-center overflow-hidden">
      <div class="absolute inset-0 w-full h-full bg-center bg-cover bg-no-repeat parallax-bg" [ngStyle]="{ 'background-image': 'url(' + image + ')' }"></div>
      <div class="absolute inset-0 bg-black bg-opacity-50"></div>
      <div class="relative z-10 flex flex-col items-start justify-center h-full w-full">
        <div class="max-w-6xl w-full px-8 mx-auto">
          <div class="flex flex-col items-start justify-center h-full max-w-xl">
            <h2 class="text-3xl md:text-4xl font-extrabold text-white mb-2 leading-tight">{{ title }}</h2>
            <p class="text-lg text-white mb-4">{{ subtitle }}</p>
            <div class="flex items-center gap-3 mb-4">
              <span class="text-2xl md:text-3xl font-bold text-white">{{ price | currency:'USD' }}</span>
              <span *ngIf="oldPrice" class="text-lg text-gray-200 line-through">{{ oldPrice | currency:'USD' }}</span>
            </div>
            <button class="bg-primary text-white px-6 py-2 rounded font-semibold hover:bg-primary-dark transition">{{ buttonText }}</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .parallax-bg {
        background-attachment: fixed;
        will-change: background-position;
      }
      @media (max-width: 768px) {
        .parallax-bg {
          background-attachment: scroll;
        }
      }
    `
  ]
})
export class ParallaxBannerComponent {
  @Input() image!: string;
  @Input() title!: string;
  @Input() subtitle?: string;
  @Input() price?: number;
  @Input() oldPrice?: number;
  @Input() buttonText: string = 'Shop Now';
} 