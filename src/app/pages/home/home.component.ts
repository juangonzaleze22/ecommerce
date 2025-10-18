import { Component } from '@angular/core';
import { BannerComponent } from '../../components/banner/banner.component';
import { ToastService } from '../../services/toast.service';
import { CategoriesBentoComponent } from '../../components/categories-bento/categories-bento.component';
import { BenefitsBarComponent } from '../../components/benefits-bar/benefits-bar.component';
import { ProductsGalleryComponent } from '../../components/products-gallery/products-gallery.component';
import { ParallaxBannerComponent } from '../../components/parallax-banner/parallax-banner.component';
import { BrandsSliderComponent } from '../../components/brands-slider/brands-slider.component';
import { LocationMapComponent } from '../../components/location-map/location-map.component';
import { SectionTitleComponent } from '../../components/section-title/section-title.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [BannerComponent, BenefitsBarComponent, CategoriesBentoComponent, ProductsGalleryComponent, ParallaxBannerComponent, BrandsSliderComponent, LocationMapComponent],
  template: `
    <app-banner></app-banner>
    <app-benefits-bar></app-benefits-bar>
    <app-categories-bento></app-categories-bento>
    <app-products-gallery></app-products-gallery>
    <app-parallax-banner
      image="https://www.ansonika.com/allaia/img/featured_home.jpg"
      title="ARMOR AIR COLOR 720"
      subtitle="Lightweight cushioning and durable support with a Phylon midsole"
      [price]="90"
      [oldPrice]="170"
      buttonText="Shop Now"
    ></app-parallax-banner>
    <app-brands-slider></app-brands-slider>
    <app-location-map></app-location-map>

  `,
  styles: []
})
export class HomeComponent {
  constructor(private toast: ToastService) {}
  showToast() {
    this.toast.show('¡Toast de prueba funcionando!', 'success');
  }
} 