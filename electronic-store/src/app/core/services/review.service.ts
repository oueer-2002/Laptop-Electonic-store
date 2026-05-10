import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ReviewService {

  private baseUrl = 'http://localhost:8082/api/reviews';

  constructor(private http: HttpClient) {}

  createReview(reviewData: any) {
    return this.http.post(this.baseUrl, reviewData);
  }

  getReviewsByProduct(productId: number) {
    return this.http.get(`${this.baseUrl}/product/${productId}`);
  }

  getAverageRating(productId: number) {
    return this.http.get(`${this.baseUrl}/product/${productId}/average`);
  }
}