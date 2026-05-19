import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../core/services/admin.service';
import { ProductService } from '../../../core/services/product.service';

@Component({
  selector: 'app-admin-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-inventory.html',
  styleUrls: ['./admin-inventory.css']
})
export class AdminInventoryComponent implements OnInit {
  products: any[] = [];
  inventory: any[] = [];
  loading = true;
  error = '';
  success = '';
  editProductId: number | null = null;
  editQuantity = 0;

  constructor(
    private adminService: AdminService,
    private productService: ProductService
  ) {}

  ngOnInit(): void {
    this.loadAll();
  }

  private loadAll(): void {
    this.loading = true;
    this.productService.getAllProducts().subscribe({
      next: (res: any) => { this.products = res; this.loadInventory(); },
      error: () => { this.error = 'Failed to load products'; this.loading = false; }
    });
  }

  private loadInventory(): void {
    this.adminService.getInventory().subscribe({
      next: (res: any) => {
        this.inventory = res;
        this.mergeInventory();
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  private mergeInventory(): void {
    for (const product of this.products) {
      const inv = this.inventory.find((i: any) => i.productId === product.id);
      (product as any).stockQuantity = inv ? inv.quantity : 0;
      (product as any).inventoryId = inv ? inv.id : null;
    }
  }

  getLowStockProducts(): any[] {
    return this.products.filter((p: any) => p.stockQuantity !== undefined && p.stockQuantity < 5);
  }

  startEdit(p: any): void {
    this.editProductId = p.id;
    this.editQuantity = p.stockQuantity;
  }

  saveStock(productId: number): void {
    if (this.editQuantity < 0) { this.error = 'Quantity cannot be negative'; return; }
    this.error = '';
    this.success = '';
    this.adminService.updateInventory(productId, this.editQuantity).subscribe({
      next: () => {
        this.success = 'Stock updated';
        this.editProductId = null;
        this.loadAll();
      },
      error: (err) => { this.error = err.error?.message || 'Update failed'; }
    });
  }

  cancelEdit(): void {
    this.editProductId = null;
  }
}
