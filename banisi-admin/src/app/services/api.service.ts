
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = 'https://localhost:7142/api';

  constructor(private http: HttpClient) { 
    console.log('🔗 API Service initialized with URL:', this.baseUrl);
  }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    console.log('🔑 Token found:', token ? 'YES' : 'NO');
    
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    });
  }

  private handleError(error: HttpErrorResponse) {
    console.error('❌ API Error:', error);
    
    if (error.status === 0) {
      console.error('🚫 Connection failed - Check CORS or backend is running');
    } else if (error.status === 401) {
      console.error('🔒 Unauthorized - Check authentication');
    } else if (error.status === 404) {
      console.error('📭 Not Found - Check endpoint URL');
    }
    
    return throwError(() => error);
  }

  get<T>(endpoint: string): Observable<T> {
    const url = `${this.baseUrl}${endpoint}`;
    console.log('🚀 GET Request to:', url);
    
    return this.http.get<T>(url, { 
      headers: this.getHeaders() 
    }).pipe(
      tap((response) => {
        console.log('✅ GET Response:', response);
      }),
      catchError(this.handleError)
    );
  }

  post<T>(endpoint: string, data: any): Observable<T> {
    const url = `${this.baseUrl}${endpoint}`;
    console.log('🚀 POST Request to:', url, 'Data:', data);
    
    return this.http.post<T>(url, data, { 
      headers: this.getHeaders() 
    }).pipe(
      tap((response) => {
        console.log('✅ POST Response:', response);
      }),
      catchError(this.handleError)
    );
  }

  put<T>(endpoint: string, data: any): Observable<T> {
    const url = `${this.baseUrl}${endpoint}`;
    console.log('🚀 PUT Request to:', url, 'Data:', data);
    
    return this.http.put<T>(url, data, { 
      headers: this.getHeaders() 
    }).pipe(
      tap((response) => {
        console.log('✅ PUT Response:', response);
      }),
      catchError(this.handleError)
    );
  }

  delete<T>(endpoint: string): Observable<T> {
    const url = `${this.baseUrl}${endpoint}`;
    console.log('🚀 DELETE Request to:', url);
    
    return this.http.delete<T>(url, { 
      headers: this.getHeaders() 
    }).pipe(
      tap((response) => {
        console.log('✅ DELETE Response:', response);
      }),
      catchError(this.handleError)
    );
  }
}