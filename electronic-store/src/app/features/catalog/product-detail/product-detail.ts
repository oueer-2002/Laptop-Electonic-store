import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../core/services/product.service';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { ReviewService } from '../../../core/services/review.service';
import { finalize, concatMap } from 'rxjs/operators';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css'
})
export class ProductDetailComponent implements OnInit {

  product: any;
  quantity = 1;

  reviews: any[] = [];
  newReview = { productId: 0, authorName: '', comment: '', rating: 5 };
  cartActionPending = false;

  private cartItemMap = new Map<number, number>();
  reviewError = '';
  reviewPending = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private cartService: CartService,
    private authService: AuthService,
    private reviewService: ReviewService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadProduct(Number(id));
      this.loadReviews(Number(id));
      if (this.authService.hasUser()) {
        this.loadCart();
      }
    }
  }

  private loadProduct(id: number): void {
    this.productService.getProductById(id).subscribe({
      next: (data) => { this.product = data; },
      error: (err) => console.log(err)
    });
  }

  private loadReviews(productId: number): void {
    this.reviewService.getReviewsByProduct(productId).subscribe({
      next: (data: any) => { this.reviews = data; },
      error: (err) => console.log(err)
    });
  }

  private loadCart(): void {
    this.cartService.getCart().subscribe({
      next: (data: any) => {
        const items = data?.items || data?.cartItems || [];
        this.cartItemMap.clear();
        items.forEach((i: any) => this.cartItemMap.set(i.productId, i.id));
        if (this.product) {
          this.cartService.cartCount = items.length;
        }
      },
      error: (err) => console.log(err)
    });
  }

  isInCart(): boolean {
    return this.product ? this.cartItemMap.has(this.product.id) : false;
  }

  toggleCart(): void {
    if (!this.authService.hasUser()) {
      this.router.navigate(['/login']);
      return;
    }
    if (this.cartActionPending) return;
    if (this.isInCart()) {
      this.removeFromCart();
    } else {
      this.addToCart();
    }
  }

  private addToCart(): void {
    this.cartActionPending = true;
    this.cartService.addToCart(this.product.id, this.quantity).pipe(
      concatMap(() => this.cartService.getCart()),
      finalize(() => {
        this.cartActionPending = false;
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

  private removeFromCart(): void {
    this.cartActionPending = true;
    const cartItemId = this.cartItemMap.get(this.product.id);
    if (!cartItemId) {
      this.cartActionPending = false;
      return;
    }
    this.cartService.removeItem(cartItemId).pipe(
      concatMap(() => this.cartService.getCart()),
      finalize(() => {
        this.cartActionPending = false;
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

  get isReviewValid(): boolean {
    return this.newReview.comment.trim().length > 0;
  }

  submitReview(): void {
    if (!this.authService.hasUser()) {
      this.router.navigate(['/login']);
      return;
    }
    if (!this.isReviewValid || this.reviewPending) {
      if (!this.isReviewValid) {
        this.reviewError = 'Please write a review before submitting';
      }
      return;
    }
    this.reviewError = '';
    this.reviewPending = true;
    const user = this.authService.getUser();
    this.newReview.productId = this.product.id;
    this.newReview.authorName = user?.firstName || user?.email || 'Anonymous';
    this.reviewService.createReview(this.newReview).subscribe({
      next: () => {
        this.reviewPending = false;
        this.loadReviews(this.product.id);
        this.newReview.comment = '';
        this.newReview.rating = 5;
      },
      error: (err) => {
        this.reviewPending = false;
        console.log(err);
      }
    });
  }
}
