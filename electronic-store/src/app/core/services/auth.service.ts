import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface AuthResponse {
  token: string;
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private baseUrl = 'http://localhost:8082/api/auth';

  private loggedIn = new BehaviorSubject<boolean>(this.hasUser());

  isLoggedIn$ = this.loggedIn.asObservable();

  private currentUser: AuthResponse | null = null;

  constructor(private http: HttpClient) {
    this.loadUser();
  }

  register(data: any) {
    return this.http.post<AuthResponse>(`${this.baseUrl}/register`, data).pipe(
      tap(res => this.saveAuth(res))
    );
  }

  login(data: any) {
    return this.http.post<AuthResponse>(`${this.baseUrl}/login`, data).pipe(
      tap(res => this.saveAuth(res))
    );
  }

  private saveAuth(res: AuthResponse): void {
    localStorage.setItem('token', res.token);
    localStorage.setItem('user', JSON.stringify(res));
    this.currentUser = res;
    this.loggedIn.next(true);
  }

  private loadUser(): void {
    const stored = localStorage.getItem('user');
    if (stored) {
      try {
        this.currentUser = JSON.parse(stored);
      } catch {
        this.clearAuth();
      }
    }
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getUser(): AuthResponse | null {
    if (!this.currentUser) this.loadUser();
    return this.currentUser;
  }

  getRole(): string | null {
    return this.getUser()?.role ?? null;
  }

  isAdmin(): boolean {
    return this.getRole() === 'ADMIN';
  }

  logout(): void {
    this.clearAuth();
  }

  private clearAuth(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUser = null;
    this.loggedIn.next(false);
  }

  hasUser(): boolean {
    return !!localStorage.getItem('token');
  }
}