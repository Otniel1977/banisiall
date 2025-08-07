
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ApiService } from '../../services/api.service';
import { ProductViewDialogComponent } from '../product-view-dialog/product-view-dialog.component';
import { ProductCreateDialogComponent } from '../product-create-dialog/product-create-dialog.component';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatDialogModule
  ],
  template: `
    <div class="products-container">
      <div class="header">
        <h1>Gestión de Productos</h1>
        <div class="header-actions">
          <button mat-button color="primary" (click)="loadProducts()" [disabled]="loading">
            <mat-icon>refresh</mat-icon>
            Recargar
          </button>
          <button mat-raised-button color="primary" (click)="createProduct()">
            <mat-icon>add</mat-icon>
            Nuevo Producto
          </button>
        </div>
      </div>

      <!-- Filtro de búsqueda -->
      <mat-card class="search-card">
        <mat-card-content>
          <mat-form-field appearance="outline" class="search-field">
            <mat-label>Buscar productos</mat-label>
            <input matInput (keyup)="applyFilter($event)" placeholder="Buscar por nombre, descripción...">
            <mat-icon matSuffix>search</mat-icon>
          </mat-form-field>
        </mat-card-content>
      </mat-card>

      <!-- Loading -->
      <div *ngIf="loading" class="loading-container">
        <mat-spinner></mat-spinner>
        <p>Cargando productos...</p>
      </div>

      <!-- Tabla de productos -->
      <mat-card *ngIf="!loading" class="table-card">
        <mat-card-header>
          <mat-card-title>Lista de Productos</mat-card-title>
          <mat-card-subtitle>Total: {{ filteredProducts.length }} productos</mat-card-subtitle>
        </mat-card-header>
        
        <mat-card-content>
          <div class="table-container">
            <table mat-table [dataSource]="filteredProducts" class="products-table">
              
              <!-- Columna ID -->
              <ng-container matColumnDef="id">
                <th mat-header-cell *matHeaderCellDef>ID</th>
                <td mat-cell *matCellDef="let product">{{ product.id }}</td>
              </ng-container>

              <!-- Columna Nombre -->
              <ng-container matColumnDef="name">
                <th mat-header-cell *matHeaderCellDef>Nombre</th>
                <td mat-cell *matCellDef="let product">
                  <div class="product-name">
                    <strong>{{ product.name || 'Sin nombre' }}</strong>
                    <small>{{ product.description || 'Sin descripción' }}</small>
                  </div>
                </td>
              </ng-container>

              <!-- Columna Categoría -->
              <ng-container matColumnDef="category">
                <th mat-header-cell *matHeaderCellDef>Categoría</th>
                <td mat-cell *matCellDef="let product">
                  <span class="category-badge">{{ product.category || 'Sin categoría' }}</span>
                </td>
              </ng-container>

              <!-- Columna Precio -->
              <ng-container matColumnDef="price">
                <th mat-header-cell *matHeaderCellDef>Precio</th>
                <td mat-cell *matCellDef="let product">
                  <span class="price">\${{ product.price || 0 | number:'1.2-2' }}</span>
                </td>
              </ng-container>

              <!-- Columna Stock -->
              <ng-container matColumnDef="stock">
                <th mat-header-cell *matHeaderCellDef>Stock</th>
                <td mat-cell *matCellDef="let product">
                  <span class="stock" [class.low-stock]="(product.stock || 0) < 10">
                    {{ product.stock || 0 }} unidades
                  </span>
                </td>
              </ng-container>

              <!-- Columna Proveedor -->
              <ng-container matColumnDef="supplier">
                <th mat-header-cell *matHeaderCellDef>Proveedor</th>
                <td mat-cell *matCellDef="let product">
                  {{ getSupplierName(product) || 'Sin proveedor' }}
                </td>
              </ng-container>

              <!-- Columna Acciones -->
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Acciones</th>
                <td mat-cell *matCellDef="let product">
                  <div class="action-buttons">
                    <button mat-icon-button color="primary" 
                            (click)="viewProduct(product)" 
                            matTooltip="Ver detalles">
                      <mat-icon>visibility</mat-icon>
                    </button>
                    <button mat-icon-button color="accent" 
                            (click)="editProduct(product)" 
                            matTooltip="Editar">
                      <mat-icon>edit</mat-icon>
                    </button>
                    <button mat-icon-button color="warn" 
                            (click)="deleteProduct(product)" 
                            matTooltip="Eliminar">
                      <mat-icon>delete</mat-icon>
                    </button>
                  </div>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="product-row"></tr>
            </table>

            <!-- Mensaje cuando no hay productos -->
            <div *ngIf="filteredProducts.length === 0 && !loading" class="no-products">
              <mat-icon>inventory_2</mat-icon>
              <h3>No hay productos disponibles</h3>
              <p>Agrega productos para comenzar a gestionar tu inventario.</p>
            </div>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .products-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 20px;
    }
    
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }
    
    .header h1 {
      margin: 0;
      color: #333;
      font-weight: 500;
    }
    
    .header-actions {
      display: flex;
      gap: 12px;
      align-items: center;
    }
    
    .search-card {
      margin-bottom: 20px;
    }
    
    .search-field {
      width: 100%;
      max-width: 400px;
    }
    
    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 60px 20px;
    }
    
    .loading-container p {
      margin-top: 16px;
      color: #666;
    }
    
    .table-card {
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    
    .table-container {
      overflow-x: auto;
    }
    
    .products-table {
      width: 100%;
      min-width: 800px;
    }
    
    .product-row:hover {
      background-color: #f5f5f5;
    }
    
    .product-name strong {
      display: block;
      font-weight: 600;
      color: #333;
      margin-bottom: 4px;
    }
    
    .product-name small {
      color: #666;
      font-size: 0.85em;
      line-height: 1.2;
    }
    
    .category-badge {
      background: #e3f2fd;
      color: #1565c0;
      padding: 4px 12px;
      border-radius: 16px;
      font-size: 0.85em;
      font-weight: 500;
    }
    
    .price {
      font-weight: 600;
      color: #2e7d32;
      font-size: 1.1em;
    }
    
    .stock {
      font-weight: 500;
      color: #333;
    }
    
    .low-stock {
      color: #f44336;
      font-weight: 600;
    }
    
    .action-buttons {
      display: flex;
      gap: 4px;
    }
    
    .action-buttons button {
      width: 32px;
      height: 32px;
      line-height: 32px;
    }
    
    .no-products {
      text-align: center;
      padding: 60px 20px;
      color: #666;
    }
    
    .no-products mat-icon {
      font-size: 48px;
      height: 48px;
      width: 48px;
      margin-bottom: 16px;
      color: #ccc;
    }
    
    .no-products h3 {
      margin: 0 0 8px 0;
      font-weight: 500;
    }
    
    .no-products p {
      margin: 0;
      font-size: 0.9em;
    }
    
    /* Responsive */
    @media (max-width: 768px) {
      .products-container {
        padding: 10px;
      }
      
      .header {
        flex-direction: column;
        gap: 15px;
        align-items: stretch;
      }
      
      .header-actions {
        justify-content: center;
      }
      
      .search-field {
        max-width: none;
      }
      
      .action-buttons {
        flex-direction: column;
      }
    }
  `]
})
export class ProductsComponent implements OnInit {
  products: any[] = [];
  filteredProducts: any[] = [];
  loading = false;
  displayedColumns: string[] = ['id', 'name', 'category', 'price', 'stock', 'supplier', 'actions'];

