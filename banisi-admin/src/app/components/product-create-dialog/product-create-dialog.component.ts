
import { Component, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-product-create-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  template: `
    <div class="product-create-dialog">
      <!-- Header -->
      <div mat-dialog-title class="dialog-header">
        <div class="title-section">
          <mat-icon class="product-icon">add_box</mat-icon>
          <div>
            <h2>{{ isEdit ? 'Editar Producto' : 'Nuevo Producto' }}</h2>
            <p class="subtitle">{{ isEdit ? 'Modifica la información del producto' : 'Completa los datos del nuevo producto' }}</p>
          </div>
        </div>
        <button mat-icon-button (click)="close()" class="close-button">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <!-- Content -->
      <div mat-dialog-content class="dialog-content">
        <form [formGroup]="productForm" (ngSubmit)="onSubmit()">
          
          <!-- Información básica -->
          <div class="form-section">
            <h3>
              <mat-icon>info</mat-icon>
              Información Básica
            </h3>
            
            <div class="form-row">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Nombre del producto *</mat-label>
                <input matInput formControlName="name" placeholder="Ej: Laptop HP Pavilion">
                <mat-error *ngIf="productForm.get('name')?.hasError('required')">
                  El nombre es requerido
                </mat-error>
                <mat-error *ngIf="productForm.get('name')?.hasError('minlength')">
                  Mínimo 3 caracteres
                </mat-error>
              </mat-form-field>
            </div>

            <div class="form-row">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Descripción</mat-label>
                <textarea 
                  matInput 
                  formControlName="description" 
                  rows="3"
                  placeholder="Describe las características principales del producto">
                </textarea>
                <mat-hint>Opcional: Describe las características del producto</mat-hint>
              </mat-form-field>
            </div>

            <div class="form-row double-column">
              <mat-form-field appearance="outline">
                <mat-label>Categoría *</mat-label>
                <mat-select formControlName="category">
                  <mat-option value="">Seleccionar categoría</mat-option>
                  <mat-option *ngFor="let category of categories" [value]="category">
                    {{ category }}
                  </mat-option>
                </mat-select>
                <mat-error *ngIf="productForm.get('category')?.hasError('required')">
                  La categoría es requerida
                </mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Marca</mat-label>
                <input matInput formControlName="brand" placeholder="Ej: HP, Dell, Sony">
                <mat-hint>Opcional</mat-hint>
              </mat-form-field>
            </div>
          </div>

          <!-- Precio e inventario -->
          <div class="form-section">
            <h3>
              <mat-icon>monetization_on</mat-icon>
              Precio e Inventario
            </h3>
            
            <div class="form-row double-column">
              <mat-form-field appearance="outline">
                <mat-label>Precio *</mat-label>
                <input 
                  matInput 
                  type="number" 
                  formControlName="price" 
                  placeholder="0.00"
                  step="0.01"
                  min="0">
                <span matPrefix>$&nbsp;</span>
                <mat-error *ngIf="productForm.get('price')?.hasError('required')">
                  El precio es requerido
                </mat-error>
                <mat-error *ngIf="productForm.get('price')?.hasError('min')">
                  El precio debe ser mayor a 0
                </mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Stock inicial *</mat-label>
                <input 
                  matInput 
                  type="number" 
                  formControlName="stock" 
                  placeholder="0"
                  min="0">
                <span matSuffix>unidades</span>
                <mat-error *ngIf="productForm.get('stock')?.hasError('required')">
                  El stock es requerido
                </mat-error>
                <mat-error *ngIf="productForm.get('stock')?.hasError('min')">
                  El stock debe ser mayor o igual a 0
                </mat-error>
              </mat-form-field>
            </div>
          </div>

          <!-- Información adicional -->
          <div class="form-section">
            <h3>
              <mat-icon>settings</mat-icon>
              Configuración
            </h3>
            
            <div class="form-row">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>URL de imagen</mat-label>
                <input 
                  matInput 
                  formControlName="imageUrl" 
                  placeholder="https://ejemplo.com/imagen.jpg"
                  type="url">
                <mat-hint>Opcional: URL de la imagen del producto</mat-hint>
                <mat-error *ngIf="productForm.get('imageUrl')?.hasError('pattern')">
                  URL inválida
                </mat-error>
              </mat-form-field>
            </div>

            <div class="form-row">
              <mat-checkbox formControlName="isActive" class="checkbox">
                Producto activo
              </mat-checkbox>
              <span class="checkbox-hint">Los productos activos aparecen en el catálogo</span>
            </div>
          </div>

        </form>
      </div>

      <!-- Actions -->
      <div mat-dialog-actions class="dialog-actions">
        <button mat-button (click)="close()" [disabled]="loading">
          Cancelar
        </button>
        
        <button 
          mat-raised-button 
          color="primary" 
          (click)="onSubmit()"
          [disabled]="productForm.invalid || loading">
          
          <span *ngIf="!loading">
            <mat-icon>{{ isEdit ? 'save' : 'add' }}</mat-icon>
            {{ isEdit ? 'Guardar Cambios' : 'Crear Producto' }}
          </span>
          
          <span *ngIf="loading" class="loading-content">
            <mat-spinner diameter="16"></mat-spinner>
            {{ isEdit ? 'Guardando...' : 'Creando...' }}
          </span>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .product-create-dialog {
      width: 100%;
      max-width: 600px;
      max-height: 90vh;
    }

    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 0 12px 0;
      margin: 0;
    }

    .title-section {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .product-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      color: #e91e63;
    }

    .title-section h2 {
      margin: 0;
      font-size: 1.3em;
      font-weight: 600;
      color: #333;
    }

    .subtitle {
      margin: 0;
      color: #666;
      font-size: 0.85em;
    }

    .close-button {
      color: #666;
    }

    .dialog-content {
      padding: 0;
      max-height: 70vh;
      overflow-y: auto;
    }

    .form-section {
      margin-bottom: 24px;
    }

    .form-section h3 {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0 0 16px 0;
      color: #333;
      font-weight: 500;
      font-size: 1em;
      padding-bottom: 8px;
      border-bottom: 2px solid #e0e0e0;
    }

    .form-section h3 mat-icon {
      font-size: 18px;
      color: #e91e63;
    }

    .form-row {
      margin-bottom: 16px;
    }

    .double-column {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .full-width {
      width: 100%;
    }

    .checkbox {
      margin-bottom: 8px;
    }

    .checkbox-hint {
      font-size: 0.8em;
      color: #666;
      margin-left: 8px;
    }

    .dialog-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      padding: 16px 0 0 0;
      border-top: 1px solid #e0e0e0;
      margin-top: 16px;
    }

    .loading-content {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    /* Customización de form fields */
    mat-form-field {
      font-size: 0.9em;
    }

    .mat-mdc-form-field-hint,
    .mat-mdc-form-field-error {
      font-size: 0.8em;
    }

    /* Scrollbar styling */
    .dialog-content::-webkit-scrollbar {
      width: 6px;
    }

    .dialog-content::-webkit-scrollbar-track {
      background: #f1f1f1;
      border-radius: 3px;
    }

    .dialog-content::-webkit-scrollbar-thumb {
      background: #c1c1c1;
      border-radius: 3px;
    }

    /* Responsive */
    @media (max-width: 700px) {
      .product-create-dialog {
        max-width: 95vw;
      }
      
      .double-column {
        grid-template-columns: 1fr;
        gap: 12px;
      }
      
      .dialog-actions {
        flex-direction: column;
      }
      
      .dialog-actions button {
        width: 100%;
      }

      .title-section {
        gap: 8px;
      }
      
      .title-section h2 {
        font-size: 1.1em;
      }
      
      .product-icon {
        font-size: 28px;
        width: 28px;
        height: 28px;
      }
    }
  `]
})
export class ProductCreateDialogComponent implements OnInit {
  productForm: FormGroup;
  loading = false;
  isEdit = false;
  
