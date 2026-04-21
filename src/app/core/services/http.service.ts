import { inject, Injectable, InjectionToken } from '@angular/core';
import { HttpClient, HttpContext, HttpHeaders, HttpParams } from '@angular/common/http';
import { catchError, map, Observable, throwError } from 'rxjs';
import { ClassConstructor, plainToClass } from 'class-transformer';
import { AppError } from '@rs/common/errors';

export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL');

export interface HttpOptions<V> {
  headers?:
    | HttpHeaders
    | {
        [header: string]: string | string[];
      };
  context?: HttpContext;
  observe?: 'body';
  params?:
    | HttpParams
    | {
        [param: string]:
          | string
          | number
          | boolean
          | ReadonlyArray<string | number | boolean>;
      };
  reportProgress?: boolean;
  responseType?: 'json';
  withCredentials?: boolean;
  Model?: ClassConstructor<V extends Array<infer U> ? U : V>;
}

@Injectable({
  providedIn: 'root',
})
export class HttpService {
  private readonly httpClient = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  get<T>(url: string, options?: HttpOptions<T>): Observable<T> {
    return this.httpClient
      .get<T>(this.getUrl(url), this.applyDefaultOptions(options))
      .pipe(
        map((body: unknown) => this.extractData<T>(body)),
        map((data) => this.maybeTransform<T>(data, options)),
        catchError((err) => throwError(() => this.handleError(err)))
      );
  }

  getBlob(
    url: string,
    options?: Omit<HttpOptions<unknown>, 'responseType' | 'Model'>
  ): Observable<Blob> {
    return this.httpClient
      .get(this.getUrl(url), {
        ...(this.applyDefaultOptions(options) as Record<string, unknown>),
        responseType: 'blob',
      })
      .pipe(
        map((body) => body as Blob),
        catchError((err) => throwError(() => this.handleError(err)))
      );
  }

  post<T>(url: string, body: unknown, options?: HttpOptions<T>): Observable<T> {
    return this.httpClient
      .post<T>(this.getUrl(url), body, this.applyDefaultOptions(options))
      .pipe(
        map((responseBody: unknown) => this.extractData<T>(responseBody)),
        map((data) => this.maybeTransform<T>(data, options)),
        catchError((err) => throwError(() => this.handleError(err)))
      );
  }

  put<T>(url: string, body: unknown, options?: HttpOptions<T>): Observable<T> {
    return this.httpClient
      .put<T>(this.getUrl(url), body, this.applyDefaultOptions(options))
      .pipe(
        map((responseBody: unknown) => this.extractData<T>(responseBody)),
        map((data) => this.maybeTransform<T>(data, options)),
        catchError((err) => throwError(() => this.handleError(err)))
      );
  }

  patch<T>(url: string, body: unknown, options?: HttpOptions<T>): Observable<T> {
    return this.httpClient
      .patch<T>(this.getUrl(url), body, this.applyDefaultOptions(options))
      .pipe(
        map((responseBody: unknown) => this.extractData<T>(responseBody)),
        map((data) => this.maybeTransform<T>(data, options)),
        catchError((err) => throwError(() => this.handleError(err)))
      );
  }

  delete<T>(url: string, options?: HttpOptions<T> & { body?: unknown }): Observable<T> {
    const { body, ...httpOptions } = options || {};

    if (body !== undefined) {
      return this.httpClient
        .request<T>('DELETE', this.getUrl(url), {
          ...this.applyDefaultOptions(httpOptions),
          body,
        })
        .pipe(
          map((responseBody: unknown) => this.extractData<T>(responseBody)),
          map((data) => this.maybeTransform<T>(data, options)),
          catchError((err) => throwError(() => this.handleError(err)))
        );
    }

    return this.httpClient
      .delete<T>(this.getUrl(url), this.applyDefaultOptions(httpOptions))
      .pipe(
        map((responseBody: unknown) => this.extractData<T>(responseBody)),
        map((data) => this.maybeTransform<T>(data, options)),
        catchError((err) => throwError(() => this.handleError(err)))
      );
  }

  private getUrl(endpoint: string): string {
    return `${this.baseUrl}${endpoint}`.replace(/([^:]\/)\/+/g, '$1');
  }

  private extractData<T>(body: unknown): T {
    if (!body || typeof body !== 'object') {
      return body as T;
    }
    const direct = (body as { data?: T }).data;
    if (direct !== undefined) {
      return direct;
    }
    const wrapped = (body as { response?: { data?: T } }).response?.data;
    if (wrapped !== undefined) {
      return wrapped;
    }
    return body as T;
  }

  private handleError(error: unknown): unknown {
    return AppError.from(error as Error);
  }

  private applyDefaultOptions<T extends { withCredentials?: boolean }>(options?: T): T {
    return {
      ...options,
      withCredentials: true,
    } as T;
  }

  private maybeTransform<T>(data: T, options?: HttpOptions<T>): T {
    if (!options?.Model) {
      return data;
    }
    const Model = options.Model as unknown as ClassConstructor<unknown>;
    if (Array.isArray(data)) {
      return plainToClass(Model, data) as T;
    }
    return plainToClass(Model, data) as T;
  }
}
