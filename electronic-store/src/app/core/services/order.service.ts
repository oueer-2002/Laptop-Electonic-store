import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class OrderService {

  private baseUrl = 'http://localhost:8082/api/orders';

  constructor(private http: HttpClient) {}

  createOrder(userId: number) {
    return this.http.post(`${this.baseUrl}/create/${userId}`, {});
  }

  getOrderById(id: number) {
    return this.http.get(`${this.baseUrl}/${id}`);
  }

  getOrdersByUser(userId: number) {
    return this.http.get(`${this.baseUrl}/user/${userId}`);
  }

  getOrdersByStatus(status: string) {
    return this.http.get(`${this.baseUrl}/status/${status}`);
  }
}