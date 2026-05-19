import { Routes } from '@angular/router';
import { ProductListComponent } from './features/catalog/product-list/product-list';
import { ProductDetailComponent } from './features/catalog/product-detail/product-detail';
import { LoginComponent } from './features/auth/login/login';
import { RegisterComponent } from './features/auth/register/register';
import { CartPageComponent } from './features/cart/cart-page/cart-page';
import { OrderListComponent } from './features/orders/order-list/order-list';
import { OrderDetailComponent } from './features/orders/order-detail/order-detail';
import { ContactPageComponent } from './features/contact/contact-page/contact-page';
import { CategoryListComponent } from './features/catalog/category-list/category-list';

import { AdminGuard } from './core/guards/admin.guard';
import { AdminDashboardComponent } from './features/admin/dashboard/admin-dashboard';
import { AdminProductsComponent } from './features/admin/products/admin-products';
import { AdminCategoriesComponent } from './features/admin/categories/admin-categories';
import { AdminInventoryComponent } from './features/admin/inventory/admin-inventory';
import { AdminOrdersComponent } from './features/admin/orders/admin-orders';

export const routes: Routes = [
  { path: '', component: ProductListComponent },
  { path: 'products/:id', component: ProductDetailComponent },
  { path: 'categories', component: CategoryListComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'cart', component: CartPageComponent },
  { path: 'orders', component: OrderListComponent },
  { path: 'orders/:id', component: OrderDetailComponent },
  { path: 'contact', component: ContactPageComponent },
  {
    path: 'admin',
    canActivate: [AdminGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: AdminDashboardComponent },
      { path: 'products', component: AdminProductsComponent },
      { path: 'categories', component: AdminCategoriesComponent },
      { path: 'inventory', component: AdminInventoryComponent },
      { path: 'orders', component: AdminOrdersComponent }
    ]
  }
];
