
import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';

@Component({
  selector: 'app-product-view-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatChipsModule,
    MatDividerModule
  ],
  template: `
    <div class="product-dialog">
      <!-- Header -->
      <div mat-dialog-title class="dialog-header">
        <div class="title-section">
          <mat-icon class="product-icon">inventory_2</mat-icon>
          <div>
            <h2>{{ product.name || 'Producto sin nombre' }}</h2>
            <p class="product-id">ID: {{ product.id }}</p>
          </div>
        </div>
        <button mat-icon-button (click)="close()" class="close-button">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <!-- Content -->
      <div mat-dialog-content class="dialog-content">
        
        <!-- Información básica compacta -->
        <div class="compact-info">
          <div class="info-row">
            <span class="label">Descripción:</span>
            <span class="value">{{ product.description || 'Sin descripción' }}</span>
          </div>
          
          <div class="info-row">
            <span class="label">Categoría:</span>
            <mat-chip class="category-chip">{{ product.category || 'Sin categoría' }}</mat-chip>
          </div>
          
          <div class="info-row">
            <span class="label">Marca:</span>
            <span class="value">{{ product.brand || 'N/A' }}</span>
          </div>
        </div>

        <!-- Precio y Stock compacto -->
        <div class="price-stock-compact">
          <div class="price-info">
            <mat-icon>attach_money</mat-icon>
            <span class="price-value">\${{ product.price || 0 | number:'1.2-2' }}</span>
          </div>
          
          <div class="stock-info" [class.low-stock]="(product.stock || 0) < 10">
            <mat-icon>inventory</mat-icon>
            <span class="stock-value">{{ product.stock || 0 }} unidades</span>
          </div>
        </div>

        <!-- Proveedores compacto -->
        <div class="suppliers-compact" *ngIf="product.suppliers && product.suppliers.length > 0">
          <h4><mat-icon>business</mat-icon> Proveedores</h4>
          <div class="supplier-list">
            <div *ngFor="let supplier of product.suppliers" class="supplier-item">
              <span class="supplier-name">{{ supplier.supplierName || 'Proveedor' }}</span>
              <span class="supplier-price">\${{ supplier.price || 0 | number:'1.2-2' }}</span>
            </div>
          </div>
        </div>

        <!-- Estado compacto -->
        <div class="status-compact">
          <mat-chip [class]="product.isActive ? 'status-active' : 'status-inactive'">
            <mat-icon>{{ product.isActive ? 'check_circle' : 'cancel' }}</mat-icon>
            {{ product.isActive ? 'Activo' : 'Inactivo' }}
          </mat-chip>
        </div>

      </div>

      <!-- Actions compactas -->
      <div mat-dialog-actions class="dialog-actions">
        <button mat-button (click)="close()">Cerrar</button>
        <button mat-button color="accent" (click)="editProduct()">Editar</button>
        <button mat-button color="warn" (click)="deleteProduct()">Eliminar</button>
      </div>
    </div>
  `,
  styles: [`
    .product-dialog {
      width: 100%;
      max-width: 450px;
      max-height: 75vh;
    }

    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 0 8px 0;
      margin: 0;
    }

    .title-section {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .product-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
      color: #e91e63;
    }

    .title-section h2 {
      margin: 0;
      font-size: 1.1em;
      font-weight: 600;
      color: #333;
      line-height: 1.2;
    }

    .product-id {
      margin: 0;
      color: #666;
      font-size: 0.75em;
    }

    .close-button {
      color: #666;
      width: 32px;
      height: 32px;
    }

    .dialog-content {
      padding: 0;
      max-height: 55vh;
      overflow-y: auto;
    }

    .compact-info {
      margin-bottom: 12px;
    }

    .info-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: 6px 0;
      border-bottom: 1px solid #f0f0f0;
      gap: 12px;
    }

    .info-row:last-child {
      border-bottom: none;
    }

    .label {
      font-weight: 500;
      color: #666;
      font-size: 0.8em;
      min-width: 70px;
      flex-shrink: 0;
    }

    .value {
      color: #333;
      font-size: 0.8em;
      text-align: right;
      flex: 1;
      line-height: 1.3;
      word-wrap: break-word;
    }

    .category-chip {
      background-color: #e3f2fd !important;
      color: #1565c0 !important;
      font-size: 0.7em !important;
      height: 20px !important;
      line-height: 20px !important;
      padding: 0 8px !important;
    }

    .price-stock-compact {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background-color: #f8f9fa;
      padding: 8px 12px;
      border-radius: 6px;
      margin-bottom: 12px;
    }

    .price-info, .stock-info {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .price-info mat-icon, .stock-info mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }

    .price-info mat-icon {
      color: #4caf50;
    }

    .stock-info mat-icon {
      color: #2196f3;
    }

    .stock-info.low-stock mat-icon {
      color: #f44336;
    }

    .price-value {
      font-weight: 600;
      color: #4caf50;
      font-size: 0.95em;
    }

    .stock-value {
      font-weight: 500;
      color: #333;
      font-size: 0.85em;
    }

    .stock-info.low-stock .stock-value {
      color: #f44336;
    }

    .suppliers-compact {
      margin-bottom: 12px;
    }

    .suppliers-compact h4 {
      display: flex;
      align-items: center;
      gap: 4px;
      margin: 0 0 6px 0;
      font-size: 0.85em;
      color: #333;
      font-weight: 500;
    }

    .suppliers-compact h4 mat-icon {
      font-size: 14px;
      width: 14px;
      height: 14px;
      color: #ff9800;
    }

    .supplier-list {
      background-color: #fff3e0;
      border-radius: 4px;
      padding: 6px 8px;
    }

    .supplier-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 2px 0;
    }

    .supplier-name {
      font-size: 0.8em;
      color: #333;
    }

    .supplier-price {
      font-weight: 600;
      color: #4caf50;
      font-size: 0.8em;
    }

    .status-compact {
      margin-bottom: 6px;
    }

    .status-active, .status-inactive {
      font-size: 0.75em !important;
      height: 22px !important;
      line-height: 22px !important;
      padding: 0 8px !important;
    }

    .status-active {
      background-color: #c8e6c9 !important;
      color: #2e7d32 !important;
    }

    .status-inactive {
      background-color: #ffcdd2 !important;
      color: #c62828 !important;
    }

    .status-active mat-icon, .status-inactive mat-icon {
      font-size: 14px !important;
      width: 14px !important;
      height: 14px !important;
      margin-right: 4px !important;
    }

    .dialog-actions {
      display: flex;
      justify-content: flex-end;
      gap: 6px;
      padding: 8px 0 0 0;
      border-top: 1px solid #e0e0e0;
      margin-top: 8px;
    }

    .dialog-actions button {
      min-width: 60px;
      font-size: 0.8em;
      height: 32px;
      line-height: 32px;
      padding: 0 12px;
    }

    /* Scrollbar más delgado */
    .dialog-content::-webkit-scrollbar {
      width: 4px;
    }

    .dialog-content::-webkit-scrollbar-track {
      background: #f1f1f1;
      border-radius: 2px;
    }

    .dialog-content::-webkit-scrollbar-thumb {
      background: #c1c1c1;
      border-radius: 2px;
    }

    /* Responsive para móviles */
    @media (max-width: 600px) {
      .product-dialog {
        max-width: 95vw;
        max-height: 85vh;
      }
      
      .info-row {
        flex-direction: column;
        align-items: flex-start;
        gap: 2px;
      }
      
      .value {
        text-align: left;
        margin-left: 0;
      }
      
      .price-stock-compact {
        flex-direction: column;
        gap: 6px;
        padding: 6px 8px;
      }
      
      .dialog-actions {
        flex-direction: column;
      }
      
      .dialog-actions button {
        width: 100%;
        height: 36px;
      }

      .title-section h2 {
        font-size: 1em;
      }
      
      .product-id {
        font-size: 0.7em;
      }
    }
  `]
})
export class ProductViewDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ProductViewDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public product: any
  ) {}

  close(): void {
    this.dialogRef.close();
  }

  editProduct(): void {
    this.dialogRef.close({ action: 'edit', product: this.product });
  }

  deleteProduct(): void {
    this.dialogRef.close({ action: 'delete', product: this.product });
  }
}