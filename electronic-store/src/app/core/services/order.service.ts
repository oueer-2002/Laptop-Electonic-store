import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class OrderService {

  private baseUrl = 'http://localhost:8082/api/orders';

  constructor(private http: HttpClient) {}

  createOrder(paymentMethod: string = 'CASH') {
    return this.http.post(`${this.baseUrl}/create`, { paymentMethod });
  }

  getMyOrders() {
    return this.http.get(`${this.baseUrl}/mine`);
  }

  getOrderById(id: number) {
    return this.http.get(`${this.baseUrl}/${id}`);
  }

  getOrdersByStatus(status: string) {
    return this.http.get(`${this.baseUrl}/status/${status}`);
  }

  confirmOrder(orderId: number) {
    return this.http.put(`${this.baseUrl}/${orderId}/confirm`, {});
  }

  cancelOrder(orderId: number) {
    return this.http.put(`${this.baseUrl}/${orderId}/cancel`, {});
  }
}