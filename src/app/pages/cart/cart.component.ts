import { Component, OnInit, inject, ChangeDetectionStrategy, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CartService, CartItem } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { LoginModalService } from '../../services/login-modal.service';
import { Subject, takeUntil, filter } from 'rxjs';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cart.component.html',
  styles: [],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CartComponent implements OnInit, OnDestroy {
  private cartService = inject(CartService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private authService = inject(AuthService);
  private loginModalService = inject(LoginModalService);
  private destroy$ = new Subject<void>();
  private pendingCheckout = false;

  cartItems: CartItem[] = [];
  cartItemCount = 0;
  cartTotal = 0;

  ngOnInit() {
    this.cartService.cartItems$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(items => {
      this.cartItems = items;
      this.cartItemCount = this.cartService.getCartItemCount();
      this.cartTotal = this.cartService.getCartTotal();
      this.cdr.markForCheck();
    });

    this.loginModalService.isOpen$.pipe(
      takeUntil(this.destroy$),
      filter(isOpen => !isOpen)
    ).subscribe(() => {
      if (this.authService.isAuthenticated() && this.pendingCheckout) {
        this.pendingCheckout = false;
        setTimeout(() => {
          this.router.navigate(['/checkout']);
        }, 100);
      }
    });
  }

  updateQuantity(item: CartItem, newQuantity: number) {
    if (newQuantity > 0) {
      if (!item.product.id) return
      this.cartService.updateQuantity(
        item.product.id,
        newQuantity,
        item.selectedColor || undefined,
        item.selectedSize || undefined
      );
    }
  }

  removeFromCart(item: CartItem) {
    if (!item.product.id) return
    this.cartService.removeFromCart(
      item.product.id,
      item.selectedColor || undefined,
      item.selectedSize || undefined
    );
  }

  continueShopping() {
    this.router.navigate(['/products']);
  }

  checkout() {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/checkout']);
    } else {
      this.pendingCheckout = true;
      this.loginModalService.open();
    }
  }

  getItemPrice(item: CartItem): number {
    const price =  item.product.price 
    return price * item.quantity;
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
} 