import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { Subscription } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-cart-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cart-page.html',
  styleUrls: ['./cart-page.css']
})
export class CartPageComponent implements OnInit, OnDestroy {

  items: any[] = [];
  total = 0;
  pendingItemIds = new Set<number>();
  globalPending = false;
  paymentMethod = 'CASH';
  private subs: Subscription[] = [];

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.authService.hasUser()) {
      this.router.navigate(['/login']);
      return;
    }
    this.loadCart();
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
  }

  isPending(itemId: number): boolean {
    return this.pendingItemIds.has(itemId);
  }

  loadCart(): void {
    const sub = this.cartService.getCart().subscribe({
      next: (data: any) => {
        this.items = [...(data?.items || [])];
        this.cartService.updateCartCount(this.items);
        this.calculateTotal();
      },
      error: (err) => {
        console.log('loadCart error:', err);
        this.items = [];
        this.total = 0;
        this.cartService.cartCount = 0;
      }
    });
    this.subs.push(sub);
  }

  calculateTotal(): void {
    this.total = this.items.reduce((sum: number, item: any) => {
      return sum + Math.round(item.unitPrice * item.quantity * 100);
    }, 0) / 100;
  }

  increase(item: any): void {
    if (this.pendingItemIds.has(item.id)) return;
    this.updateQuantity(item, item.quantity + 1);
  }

  decrease(item: any): void {
    if (this.pendingItemIds.has(item.id)) return;
    if (item.quantity > 1) {
      this.updateQuantity(item, item.quantity - 1);
    }
  }

  private updateQuantity(item: any, newQty: number): void {
    this.pendingItemIds.add(item.id);
    const oldQty = item.quantity;
    item.quantity = newQty;
    const sub = this.cartService.updateCart(item.id, newQty)
      .pipe(finalize(() => {
        this.pendingItemIds.delete(item.id);
      }))
      .subscribe({
        next: () => {
          this.cartService.updateCartCount(this.items);
          this.calculateTotal();
        },
        error: (err) => {
          console.log('updateQuantity error, reverting:', err);
          item.quantity = oldQty;
          this.cartService.updateCartCount(this.items);
          this.calculateTotal();
        }
      });
    this.subs.push(sub);
  }

  remove(item: any): void {
    if (this.pendingItemIds.has(item.id)) return;
    this.pendingItemIds.add(item.id);
    const idx = this.items.indexOf(item);
    if (idx === -1) {
      this.pendingItemIds.delete(item.id);
      return;
    }
    this.items.splice(idx, 1);
    this.cartService.updateCartCount(this.items);
    this.calculateTotal();
    const sub = this.cartService.removeItem(item.id)
      .pipe(finalize(() => {
        this.pendingItemIds.delete(item.id);
      }))
      .subscribe({
        next: () => {},
        error: (err) => {
          console.log('remove error, reverting:', err);
          this.items.splice(idx, 0, item);
          this.cartService.updateCartCount(this.items);
          this.calculateTotal();
        }
      });
    this.subs.push(sub);
  }

  clearCart(): void {
    if (this.globalPending) return;
    const savedItems = [...this.items];
    const savedTotal = this.total;
    this.globalPending = true;
    this.items = [];
    this.total = 0;
    this.cartService.cartCount = 0;
    const sub = this.cartService.clearCart()
      .pipe(finalize(() => { this.globalPending = false; }))
      .subscribe({
        error: (err) => {
          console.log('clearCart error, reverting:', err);
          this.items = savedItems;
          this.total = savedTotal;
          this.cartService.updateCartCount(this.items);
        }
      });
    this.subs.push(sub);
  }

  checkout() {
    if (this.globalPending) return;
    this.globalPending = true;
    const sub = this.cartService.checkout(this.paymentMethod)
      .pipe(finalize(() => { this.globalPending = false; }))
      .subscribe({
        next: () => {
          this.loadCart();
          this.router.navigate(['/orders']);
        },
        error: (err: HttpErrorResponse) => {
          console.error('CHECKOUT ERROR FULL:', err);
          console.error('  STATUS:', err.status);
          console.error('  BODY:', err.error);
          console.error('  MESSAGE:', err.message);
          console.error('  DETAILS:', err.error?.details);
          const backendMsg = err.error?.details || err.error?.error || err.error?.message || 'Checkout failed';
          alert('Checkout failed: ' + backendMsg);
        }
      });
    this.subs.push(sub);
  }
}
