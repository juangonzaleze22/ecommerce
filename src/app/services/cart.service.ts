import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable } from 'rxjs';
import { Product } from '../interfaces/product.interfaces';
import { StorageService } from './storage.service';
import { ProductCard } from '../interfaces/product-card.interfaces';

export interface CartItem {
  product: Product;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private readonly CART_KEY = 'shopping_cart';
  private cartItemsSubject = new BehaviorSubject<CartItem[]>([]);
  public cartItems$ = this.cartItemsSubject.asObservable();

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private storageService: StorageService
  ) {
    this.loadCartFromStorage();
  }

  private loadCartFromStorage(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return; // No ejecutar en el servidor
    }

    try {
      const storedCart = this.storageService.getItem(this.CART_KEY);
      if (storedCart) {
        const cartItems: CartItem[] = JSON.parse(storedCart);
        this.cartItemsSubject.next(cartItems);
      }
    } catch (error) {
      console.error('Error loading cart from localStorage:', error);
      this.cartItemsSubject.next([]);
    }
  }

  private saveCartToStorage(cartItems: CartItem[]): void {
    if (!isPlatformBrowser(this.platformId)) {
      return; // No ejecutar en el servidor
    }

    try {
      this.storageService.setItem(this.CART_KEY, JSON.stringify(cartItems));
    } catch (error) {
      console.error('Error saving cart to localStorage:', error);
    }
  }

  /**
   * Utilidad para transformar un ProductCard en Product
   */
  createProductFromCard(card: ProductCard): Product {
    return {
      id: card.id || '',
      name: card.name,
      price: card.price,
      oldPrice: card.oldPrice,
      images: card.image ? [card.image] : [],
      discount: card.discount,
      // Puedes agregar más campos si es necesario
      description: '',
      stock: 1,
      category: '',
    };
  }

  addToCart(product: Product, quantity: number = 1, selectedColor?: string, selectedSize?: string): void {
    const currentCart = this.cartItemsSubject.value;
    const existingItemIndex = currentCart.findIndex(item => 
      item.product.id === product.id && 
      item.selectedColor === selectedColor && 
      item.selectedSize === selectedSize
    );

    if (existingItemIndex >= 0) {
      // Actualizar cantidad del item existente
      const updatedCart = [...currentCart];
      updatedCart[existingItemIndex].quantity += quantity;
      this.cartItemsSubject.next(updatedCart);
      this.saveCartToStorage(updatedCart);
    } else {
      // Agregar nuevo item
      const newItem: CartItem = {
        product,
        quantity,
        selectedColor: selectedColor || undefined,
        selectedSize: selectedSize || undefined
      };
      const updatedCart = [...currentCart, newItem];
      this.cartItemsSubject.next(updatedCart);
      this.saveCartToStorage(updatedCart);
    }
  }

  removeFromCart(productId: string, selectedColor?: string, selectedSize?: string): void {
    const currentCart = this.cartItemsSubject.value;
    const updatedCart = currentCart.filter(item => 
      !(item.product.id === productId && 
        item.selectedColor === selectedColor && 
        item.selectedSize === selectedSize)
    );
    this.cartItemsSubject.next(updatedCart);
    this.saveCartToStorage(updatedCart);
  }

  updateQuantity(productId: string, quantity: number, selectedColor?: string, selectedSize?: string): void {
    const currentCart = this.cartItemsSubject.value;
    const updatedCart = currentCart.map(item => {
      if (item.product.id === productId && 
          item.selectedColor === selectedColor && 
          item.selectedSize === selectedSize) {
        return { ...item, quantity };
      }
      return item;
    });
    this.cartItemsSubject.next(updatedCart);
    this.saveCartToStorage(updatedCart);
  }

  clearCart(): void {
    this.cartItemsSubject.next([]);
    this.saveCartToStorage([]);
  }

  getCartItems(): CartItem[] {
    return this.cartItemsSubject.value;
  }

  getCartItemCount(): number {
    return this.cartItemsSubject.value.reduce((total, item) => total + item.quantity, 0);
  }

  getCartTotal(): number {
    return this.cartItemsSubject.value.reduce((total, item) => {
      const price = item.product.price
      return total + (price * item.quantity);
    }, 0);
  }

  isInCart(productId: string, selectedColor?: string, selectedSize?: string): boolean {
    return this.cartItemsSubject.value.some(item => 
      item.product.id === productId && 
      item.selectedColor === selectedColor && 
      item.selectedSize === selectedSize
    );
  }
} 