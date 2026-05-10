import { Routes } from '@angular/router';
import { provideRouter, withRouterConfig } from '@angular/router';
import { ProductListComponent } from './features/catalog/product-list/product-list';
import { ProductDetailComponent } from './features/catalog/product-detail/product-detail';
import { LoginComponent } from './features/auth/login/login';
import { RegisterComponent } from './features/auth/register/register';
import { CartPageComponent } from './features/cart/cart-page/cart-page';
import { OrderListComponent } from './features/orders/order-list/order-list';
import { OrderDetailComponent } from './features/orders/order-detail/order-detail';
import { ProductReviewsComponent } from './features/reviews/product-reviews/product-reviews';
import { ContactPageComponent } from './features/contact/contact-page/contact-page';


export const routes: Routes = [
  { path: '', component: ProductListComponent },
  { path: 'product/:id', component: ProductDetailComponent },
    { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'cart', component: CartPageComponent },

    { path: 'orders', component: OrderListComponent },
  { path: 'orders/:id', component: OrderDetailComponent },
  { path: 'product/:id/reviews', component: ProductReviewsComponent },
  { path: 'contact', component: ContactPageComponent }
];
