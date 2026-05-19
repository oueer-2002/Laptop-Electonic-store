import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { CategoryService } from '../../../core/services/category.service';
import { finalize, concatMap } from 'rxjs/operators';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './product-list.html',
  styleUrls: ['./product-list.css']
})
export class ProductListComponent implements OnInit {

  products: any[] = [];
  filteredProducts: any[] = [];
  categories: any[] = [];
  selectedCategory: string | null = null;
  private cartItemMap = new Map<number, number>();
  pendingProductIds = new Set<number>();

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private authService: AuthService,
    private categoryService: CategoryService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
    if (this.authService.hasUser()) {
      this.loadCart();
    }
  }

  loadProducts(): void {
    this.productService.getAllProducts().subscribe({
      next: (data: any) => {
        this.products = Array.isArray(data) ? data : [];
        this.filteredProducts = [...this.products];
      },
      error: (err) => {
        console.log(err);
        this.products = [];
        this.filteredProducts = [];
      }
    });
  }

  loadCategories(): void {
    this.categoryService.getAllCategories().subscribe({
      next: (data: any) => {
        this.categories = Array.isArray(data) ? data : [];
      },
      error: (err) => console.log(err)
    });
  }

  loadCart(): void {
    this.cartService.getCart().subscribe({
      next: (data: any) => {
        const items = data?.items || data?.cartItems || [];
        this.cartItemMap.clear();
        items.forEach((i: any) => this.cartItemMap.set(i.productId, i.id));
        this.cartService.cartCount = items.length;
      },
      error: (err) => console.log(err)
    });
  }

  filterByCategory(categoryName: string | null): void {
    this.selectedCategory = categoryName;
    if (!categoryName) {
      this.filteredProducts = [...this.products];
    } else {
      this.filteredProducts = this.products.filter(p => p.categoryName === categoryName);
    }
  }

  addToCart(product: any): void {
    if (!this.authService.hasUser()) {
      this.router.navigate(['/login']);
      return;
    }
    if (this.pendingProductIds.has(product.id)) return;
    this.pendingProductIds.add(product.id);
    this.cartService.addToCart(product.id, 1).pipe(
      concatMap(() => this.cartService.getCart()),
      finalize(() => {
        this.pendingProductIds.delete(product.id);
      })
    ).subscribe({
      next: (data: any) => {
        const items = data?.items || data?.cartItems || [];
        this.cartItemMap.clear();
        items.forEach((i: any) => this.cartItemMap.set(i.productId, i.id));
        this.cartService.cartCount = items.length;
      },
      error: (err) => {
        console.error('Add to cart failed:', err);
        alert('Failed to add item to cart. Please try again.');
      }
    });
  }

  removeFromCart(product: any): void {
    if (this.pendingProductIds.has(product.id)) return;
    this.pendingProductIds.add(product.id);
    const cartItemId = this.cartItemMap.get(product.id);
    if (!cartItemId) {
      this.pendingProductIds.delete(product.id);
      return;
    }
    this.cartService.removeItem(cartItemId).pipe(
      concatMap(() => this.cartService.getCart()),
      finalize(() => {
        this.pendingProductIds.delete(product.id);
      })
    ).subscribe({
      next: (data: any) => {
        const items = data?.items || data?.cartItems || [];
        this.cartItemMap.clear();
        items.forEach((i: any) => this.cartItemMap.set(i.productId, i.id));
        this.cartService.cartCount = items.length;
      },
      error: (err) => console.log(err)
    });
  }

  isInCart(productId: number): boolean {
    return this.cartItemMap.has(productId);
  }

  isPending(productId: number): boolean {
    return this.pendingProductIds.has(productId);
  }

  showDetail(productId: number): void {
    this.router.navigate(['/products', productId]);
  }
}
