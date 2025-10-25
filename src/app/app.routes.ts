import { Routes } from '@angular/router';
import { publicGuard } from './guards/public.guard';
import { adminGuard } from './guards/admin.guard';
import { ProductDetailComponent } from './pages/product-detail/product-detail.component';

export const routes: Routes = [
  {
    path: '',
    component: (await import('./components/user-layout/user-layout.component')).UserLayoutComponent,
    children: [
      { path: '', loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent) },
      { path: 'products', loadComponent: () => import('./pages/products/products.component').then(m => m.ProductsComponent) },
      { path: 'cart', loadComponent: () => import('./pages/cart/cart.component').then(m => m.CartComponent) },
      { path: 'checkout', loadComponent: () => import('./pages/checkout/checkout.component').then(m => m.CheckoutComponent) },
      { path: 'my-orders', loadComponent: () => import('./pages/my-orders/my-orders.component').then(m => m.MyOrdersComponent) },
      { path: 'profile', loadComponent: () => import('./pages/profile/profile.component').then(m => m.ProfileComponent) },
      { 
        path: 'product/:id',
        component: ProductDetailComponent },
    ]
  },
  { path: 'login', loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent), canActivate: [publicGuard] },
  { path: 'register', loadComponent: () => import('./pages/register/register.component').then(m => m.RegisterComponent), canActivate: [publicGuard] },
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [adminGuard],
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      { path: 'home', loadComponent: () => import('./pages/dashboard/dashboard-home/dashboard-home.component').then(m => m.DashboardHomeComponent) },
      { path: 'users', loadComponent: () => import('./pages/dashboard/users/users.component').then(m => m.UsersComponent) },
      { path: 'products', loadComponent: () => import('./pages/dashboard/products/products.component').then(m => m.ProductsComponent) },
      { path: 'products/add', loadComponent: () => import('./pages/dashboard/products/add-product/add-product.component').then(m => m.AddProductComponent) },
      { path: 'products/edit/:id', loadComponent: () => import('./pages/dashboard/products/add-product/add-product.component').then(m => m.AddProductComponent) },
      { path: 'orders', loadComponent: () => import('./pages/dashboard/orders/orders.component').then(m => m.OrdersComponent) },
      { path: 'categories', loadComponent: () => import('./pages/dashboard/categories/categories.component').then(m => m.CategoriesComponent) },
      { path: 'categories/add', loadComponent: () => import('./pages/dashboard/categories/add-category/add-category.component').then(m => m.AddCategoryComponent) },
      { path: 'categories/edit/:id', loadComponent: () => import('./pages/dashboard/categories/add-category/add-category.component').then(m => m.AddCategoryComponent) },
      { path: 'brands', loadComponent: () => import('./pages/dashboard/brands/brands.component').then(m => m.BrandsComponent) },
      { path: 'brands/add', loadComponent: () => import('./pages/dashboard/brands/add-brand/add-brand.component').then(m => m.AddBrandComponent) },
      { path: 'brands/edit/:id', loadComponent: () => import('./pages/dashboard/brands/add-brand/add-brand.component').then(m => m.AddBrandComponent) },
      { path: 'settings', loadComponent: () => import('./pages/dashboard/settings/settings.component').then(m => m.SettingsComponent) },
    ]
  },
  {
    path: 'products/:id',
    component: ProductDetailComponent
  },
];
