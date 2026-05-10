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

  constructor(
  private authService: AuthService,
  private router: Router
) {}

 register() {

  this.submitted = true;

  if (!this.firstName || !this.lastName || !this.email || !this.password) { return; }

  const data = {
    firstName: this.firstName,
    lastName: this.lastName,
    email: this.email,
    password: this.password
  };

  this.authService.register(data)
    .subscribe({

      next: (res) => {

        console.log(res);

        alert('Account created successfully');

        this.router.navigate(['/login']);
      },

      error: (err) => {

        console.log(err);

        alert('Registration failed');
      }
    });
}
}