import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AdminService } from '../../../core/services/admin.service';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-orders.html',
  styleUrls: ['./admin-orders.css']
})
export class AdminOrdersComponent implements OnInit {
  orders: any[] = [];
  loading = true;
  error = '';
  success = '';
  selectedOrder: any = null;

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  private loadOrders(): void {
    this.loading = true;
    this.adminService.getOrders().subscribe({
      next: (res: any) => { this.orders = res; this.loading = false; },
      error: () => { this.error = 'Failed to load orders'; this.loading = false; }
    });
  }

  viewDetails(order: any): void {
    this.selectedOrder = this.selectedOrder?.id === order.id ? null : order;
  }

  updateStatus(orderId: number, status: string): void {
    this.adminService.updateOrderStatus(orderId, status).subscribe({
      next: () => {
        this.success = `Order #${orderId} status updated to ${status}`;
        this.loadOrders();
      },
      error: () => { this.error = 'Failed to update order status'; }
    });
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      'PENDING': 'status-pending',
      'CONFIRMED': 'status-confirmed',
      'PROCESSING': 'status-processing',
      'SHIPPED': 'status-shipped',
      'DELIVERED': 'status-delivered',
      'CANCELLED': 'status-cancelled'
    };
    return map[status] || '';
  }

  allowedTransitions(status: string): string[] {
    const transitions: Record<string, string[]> = {
      'PENDING': ['CONFIRMED', 'CANCELLED'],
      'CONFIRMED': ['PROCESSING', 'CANCELLED'],
      'PROCESSING': ['SHIPPED'],
      'SHIPPED': ['DELIVERED'],
      'DELIVERED': [],
      'CANCELLED': []
    };
    return transitions[status] || [];
  }
}