  constructor(
    private apiService: ApiService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    this.loadProducts();
  }

  loadProducts() {
    this.loading = true;
    
    this.apiService.get('/Products').subscribe({
      next: (response: any) => {
        this.loading = false;
        
        if (response && response.success) {
       
          this.products = response.data.products || response.data || [];
          this.filteredProducts = [...this.products];
          
          this.snackBar.open(`${this.products.length} productos cargados`, 'Cerrar', { 
            duration: 3000 
          });
        } else {
          this.products = [];
          this.filteredProducts = [];
          this.snackBar.open('No se encontraron productos', 'Cerrar', { 
            duration: 3000 
          });
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('❌ Error loading products:', error);
        
        this.snackBar.open('Error cargando productos', 'Cerrar', { 
          duration: 5000 
        });
        
        // Datos de prueba para desarrollo
        this.products = [];
        this.filteredProducts = [];
      }
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.toLowerCase();
    
    this.filteredProducts = this.products.filter(product => 
      (product.name || '').toLowerCase().includes(filterValue) ||
      (product.description || '').toLowerCase().includes(filterValue) ||
      (product.category || '').toLowerCase().includes(filterValue)
    );
  }

  getSupplierName(product: any): string {
    // Extraer nombre del proveedor de la estructura anidada
    if (product.suppliers && product.suppliers.length > 0) {
      return product.suppliers[0].supplierName;
    }
    return '';
  }

  createProduct() {
    const dialogRef = this.dialog.open(ProductCreateDialogComponent, {
      width: '600px',
      maxWidth: '90vw',
      disableClose: true,
      data: { product: null }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.success) {
        this.loadProducts(); // Recargar la lista de productos
      }
    });
  }

  // Funciones de acciones
  viewProduct(product: any) {
    const dialogRef = this.dialog.open(ProductViewDialogComponent, {
      width: '450px',
      maxWidth: '90vw',
      data: product,
      panelClass: 'custom-dialog-container'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (result.action === 'edit') {
          this.editProduct(result.product);
        } else if (result.action === 'delete') {
          this.deleteProduct(result.product);
        }
      }
    });
  }

  editProduct(product: any) {
    const dialogRef = this.dialog.open(ProductCreateDialogComponent, {
      width: '600px',
      maxWidth: '90vw',
      disableClose: true,
      data: { product: product }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.success) {
        this.loadProducts(); // Recargar la lista de productos
      }
    });
  }

  deleteProduct(product: any) {
    if (confirm(`¿Estás seguro de que quieres eliminar "${product.name}"?\n\nEsta acción no se puede deshacer.`)) {
      this.apiService.delete(`/Products/${product.id}`).subscribe({
        next: (response: any) => {
          if (response.success) {
            this.snackBar.open(`Producto "${product.name}" eliminado exitosamente`, 'Cerrar', { 
              duration: 4000 
            });
            this.loadProducts(); // Recargar la lista
          } else {
            this.snackBar.open('Error al eliminar el producto', 'Cerrar', { 
              duration: 5000 
            });
          }
        },
        error: (error) => {
          console.error('Error deleting product:', error);
          this.snackBar.open('Error al eliminar el producto', 'Cerrar', { 
            duration: 5000 
          });
        }
      });
    }
  }
}