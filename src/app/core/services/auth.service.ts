import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, tap } from 'rxjs';
import { HttpService } from './http.service';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthSession {
  token: string;
  role: 'seeker' | 'company' | 'admin';
  userId: string;
}

const TOKEN_STORAGE_KEY = 'rs.auth.token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly session = signal<AuthSession | null>(null);
  readonly isAuthenticated = signal<boolean>(false);

  login(payload: LoginPayload): Observable<AuthSession> {
    return this.http
      .post<AuthSession>('/auth/login', payload)
      .pipe(tap((session) => this.persist(session)));
  }

  logout(): void {
    this.session.set(null);
    this.isAuthenticated.set(false);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  }

  getToken(): string | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  }

  private persist(session: AuthSession): void {
    this.session.set(session);
    this.isAuthenticated.set(true);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(TOKEN_STORAGE_KEY, session.token);
    }
  }
}
