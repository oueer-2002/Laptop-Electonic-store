import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../core/services/product.service';
import { CategoryService } from '../../../core/services/category.service';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-products.html',
  styleUrls: ['./admin-products.css']
})
export class AdminProductsComponent implements OnInit {
  products: any[] = [];
  categories: any[] = [];
  loading = true;
  error = '';
  success = '';
  showForm = false;
  editMode = false;
  form: any = { name: '', description: '', price: 0, imageUrl: '', categoryId: null };

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService
  ) {}

  ngOnInit(): void {
    this.loadAll();
  }

  private loadAll(): void {
    this.loading = true;
    this.productService.getAllProducts().subscribe({
      next: (res: any) => { this.products = res; this.loadCategories(); },
      error: () => { this.error = 'Failed to load products'; this.loading = false; }
    });
  }

  private loadCategories(): void {
    this.categoryService.getAllCategories().subscribe({
      next: (res: any) => { this.categories = res; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  openAdd(): void {
    this.editMode = false;
    this.form = { name: '', description: '', price: 0, imageUrl: '', categoryId: null };
    this.showForm = true;
  }

  editingId: number | null = null;

  openEdit(p: any): void {
    this.editMode = true;
    this.editingId = p.id;
    this.form = {
      id: p.id, name: p.name, description: p.description, price: p.price,
      imageUrl: p.imageUrl, categoryId: p.categoryId
    };
    this.showForm = true;
  }

  save(): void {
    if (!this.form.name?.trim()) { this.error = 'Product name is required'; return; }
    if (!this.form.price || this.form.price <= 0) { this.error = 'Price must be greater than 0'; return; }

    this.error = '';
    this.success = '';

    if (this.editMode) {
      if (this.editingId == null) return;
this.productService.updateProduct(this.editingId, this.form).subscribe({
        next: () => { this.success = 'Product updated'; this.showForm = false; this.loadAll(); },
        error: (err) => { this.error = err.error?.message || 'Update failed'; }
      });
    } else {
      this.productService.createProduct(this.form).subscribe({
        next: () => { this.success = 'Product created'; this.showForm = false; this.loadAll(); },
        error: (err) => { this.error = err.error?.message || 'Create failed'; }
      });
    }
  }

  deleteProduct(id: number): void {
    if (!confirm('Delete this product?')) return;
    this.productService.deleteProduct(id).subscribe({
      next: () => { this.success = 'Product deleted'; this.loadAll(); },
      error: () => { this.error = 'Delete failed'; }
    });
  }

  cancelForm(): void {
    this.showForm = false;
    this.error = '';
  }
}
