import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private baseUrl = 'http://localhost:8082/api/admin';

  constructor(private http: HttpClient) {}

  // Dashboard
  getDashboardStats(): Observable<any> {
    return forkJoin({
      products: this.http.get<any[]>('http://localhost:8082/api/catalog/products').pipe(map(r => r.length)),
      categories: this.http.get<any[]>('http://localhost:8082/api/categories').pipe(map(r => r.length)),
      orders: this.http.get<any[]>(`${this.baseUrl}/orders`).pipe(map(r => r.length)),
      inventory: this.http.get<any[]>(`${this.baseUrl}/inventory`).pipe(
        catchError(() => of([]))
      )
    }).pipe(
      map(data => ({
        products: data.products,
        categories: data.categories,
        orders: data.orders,
        lowStock: data.inventory.filter((i: any) => i.quantity < 5).length
      }))
    );
  }

  // Inventory
  getInventory(): Observable<any> {
    return this.http.get(`${this.baseUrl}/inventory`);
  }

  updateInventory(productId: number, quantity: number): Observable<any> {
    return this.http.put(`${this.baseUrl}/inventory/${productId}`, { quantity });
  }

  // Orders
  getOrders(): Observable<any> {
    return this.http.get(`${this.baseUrl}/orders`);
  }

  updateOrderStatus(orderId: number, status: string): Observable<any> {
    return this.http.put(`${this.baseUrl}/orders/${orderId}/status`, { status });
  }
}
