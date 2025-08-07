import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ApiService } from './api.service';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private apiService: ApiService) {
    // Verificar si hay token al inicializar
    const token = localStorage.getItem('token');
    if (token) {
      this.verifyToken();
    }
  }

  login(username: string, password: string): Observable<any> {
    return this.apiService.post('/Auth/login', { username, password })
      .pipe(
        tap((response: any) => {
          if (response.success && response.data.token) {
            localStorage.setItem('token', response.data.token);
            this.currentUserSubject.next(response.data);
          }
        })
      );
  }

  logout(): void {
    localStorage.removeItem('token');
    this.currentUserSubject.next(null);
  }

  verifyToken(): Observable<any> {
    return this.apiService.get('/Auth/verify')
      .pipe(
        tap((response: any) => {
          if (response.success) {
            this.currentUserSubject.next(response.data);
          } else {
            this.logout();
          }
        })
      );
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }
}
