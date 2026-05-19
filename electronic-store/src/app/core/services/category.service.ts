import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {

  private baseUrl = 'http://localhost:8082/api/categories';

  constructor(private http: HttpClient) {}

  getAllCategories() {
    return this.http.get(this.baseUrl);
  }

  createCategory(category: any) {
    return this.http.post('http://localhost:8082/api/admin/categories', category);
  }

  updateCategory(id: number, category: any) {
    return this.http.put(`http://localhost:8082/api/admin/categories/${id}`, category);
  }

  deleteCategory(id: number) {
    return this.http.delete(`http://localhost:8082/api/admin/categories/${id}`);
  }
}