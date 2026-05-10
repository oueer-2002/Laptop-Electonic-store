import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private baseUrl = 'http://localhost:8082/api/cart';

  constructor(private http: HttpClient) {}

getCart(userId: number) {
  return this.http.get(`${this.baseUrl}/user/${userId}`);
}

getCartCount(userId: number) {
  return this.http.get<any>(`${this.baseUrl}/user/${userId}`);
}

cartCount = 0;

addToCart(params: any) {
  return this.http.post(
    `${this.baseUrl}/add?userId=${params.userId}&productId=${params.productId}&quantity=${params.quantity}`,
    {}
  );
}

  updateCart(cartData: any) {
    return this.http.put(`${this.baseUrl}/update`, cartData);
  }

  removeItem(itemId: number) {
    return this.http.delete(`${this.baseUrl}/item/${itemId}`);
  }

  clearCart(userId: number) {
    return this.http.delete(`${this.baseUrl}/clear/${userId}`);
  }

  checkout(userId: number) {
  return this.http.post(`http://localhost:8082/api/orders/create/${userId}`, {});
}
}