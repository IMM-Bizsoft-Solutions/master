import { Injectable, Injector, inject } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

const SKIP_URLS = ['auth/login', 'assets/i18n/'];

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private auth: AuthService | null = null;
  private router = inject(Router);
  private injector = inject(Injector);

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const skip = SKIP_URLS.some(url => req.url.includes(url));
    if (skip) {
      return next.handle(req);
    }

    const token = localStorage.getItem('access_token');
    if (token) {
      req = req.clone({
        setHeaders: { Authorization: `Bearer ${token}` },
      });
    }

    return next.handle(req).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err.status === 401) {
          if (!this.auth) {
            this.auth = this.injector.get(AuthService);
          }
          this.auth.logout();
        }
        return throwError(() => err);
      })
    );
  }
}
