import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-orders',
  standalone: true,
  templateUrl:'./orders.component.html',
  styleUrls:['./orders.component.css'],
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule
  ]
 
 
})
export class OrdersComponent implements OnInit {
  orders: any[] = [];

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    this.apiService.get('/Orders').subscribe({
      next: (response: any) => {
        if (response && response.success) {
          this.orders = response.data || [];
        }
      },
      error: (error) => {
        console.error('Error loading orders:', error);
        // Datos de prueba
        this.orders = [
          { id: 1, customerName: 'Cliente Demo', total: 150.00, status: 'Completada', date: '2025-08-06' },
          { id: 2, customerName: 'Cliente Demo 2', total: 300.50, status: 'Pendiente', date: '2025-08-06' }
        ];
      }
    });
  }
}