
import {
  HttpInterceptorFn,
  HttpClient,
  HttpBackend
} from '@angular/common/http';

import { inject } from '@angular/core';
import { Router } from '@angular/router';

import { catchError, switchMap, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const router = inject(Router);
  const httpBackend = inject(HttpBackend);

  // Cliente HTTP sin interceptores para evitar ciclos
  const http = new HttpClient(httpBackend);

  const token = localStorage.getItem('token');

  const request = token
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      })
    : req;

  return next(request).pipe(
    catchError((error) => {

      // No intentar renovar el token durante login o refresh
      if (
        error.status !== 401 ||
        req.url.includes('/auth/login') ||
        req.url.includes('/auth/refresh')
      ) {
        return throwError(() => error);
      }

      const refreshToken = localStorage.getItem('refreshToken');

      if (!refreshToken) {
        cerrarSesion();
        router.navigate(['/login']);
        return throwError(() => error);
      }

      // Solicitar un nuevo Access Token
      return http.post<any>(
        `${environment.apiUrl}/auth/refresh`,
        { refreshToken }
      ).pipe(

        switchMap((res) => {

          localStorage.setItem('token', res.accessToken);

          // Repetir la petición original con el nuevo token
          const nuevaRequest = req.clone({
            setHeaders: {
              Authorization: `Bearer ${res.accessToken}`
            }
          });

          return next(nuevaRequest);
        }),

        catchError((refreshError) => {
          cerrarSesion();
          router.navigate(['/login']);

          return throwError(() => refreshError);
        })
      );
    })
  );
};

function cerrarSesion() {
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('usuario');
}
