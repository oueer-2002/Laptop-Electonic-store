import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private baseUrl = 'http://localhost:8082/api/cart';

  constructor(private http: HttpClient) {}

  private cartCountSubject = new BehaviorSubject<number>(0);
  cartCount$ = this.cartCountSubject.asObservable();

  get cartCount(): number {
    return this.cartCountSubject.value;
  }

  set cartCount(val: number) {
    this.cartCountSubject.next(val);
  }

  updateCartCount(items: any[]): void {
    this.cartCount = items.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0);
  }

getCart() {
  return this.http.get(`${this.baseUrl}/me`);
}

addToCart(productId: number, quantity: number) {
  return this.http.post(`${this.baseUrl}/add`, { productId, quantity });
}

  updateCart(cartItemId: number, quantity: number) {
    const params = new HttpParams()
      .set('cartItemId', cartItemId)
      .set('quantity', quantity);
    return this.http.put(`${this.baseUrl}/update`, null, { params });
  }

  removeItem(itemId: number) {
    return this.http.delete(`${this.baseUrl}/item/${itemId}`);
  }

  clearCart() {
    return this.http.delete(`${this.baseUrl}/clear`);
  }

  checkout(paymentMethod: string = 'CASH') {
    return this.http.post(`http://localhost:8082/api/orders/create`, { paymentMethod });
}
}