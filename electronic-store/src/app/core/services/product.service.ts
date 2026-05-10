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
    return this.http.post(this.baseUrl, product);
  }
}