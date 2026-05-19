import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private baseUrl = 'http://localhost:8082/api/catalog/products';

  constructor(private http: HttpClient) {}

  getAllProducts() {
    return this.http.get(this.baseUrl);
  }

  getProductById(id: number) {
    return this.http.get(`${this.baseUrl}/${id}`);
  }

  createProduct(product: any) {
    return this.http.post('http://localhost:8082/api/admin/products', product);
  }

  updateProduct(id: number, product: any) {
    return this.http.put(`http://localhost:8082/api/admin/products/${id}`, product);
  }

  deleteProduct(id: number) {
    return this.http.delete(`http://localhost:8082/api/admin/products/${id}`);
  }
}