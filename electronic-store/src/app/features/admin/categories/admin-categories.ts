import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../../../core/services/category.service';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-categories.html',
  styleUrls: ['./admin-categories.css']
})
export class AdminCategoriesComponent implements OnInit {
  categories: any[] = [];
  loading = true;
  error = '';
  success = '';
  showForm = false;
  editMode = false;
  form: any = { name: '', description: '' };

  constructor(private categoryService: CategoryService) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  private loadCategories(): void {
    this.loading = true;
    this.categoryService.getAllCategories().subscribe({
      next: (res: any) => { this.categories = res; this.loading = false; },
      error: () => { this.error = 'Failed to load categories'; this.loading = false; }
    });
  }

  openAdd(): void {
    this.editMode = false;
    this.form = { name: '', description: '' };
    this.showForm = true;
  }

  editingId: number | null = null;

  openEdit(c: any): void {
    this.editMode = true;
    this.editingId = c.id;
    this.form = { name: c.name, description: c.description };
    this.showForm = true;
  }

  save(): void {
    if (!this.form.name?.trim()) { this.error = 'Category name is required'; return; }
    this.error = '';
    this.success = '';

    if (this.editMode) {
      this.categoryService.updateCategory(this.editingId!, this.form).subscribe({
        next: () => { this.success = 'Category updated'; this.showForm = false; this.loadCategories(); },
        error: (err) => { this.error = err.error?.message || 'Update failed'; }
      });
    } else {
      this.categoryService.createCategory(this.form).subscribe({
        next: () => { this.success = 'Category created'; this.showForm = false; this.loadCategories(); },
        error: (err) => { this.error = err.error?.message || 'Create failed'; }
      });
    }
  }

  deleteCategory(id: number): void {
    if (!confirm('Delete this category?')) return;
    this.categoryService.deleteCategory(id).subscribe({
      next: () => { this.success = 'Category deleted'; this.loadCategories(); },
      error: () => { this.error = 'Delete failed - category may have products'; }
    });
  }

  cancelForm(): void {
    this.showForm = false;
    this.error = '';
  }
}
