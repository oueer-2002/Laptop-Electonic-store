import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService } from '../../../core/services/order.service';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';

type Filter = 'ALL' | 'PENDING' | 'CONFIRMED' | 'CANCELLED';

@Component({
  selector: 'app-order-list',
  imports: [CommonModule, RouterModule],
  templateUrl: './order-list.html',
  styleUrl: './order-list.css'
})
export class OrderListComponent implements OnInit {

  orders: any[] = [];
  activeFilter: Filter = 'ALL';
  confirmPending = new Set<number>();
  cancelPending = new Set<number>();

  constructor(
    private orderService: OrderService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.authService.hasUser()) {
      this.router.navigate(['/login']);
      return;
    }
    this.loadOrders();
  }

  private loadOrders(): void {
    this.orderService.getMyOrders().subscribe({
      next: (data: any) => {
        this.orders = Array.isArray(data) ? data : [];
      },
      error: (err) => console.error('Failed to load orders:', err)
    });
  }

  setFilter(f: Filter): void {
    this.activeFilter = f;
  }

  get filteredOrders(): any[] {
    if (this.activeFilter === 'ALL') return this.orders;
    return this.orders.filter(o => o.status === this.activeFilter);
  }

  get showEmpty(): boolean {
    return this.filteredOrders.length === 0 && this.orders.length > 0;
  }

  confirmOrder(orderId: number): void {
    if (this.confirmPending.has(orderId)) return;
    this.confirmPending.add(orderId);
    this.orderService.confirmOrder(orderId).subscribe({
      next: () => {
        this.confirmPending.delete(orderId);
        this.loadOrders();
      },
      error: (err) => {
        this.confirmPending.delete(orderId);
        console.error('Confirm failed:', err);
        alert('Failed to confirm order: ' + (err.error?.error || err.message));
      }
    });
  }

  cancelOrder(orderId: number): void {
    if (this.cancelPending.has(orderId)) return;
    if (!confirm('Are you sure you want to cancel this order?')) return;
    this.cancelPending.add(orderId);
    this.orderService.cancelOrder(orderId).subscribe({
      next: () => {
        this.cancelPending.delete(orderId);
        this.loadOrders();
      },
      error: (err) => {
        this.cancelPending.delete(orderId);
        console.error('Cancel failed:', err);
        alert('Failed to cancel order: ' + (err.error?.error || err.message));
      }
    });
  }

  isPendingAction(orderId: number): boolean {
    return this.confirmPending.has(orderId) || this.cancelPending.has(orderId);
  }

  statusClass(status: string): string {
    const map: Record<string, string> = {
      PENDING: 'status-pending',
      CONFIRMED: 'status-confirmed',
      CANCELLED: 'status-cancelled',
      PROCESSING: 'status-processing',
      SHIPPED: 'status-shipped',
      DELIVERED: 'status-delivered'
    };
    return map[status] || '';
  }
}
