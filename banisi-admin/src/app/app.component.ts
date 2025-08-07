
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterModule, Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule, 
    RouterOutlet, 
    RouterModule,
    MatToolbarModule,
    MatSidenavModule,
    MatButtonModule,
    MatIconModule,
    MatListModule
  ],
  template: `
    <div class="app-container" *ngIf="(authService.currentUser$ | async) as user; else loginView">
      <mat-toolbar color="primary" class="app-toolbar">
        <button mat-icon-button (click)="toggleSidenav()" *ngIf="!isLoginRoute()">
          <mat-icon>menu</mat-icon>
        </button>
        <span class="app-title">Banisi Admin</span>
        <span class="spacer"></span>
        <span *ngIf="user">{{ user.username }}</span>
        <button mat-icon-button (click)="logout()" *ngIf="user">
          <mat-icon>logout</mat-icon>
        </button>
      </mat-toolbar>

      <mat-sidenav-container class="sidenav-container" *ngIf="!isLoginRoute()">
        <mat-sidenav #sidenav mode="side" opened="true" class="sidenav">
          <mat-nav-list>
            <a mat-list-item routerLink="/admin/dashboard" routerLinkActive="active">
              <mat-icon>dashboard</mat-icon>
              <span class="nav-text">Dashboard</span>
            </a>
            <a mat-list-item routerLink="/admin/products" routerLinkActive="active">
              <mat-icon>inventory</mat-icon>
              <span class="nav-text">Productos</span>
            </a>
            <a mat-list-item routerLink="/admin/orders" routerLinkActive="active">
              <mat-icon>shopping_cart</mat-icon>
              <span class="nav-text">Órdenes</span>
            </a>
            <a mat-list-item routerLink="/admin/users" routerLinkActive="active">
              <mat-icon>people</mat-icon>
              <span class="nav-text">Usuarios</span>
            </a>
          </mat-nav-list>
        </mat-sidenav>
        
        <mat-sidenav-content class="main-content">
          <router-outlet></router-outlet>
        </mat-sidenav-content>
      </mat-sidenav-container>
    </div>

    <ng-template #loginView>
      <router-outlet></router-outlet>
    </ng-template>
  `,
  styles: [`
    .app-container {
      height: 100vh;
      display: flex;
      flex-direction: column;
    }
    
    .app-toolbar {
      position: sticky;
      top: 0;
      z-index: 1000;
    }
    
    .app-title {
      font-weight: 600;
      margin-left: 10px;
    }
    
    .spacer {
      flex: 1 1 auto;
    }
    
    .sidenav-container {
      flex: 1;
    }
    
    .sidenav {
      width: 250px;
      background: #fafafa;
    }
    
    .nav-text {
      margin-left: 16px;
    }
    
    .main-content {
      padding: 20px;
      background: #f5f5f5;
    }
    
    .active {
      background-color: rgba(0,0,0,0.04) !important;
    }
    
    mat-icon {
      margin-right: 8px;
    }
  `]
})
export class AppComponent implements OnInit {
  
  constructor(
    public authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    if (this.authService.isAuthenticated()) {
      this.authService.verifyToken().subscribe();
    }
  }

  toggleSidenav() {
    // Implementar toggle del sidenav si es necesario
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  isLoginRoute(): boolean {
    return this.router.url === '/login';
  }
}