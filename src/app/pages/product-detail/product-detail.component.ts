import { Component, OnInit, inject, ChangeDetectionStrategy, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { Product } from '../../interfaces/product.interfaces';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { CarouselModule } from 'primeng/carousel';
import { Subject, takeUntil } from 'rxjs';
import { ToastService } from '../../services/toast.service';
import { ProductCardComponent } from '../../components/product-card/product-card.component';
import { NgxImageZoomModule } from 'ngx-image-zoom';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, CarouselModule, ProductCardComponent, RouterModule, NgxImageZoomModule],
  templateUrl: './product-detail.component.html',
  styles: [`
   
    input[type="number"] {
      -moz-appearance: textfield;
    }

    input[type="number"]::-webkit-outer-spin-button,
    input[type="number"]::-webkit-inner-spin-button {
      -webkit-appearance: none;
      margin: 0;
    }
    
    .scrollbar-hide {
      -ms-overflow-style: none;
      scrollbar-width: none;
    }
    
    .scrollbar-hide::-webkit-scrollbar {
      display: none;
    }
    
    :host ::ng-deep lib-ngx-image-zoom {
      width: 100%;
      height: 100%;
      display: block;
    }
    
    :host ::ng-deep lib-ngx-image-zoom .ngxImageZoomContainer {
      width: 100%;
      height: 100%;
      border-radius: 0.75rem;
      overflow: hidden;
    }
    
    :host ::ng-deep lib-ngx-image-zoom .ngxImageZoomThumbnail {
      width: 100%;
      height: 100%;
      object-fit: contain;
      border-radius: 0.75rem;
    }
    
    :host ::ng-deep lib-ngx-image-zoom .zoom-lens {
      border-radius: 50%;
      border: 2px solid rgba(59, 130, 246, 0.5);
    }
    
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductDetailComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);
  private cartService = inject(CartService);
  private cdr = inject(ChangeDetectorRef);
  private fb = inject(FormBuilder);
  private destroy$ = new Subject<void>();
  private toast = inject(ToastService);

  product: Product | null = null;
  loading = true;
  error = '';

  selectedImageIndex = 0;
  isFavorite = false;
  isInWishlist = false;
  relatedProducts: Product[] = [];

  get imagesWithIndex() {
    if (!this.product?.images) return [];
    return this.product.images.map((img, index) => ({ img, index }));
  }

  form: FormGroup = this.fb.group({
    color: [''],
    size: [''],
    quantity: [1]
  });

  availableColors: string[] = [];
  availableSizes: string[] = [];

  ngOnInit() {
    this.route.params.pipe(
      takeUntil(this.destroy$)
    ).subscribe(params => {
      const id = params['id'];
      if (id) {
        this.loading = true;
        this.error = '';
        this.product = null;
        this.selectedImageIndex = 0;
        this.cdr.markForCheck();
        
        this.productService.getProduct(id).pipe(
          takeUntil(this.destroy$)
        ).subscribe({
          next: (res) => {
            if (res.success) {
              this.product = res.data;
              // Parsear colores si vienen como string JSON
              if (this.product.colors && typeof this.product.colors[0] === 'string' && this.product.colors[0].startsWith('[')) {
                this.availableColors = JSON.parse(this.product.colors[0]);
              } else {
                this.availableColors = this.product.colors || [];
              }
              // Parsear shoeSizes y sizes correctamente
              let parsedShoeSizes: string[] = [];
              let parsedSizes: string[] = [];
              if (this.product.shoeSizes && typeof this.product.shoeSizes[0] === 'string' && this.product.shoeSizes[0].startsWith('[')) {
                parsedShoeSizes = JSON.parse(this.product.shoeSizes[0]);
              } else if (Array.isArray(this.product.shoeSizes)) {
                parsedShoeSizes = this.product.shoeSizes;
              }
              if (this.product.sizes && typeof this.product.sizes[0] === 'string' && this.product.sizes[0].startsWith('[')) {
                parsedSizes = JSON.parse(this.product.sizes[0]);
              } else if (Array.isArray(this.product.sizes)) {
                parsedSizes = this.product.sizes;
              }
              // Limpiar tallas vacías o inválidas
              parsedShoeSizes = parsedShoeSizes.filter(s => s && s !== '[]');
              parsedSizes = parsedSizes.filter(s => s && s !== '[]');
              // Decidir qué tallas mostrar
              if (parsedShoeSizes.length > 0) {
                this.availableSizes = parsedShoeSizes;
              } else if (parsedSizes.length > 0) {
                this.availableSizes = parsedSizes;
              } else {
                this.availableSizes = [];
              }
              // Set defaults para el formulario
              this.form.patchValue({
                color: this.availableColors[0] || '',
                size: this.availableSizes[0] || '',
                quantity: 1
              });
            } else {
              this.error = 'Producto no encontrado';
            }
            this.loading = false;
            this.cdr.markForCheck();
          },
          error: () => {
            this.error = 'Error al cargar el producto';
            this.loading = false;
            this.cdr.markForCheck();
          }
        });
        // Consultar productos relacionados
        this.productService.getRelatedProducts(id).subscribe({
          next: (res) => {
            if (res.success) {
              this.relatedProducts = res.data;
              this.cdr.markForCheck();
            }
          },
          error: () => {
            this.relatedProducts = [];
            this.cdr.markForCheck();
          }
        });
      } else {
        this.error = 'ID de producto no válido';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  selectImage(idx: number) {
    if (this.selectedImageIndex !== idx) {
      this.selectedImageIndex = idx;
      this.scrollToThumbnail(idx);
      this.cdr.detectChanges();
    }
  }

  scrollThumbnails(direction: 'left' | 'right') {
    const container = document.getElementById('thumbnails-container');
    if (!container) return;
    
    const scrollAmount = 120; // Ancho de miniatura + gap
    const scrollDirection = direction === 'right' ? scrollAmount : -scrollAmount;
    container.scrollBy({ left: scrollDirection, behavior: 'smooth' });
  }

  scrollToThumbnail(index: number) {
    setTimeout(() => {
      const container = document.getElementById('thumbnails-container');
      if (!container) return;
      
      const thumbnailWidth = 104; // 96px (w-24) + 8px (gap-2.5)
      const scrollPosition = index * thumbnailWidth - (container.clientWidth / 2) + (thumbnailWidth / 2);
      container.scrollTo({ left: scrollPosition, behavior: 'smooth' });
    }, 100);
  }

  increaseQty() {
    this.form.patchValue({ quantity: this.form.value.quantity + 1 });
    this.cdr.markForCheck();
  }

  decreaseQty() {
    if (this.form.value.quantity > 1) {
      this.form.patchValue({ quantity: this.form.value.quantity - 1 });
      this.cdr.markForCheck();
    }
  }

  addToCart() {
    if (this.product) {
      const formValue = this.form.value;
      this.cartService.addToCart(
        this.product,
        formValue.quantity,
        formValue.color || undefined,
        formValue.size || undefined
      );
      this.toast.show('Producto agregado al carrito', 'success');
    }
  }

  get totalPrice(): number {
    if (!this.product) return 0;
    const qty = this.form.value.quantity || 1;
    return this.product.price * qty;
  }

  get originalTotalPrice(): number | null {
    if (!this.product) return null;
    if (this.product.oldPrice && this.product.oldPrice > this.product.price) {
      return this.product.oldPrice * (this.form.value.quantity || 1);
    }
    return null;
  }

  toggleFavorite() {
    this.isFavorite = !this.isFavorite;
    this.cdr.markForCheck();
    // Aquí puedes agregar la lógica para guardar en el backend
    console.log('Toggle favorite:', this.isFavorite);
  }

  toggleWishlist() {
    this.isInWishlist = !this.isInWishlist;
    this.cdr.markForCheck();
    // Aquí puedes agregar la lógica para guardar en el backend
    console.log('Toggle wishlist:', this.isInWishlist);
  }

  shareWhatsApp() {
    if (!this.product) return;
    const url = window.location.href;
    const nombre = this.product.name;
    const precio = this.product.price;
    const descripcion = this.product.description;
    const imagen = this.product.images && this.product.images.length > 0 ? this.product.images[0] : '';
    let mensaje = `¡Mira este producto!%0A`;
    mensaje += `*${nombre}*%0A`;
    mensaje += `Precio: $${precio}%0A`;
    if (descripcion) mensaje += `${descripcion}%0A`;
    if (imagen) mensaje += `%0AImagen: ${imagen}`;
    mensaje += `%0A${url}`;
    const whatsappUrl = `https://wa.me/?text=${mensaje}`;
    window.open(whatsappUrl, '_blank');
  }

  isNewProduct(createdAt: Date): boolean {
    const now = new Date();
    const productDate = new Date(createdAt);
    const diffTime = Math.abs(now.getTime() - productDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 30; // Considerar nuevo si tiene menos de 30 días
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
} 