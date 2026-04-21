import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID, REQUEST } from '@angular/core';
import { isPlatformBrowser, isPlatformServer } from '@angular/common';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

const AUTH_HEADER = 'Authorization';
const TOKEN_COOKIE_NAME = 'rs_token';

const readTokenCookie = (cookieHeader: string | null): string | null => {
  if (!cookieHeader) return null;
  const match = cookieHeader
    .split(';')
    .find((c) => c.trim().startsWith(`${TOKEN_COOKIE_NAME}=`));
  return match ? decodeURIComponent(match.split('=')[1]?.trim() ?? '') : null;
};

export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  const platformId = inject(PLATFORM_ID);

  let token: string | null = null;

  if (isPlatformBrowser(platformId)) {
    token = inject(AuthService).getToken();
  } else if (isPlatformServer(platformId)) {
    const request = inject(REQUEST, { optional: true });
    token = readTokenCookie(request?.headers.get('cookie') ?? null);
  }

  const authReq = token
    ? req.clone({ setHeaders: { [AUTH_HEADER]: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((error) => {
      if (
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        isPlatformBrowser(platformId)
      ) {
        inject(AuthService).logout();
      }
      return throwError(() => error);
    })
  );
};
