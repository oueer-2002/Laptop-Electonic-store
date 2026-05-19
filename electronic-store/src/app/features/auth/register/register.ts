import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  imports: [CommonModule, FormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class RegisterComponent {

  firstName = '';
  lastName = '';
  email = '';
  password = '';
  submitted = false;
  pending = false;

  constructor(
  private authService: AuthService,
  private router: Router
) {}

 register() {

  this.submitted = true;

  if (!this.firstName || !this.lastName || !this.email || !this.password || this.pending) { return; }

  this.pending = true;
  const data = {
    firstName: this.firstName,
    lastName: this.lastName,
    email: this.email,
    password: this.password
  };

  this.authService.register(data)
    .subscribe({

      next: (res) => {

        this.pending = false;
        console.log(res);

        alert('Account created successfully');

        this.router.navigate(['/login']);
      },

      error: (err) => {

        this.pending = false;
        console.log(err);

        const message = err.status === 0 ? 'Server unreachable. Check your connection.'
          : err.status === 409 ? 'Email already in use.'
          : 'Registration failed. Please try again.';
        alert(message);
      }
    });
}
}