  categories = [
    'Electrónicos',
    'Audio',
    'Computadoras',
    'Teléfonos',
    'Accesorios',
    'Hogar',
    'Deportes',
    'Libros',
    'Ropa',
    'Otros'
  ];

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private snackBar: MatSnackBar,
    public dialogRef: MatDialogRef<ProductCreateDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.isEdit = !!data?.product;
    this.productForm = this.createForm();
  }

  ngOnInit() {
    if (this.isEdit && this.data.product) {
      this.loadProductData(this.data.product);
    }
  }

  createForm(): FormGroup {
    return this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      category: ['', Validators.required],
      brand: [''],
      price: [0, [Validators.required, Validators.min(0.01)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      imageUrl: ['', [Validators.pattern(/^https?:\/\/.+/)]],
      isActive: [true]
    });
  }

  loadProductData(product: any) {
    this.productForm.patchValue({
      name: product.name || '',
      description: product.description || '',
      category: product.category || '',
      brand: product.brand || '',
      price: product.price || 0,
      stock: product.stock || 0,
      imageUrl: product.imageUrl || '',
      isActive: product.isActive !== false
    });
  }

  onSubmit() {
    if (this.productForm.valid) {
      this.loading = true;
      const formData = this.productForm.value;
      
      // Preparar datos para la API
      const productData = {
        name: formData.name,
        description: formData.description || '',
        category: formData.category,
        brand: formData.brand || '',
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        imageUrl: formData.imageUrl || '',
        isActive: formData.isActive
      };

      const request = this.isEdit 
        ? this.apiService.put(`/Products/${this.data.product.id}`, productData)
        : this.apiService.post('/Products', productData);

      request.subscribe({
        next: (response: any) => {
          this.loading = false;
          if (response.success) {
            const message = this.isEdit 
              ? `Producto "${formData.name}" actualizado exitosamente`
              : `Producto "${formData.name}" creado exitosamente`;
            
            this.snackBar.open(message, 'Cerrar', { duration: 4000 });
            this.dialogRef.close({ success: true, product: response.data });
          } else {
            this.snackBar.open(response.message || 'Error en la operación', 'Cerrar', { 
              duration: 5000 
            });
          }
        },
        error: (error) => {
          this.loading = false;
          console.error('Error:', error);
          
          const errorMessage = this.isEdit 
            ? 'Error al actualizar el producto'
            : 'Error al crear el producto';
            
          this.snackBar.open(errorMessage, 'Cerrar', { duration: 5000 });
        }
      });
    } else {
      this.snackBar.open('Por favor completa todos los campos requeridos', 'Cerrar', { 
        duration: 3000 
      });
      this.markFormGroupTouched();
    }
  }

  markFormGroupTouched() {
    Object.keys(this.productForm.controls).forEach(key => {
      this.productForm.get(key)?.markAsTouched();
    });
  }

  close(): void {
    this.dialogRef.close();
  }
}