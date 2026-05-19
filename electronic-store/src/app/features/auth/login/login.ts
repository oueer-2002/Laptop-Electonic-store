import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {

  email = '';
  password = '';
  submitted = false;
  pending = false;

   constructor(
  private authService: AuthService,
  private router: Router
) {}

login() {

  this.submitted = true;

  if (!this.email || !this.password || this.pending) {

    return;
  }

  this.pending = true;
  const data = {
    email: this.email,
    password: this.password
  };

  this.authService.login(data)
    .subscribe({

      next: (res: any) => {

        this.pending = false;

        this.router.navigate(['/']);
      },

      error: (err) => {

        this.pending = false;
        console.log(err);

        const message = err.status === 0 ? 'Server unreachable. Check your connection.'
          : err.status === 401 ? 'Invalid email or password.'
          : 'Login failed. Please try again.';
        alert(message);
      }
    });
}
}