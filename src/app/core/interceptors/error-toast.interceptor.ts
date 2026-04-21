import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformServer } from '@angular/common';
import { catchError, throwError } from 'rxjs';

const FALLBACK_ERROR_MESSAGE =
  'An error occurred. Please try again or contact technical support if the issue persists.';

const extractErrorMessage = (error: unknown): string => {
  if (!error) {
    return FALLBACK_ERROR_MESSAGE;
  }

  if (error instanceof HttpErrorResponse) {
    const payload = error.error as
      | { message?: unknown; errors?: unknown; response?: { errors?: unknown } }
      | undefined;
    const candidate = payload?.response?.errors ?? payload?.errors ?? payload?.message;
    if (Array.isArray(candidate) && candidate.length) {
      const flattenedCandidate = candidate.flat(Infinity);
      const firstMessage = flattenedCandidate.find(
        (item) => typeof item === 'string' && item.trim()
      );
      return (firstMessage as string | undefined)?.trim() || FALLBACK_ERROR_MESSAGE;
    }
    if (typeof candidate === 'string' && candidate.trim()) {
      return candidate.trim();
    }
  }

  if (
    error instanceof Error &&
    typeof error.message === 'string' &&
    error.message.trim()
  ) {
    return error.message.trim();
  }

  return FALLBACK_ERROR_MESSAGE;
};

export const errorToastInterceptor: HttpInterceptorFn = (req, next) => {
  const platformId = inject(PLATFORM_ID);

  if (isPlatformServer(platformId)) {
    return next(req);
  }

  return next(req).pipe(
    catchError((error) => {
      const message = extractErrorMessage(error);
      console.error('[rec-seeker]', message, error);
      return throwError(() => error);
    })
  );
};
