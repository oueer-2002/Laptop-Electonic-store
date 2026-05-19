import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReviewService } from '../../../core/services/review.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-product-reviews',
  imports: [CommonModule, FormsModule],
  templateUrl: './product-reviews.html',
  styleUrl: './product-reviews.css'
})
export class ProductReviewsComponent implements OnInit {

  reviews: any[] = [];
  productId!: number;

  newReview = {
    productId: 0,
    authorName: '',
    comment: '',
    rating: 5
  };

  constructor(
    private reviewService: ReviewService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.productId = Number(this.route.snapshot.paramMap.get('id'));
    this.newReview.productId = this.productId;

    this.loadReviews();
  }

  loadReviews() {
    this.reviewService.getReviewsByProduct(this.productId).subscribe({
      next: (data: any) => this.reviews = data,
      error: (err: any) => console.log(err)
    });
  }

  submitReview() {
    this.reviewService.createReview(this.newReview).subscribe({
      next: () => {
        this.loadReviews();
        this.newReview.authorName = '';
        this.newReview.comment = '';
        this.newReview.rating = 5;
      },
      error: (err: any) => console.log(err)
    });
  }
}