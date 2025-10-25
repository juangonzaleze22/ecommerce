import { Component, inject, ViewChild, OnInit, OnDestroy, AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { DropdownComponent } from '../dropdown/dropdown.component';
import { AutocompleteComponent } from '../autocomplete/autocomplete.component';
import { NotificationDropdownComponent } from '../notification-dropdown/notification-dropdown.component';
import { WebSocketStatusComponent } from '../websocket-status/websocket-status.component';
import { AuthService } from '../../services/auth.service';
import { CartService, CartItem } from '../../services/cart.service';
import { Product } from '../../interfaces/product.interfaces';
import { LoginModalService } from '../../services/login-modal.service';
import { Subject, takeUntil, startWith } from 'rxjs';
import { environment } from '../../../environments/environment';
import { WebSocketService } from '../../services/websocket.service.simplified';
import { ButtonComponent } from '../button/button.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, DropdownComponent, AutocompleteComponent, NotificationDropdownComponent, WebSocketStatusComponent, ButtonComponent],
  templateUrl: './navbar.component.html',
  styles: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'ngSkipHydration': 'true'
  }
})
export class NavbarComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('autocomplete') autocomplete!: AutocompleteComponent;
  
  private auth = inject(AuthService);
  private cartService = inject(CartService);
  private router = inject(Router);
  private loginModalService = inject(LoginModalService);
  private webSocketService = inject(WebSocketService);
  private cdr = inject(ChangeDetectorRef);
  private destroy$ = new Subject<void>();

  user: any = null;
  isAuthenticated = false;
  cartItems: CartItem[] = [];
  cartItemCount = 0;
  cartTotal = 0;
  environment = environment;

  ngOnInit() {
    this.updateAuthState();
    
    this.auth.isAuthenticated$.pipe(
      takeUntil(this.destroy$),
      startWith(this.auth.isAuthenticated())
    ).subscribe((isAuth: boolean) => {
      this.isAuthenticated = isAuth;
      this.user = this.auth.getUser();
      this.cdr.markForCheck();
    });

    // Escuchar cambios en el usuario (cuando se actualiza el perfil)
    this.auth.userUpdated$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.user = this.auth.getUser();
      this.cdr.markForCheck();
    });

    this.cartService.cartItems$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(items => {
      this.cartItems = items;
      this.cartItemCount = this.cartService.getCartItemCount();
      this.cartTotal = this.cartService.getCartTotal();
      this.cdr.markForCheck();
    });
  }

  ngAfterViewInit() {
    setTimeout(() => {
      this.updateAuthState();
      this.cdr.markForCheck();
    }, 0);
  }

  private updateAuthState() {
    this.isAuthenticated = this.auth.isAuthenticated();
    this.user = this.auth.getUser();
  }

  logout() {
    this.auth.logout();
    this.updateAuthState();
    this.cdr.markForCheck();
  }

  openLoginModal() {
    this.loginModalService.open();
  }

  onSearch(query: string) {
    if (!query || query.trim() === '') {
      this.router.navigate(['/products']);
    } else {
      this.router.navigate(['/products'], { queryParams: { search: query } });
    }
  }

  onSuggestionSelected(product: Product) {    
    if (product.id) {
      this.router.navigate(['/product', product.id]);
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

  viewCart() {
    this.router.navigate(['/cart']);
  }

  getItemPrice(item: CartItem): number {
    return item.product.price * item.quantity;
  }

  // Métodos para debuggear WebSocket
/*   debugWebSocket() {
    this.webSocketService.;
  }

  forceReconnectWebSocket() {
    this.webSocketService.forceReconnect();
  } */

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
} 