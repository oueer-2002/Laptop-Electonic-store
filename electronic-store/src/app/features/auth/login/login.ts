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

   constructor(
  private authService: AuthService,
  private router: Router
) {}

login() {

  this.submitted = true;

  if (!this.email || !this.password) {

    return;
  }

  const data = {
    email: this.email,
    password: this.password
  };

  this.authService.login(data)
    .subscribe({

      next: (res: any) => {

        console.log(res);

        this.authService.saveUser(res);

        this.router.navigate(['/']);
      },

      error: (err) => {

        console.log(err);

        alert('Invalid email or password');
      }
    });
}
}