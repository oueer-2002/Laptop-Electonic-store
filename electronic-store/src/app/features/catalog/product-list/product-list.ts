import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../../core/services/product.service';
import { CartService } from '../../../core/services/cart.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-list.html',
  styleUrls: ['./product-list.css']
})
export class ProductListComponent implements OnInit {

  products: any[] = [];
  cartItems: number[] = [];
  loading = true;

  constructor(
    private productService: ProductService,
    private cartService: CartService
  ) {}

ngOnInit(): void {

  this.loadProducts();

  this.cartService.getCart(1).subscribe({
    next: (data: any) => {
      this.cartService.cartCount = data?.items?.length || 0;
    }
  });
}

  // ---------------- PRODUCTS ----------------

loadProducts(): void {

  this.productService.getAllProducts().subscribe({
    next: (data: any) => {
      console.log(data);
      this.products = Array.isArray(data) ? data : [];
    },
    error: (err) => {
      console.log(err);
      this.products = [];
    }
  });
}

  // ---------------- CART ----------------

  loadCart(): void {
    this.cartService.getCart(1).subscribe({
      next: (data: any) => {
        const items = data?.items || data?.cartItems || [];
        this.cartItems = items.map((i: any) => i.productId);
      },
      error: (err) => console.log(err)
    });
  }

addToCart(product: any) {

  const params = {
    userId: 1,
    productId: product.id,
    quantity: 1
  };

  this.cartService.addToCart(params).subscribe({
    next: () => {
  this.cartItems.push(product.id);
   this.cartService.cartCount++;

    },
    error: (err) => console.log(err)
  });
}

  removeFromCart(product: any) {

    this.cartService.removeItem(product.id).subscribe({
      next: () => {
        this.cartItems = this.cartItems.filter(id => id !== product.id);
        this.cartService.cartCount--;
      },
      error: (err) => console.log(err)
    });
  }

  isInCart(productId: number): boolean {
    return this.cartItems.includes(productId);
  }
}