import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private baseUrl =
    'http://localhost:8082/api/auth';

  private loggedIn =
    new BehaviorSubject<boolean>(
      this.hasUser()
    );

  isLoggedIn$ =
    this.loggedIn.asObservable();

  constructor(
    private http: HttpClient
  ) {}

  register(data: any) {

    return this.http.post(
      `${this.baseUrl}/register`,
      data
    );
  }

  login(data: any) {

    return this.http.post(
      `${this.baseUrl}/login`,
      data
    );
  }

  saveUser(user: any): void {

    localStorage.setItem(
      'user',
      JSON.stringify(user)
    );

    this.loggedIn.next(true);
  }

  getUser() {

    const user =
      localStorage.getItem('user');

    return user
      ? JSON.parse(user)
      : null;
  }

  getCurrentUserId(): number {

    const user = this.getUser();

    return user?.id;
  }

  logout(): void {

    localStorage.removeItem('user');

    this.loggedIn.next(false);
  }

  hasUser(): boolean {

    return !!localStorage.getItem(
      'user'
    );
  }
}