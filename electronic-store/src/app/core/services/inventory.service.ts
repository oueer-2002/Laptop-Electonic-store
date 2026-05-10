import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class InventoryService {

  private baseUrl = 'http://localhost:8082/api/inventory';

  constructor(private http: HttpClient) {}

  getInventory(productId: number) {
    return this.http.get(`${this.baseUrl}/${productId}`);
  }

  addInventory(inventoryData: any) {
    return this.http.post(`${this.baseUrl}/add`, inventoryData);
  }

  updateInventory(inventoryData: any) {
    return this.http.put(`${this.baseUrl}/update`, inventoryData);
  }

  deleteInventory(productId: number) {
    return this.http.delete(`${this.baseUrl}/${productId}`);
  }
}