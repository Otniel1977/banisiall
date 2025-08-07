
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
    templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatListModule
  ],

 
})
export class DashboardComponent implements OnInit {
  stats: any = {};
  recentOrders: any[] = [];

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadDashboardData();
  }

  loadDashboardData() {
    // Cargar estadísticas del dashboard
    this.apiService.get('/Stats/dashboard').subscribe({
      next: (response: any) => {
        if (response.success) {
          this.stats = response.data;
        }
      },
      error: (error) => console.error('Error loading dashboard stats:', error)
    });

    // Cargar órdenes recientes
    this.apiService.get('/Orders?limit=5').subscribe({
      next: (response: any) => {
       if (Array.isArray(response.data)) {
  this.recentOrders = response.data.slice(0, 5);
} else {
  this.recentOrders = [];
}
      },
      error: (error) => console.error('Error loading recent orders:', error)
    });
  }
}