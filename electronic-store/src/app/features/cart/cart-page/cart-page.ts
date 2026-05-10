import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-cart-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cart-page.html',
  styleUrls: ['./cart-page.css']
})
export class CartPageComponent implements OnInit {

  cart: any = null;
  items: any[] = [];
  total = 0;

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private router: Router
  ) {}

 ngOnInit(): void {

  this.loadCart();

  this.router.events
    .pipe(filter(event => event instanceof NavigationEnd))
    .subscribe(() => {

      this.loadCart();

    });
}

  loadCart(): void {

  this.cartService.getCart(1).subscribe({
    next: (data: any) => {

      this.items = [...(data?.items || [])];

      this.calculateTotal();
    }
  });
}

calculateTotal(): void {

  this.total = this.items.reduce((sum: number, item: any) => {

    return sum + Math.round(item.unitPrice * item.quantity * 100);

  }, 0) / 100;
}

increase(item: any): void {
  item.quantity++;
  this.update(item);
  this.calculateTotal();
}

decrease(item: any): void {
  if (item.quantity > 1) {
    item.quantity--;
    this.update(item);
    this.calculateTotal();
  }
}

  update(item: any): void {
    this.cartService.updateCart(item).subscribe({
      next: () => this.loadCart(),
      error: (err) => console.log(err)
    });
  }

  remove(item: any): void {
    this.cartService.removeItem(item.id).subscribe({
      next: () => this.loadCart(),
      error: (err) => console.log(err)
    });
  }

  clearCart(): void {
    this.cartService.clearCart(1).subscribe({
      next: () => {
        this.items = [];
        this.total = 0;
      },
      error: (err) => console.log(err)
    });
  }

 checkout() {

  this.cartService.checkout(1).subscribe({
    next: (res) => {
      console.log("CHECKOUT SUCCESS:", res);
      alert("Order placed!");
    },
    error: (err) => {
      console.log("CHECKOUT ERROR:", err);
      alert("Checkout failed");
    }
  });

}
}