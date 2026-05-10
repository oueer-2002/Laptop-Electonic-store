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
    return this.http.post(this.baseUrl, category);
  }
}