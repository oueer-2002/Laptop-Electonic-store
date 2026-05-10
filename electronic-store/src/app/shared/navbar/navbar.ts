import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.css']
})
export class NavbarComponent
implements OnInit {

  isLoggedIn = false;

  constructor(
    public cartService: CartService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {

    this.authService
      .isLoggedIn$
      .subscribe(status => {

        this.isLoggedIn = status;
      });
  }

  logout(): void {

    this.authService.logout();

    this.router.navigate(['/login']);
  }
}