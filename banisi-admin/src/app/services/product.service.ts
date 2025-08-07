import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  constructor(private apiService: ApiService) { }

  getProducts(): Observable<any> {
    return this.apiService.get('/Products');
  }

  getProduct(id: number): Observable<any> {
    return this.apiService.get(`/Products/${id}`);
  }

  createProduct(product: any): Observable<any> {
    return this.apiService.post('/Products', product);
  }

  updateProduct(id: number, product: any): Observable<any> {
    return this.apiService.put(`/Products/${id}`, product);
  }

  deleteProduct(id: number): Observable<any> {
    return this.apiService.delete(`/Products/${id}`);
  }

  searchProducts(term: string): Observable<any> {
    return this.apiService.get(`/Products/search?term=${term}`);
  }

  getCategories(): Observable<any> {
    return this.apiService.get('/Products/categories');
  }
}