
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
  selector: 'app-user-create-dialog',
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
    <div class="user-create-dialog">
      <!-- Header -->
      <div mat-dialog-title class="dialog-header">
        <div class="title-section">
          <mat-icon class="user-icon">{{ isEdit ? 'edit' : 'person_add' }}</mat-icon>
          <div>
            <h2>{{ isEdit ? 'Editar Usuario' : 'Nuevo Usuario' }}</h2>
            <p class="subtitle">{{ isEdit ? 'Modifica la información del usuario' : 'Completa los datos del nuevo usuario' }}</p>
          </div>
        </div>
        <button mat-icon-button (click)="close()" class="close-button">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <!-- Content -->
      <div mat-dialog-content class="dialog-content">
        <form [formGroup]="userForm" (ngSubmit)="onSubmit()">
          
          <!-- Información básica -->
          <div class="form-section">
            <h3>
              <mat-icon>account_circle</mat-icon>
              Información Personal
            </h3>
            
            <div class="form-row">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Nombre completo *</mat-label>
                <input matInput formControlName="fullName" placeholder="Ej: Juan Pérez">
                <mat-error *ngIf="userForm.get('fullName')?.hasError('required')">
                  El nombre completo es requerido
                </mat-error>
              </mat-form-field>
            </div>

            <div class="form-row">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Nombre de usuario *</mat-label>
                <input matInput formControlName="username" placeholder="Ej: juan.perez">
                <mat-error *ngIf="userForm.get('username')?.hasError('required')">
                  El nombre de usuario es requerido
                </mat-error>
                <mat-error *ngIf="userForm.get('username')?.hasError('minlength')">
                  Mínimo 3 caracteres
                </mat-error>
              </mat-form-field>
            </div>

            <div class="form-row">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Email *</mat-label>
                <input matInput type="email" formControlName="email" placeholder="usuario@ejemplo.com">
                <mat-error *ngIf="userForm.get('email')?.hasError('required')">
                  El email es requerido
                </mat-error>
                <mat-error *ngIf="userForm.get('email')?.hasError('email')">
                  Email inválido
                </mat-error>
              </mat-form-field>
            </div>

            <div class="form-row" *ngIf="false">
              <!-- Password removido - no está en el schema de la API -->
            </div>
          </div>

          <!-- Rol -->
          <div class="form-section">
            <h3>
              <mat-icon>admin_panel_settings</mat-icon>
              Rol del Usuario
            </h3>
            
            <div class="form-row">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Rol *</mat-label>
                <mat-select formControlName="role">
                  <mat-option value="">Seleccionar rol</mat-option>
                  <mat-option *ngFor="let role of roles" [value]="role.value">
                    {{ role.name }}
                  </mat-option>
                </mat-select>
                <mat-hint>Define los permisos del usuario en el sistema</mat-hint>
                <mat-error *ngIf="userForm.get('role')?.hasError('required')">
                  El rol es requerido
                </mat-error>
              </mat-form-field>
            </div>

            <div class="info-note">
              <mat-icon>info</mat-icon>
              <span>
                <strong>Nota:</strong> La contraseña se asignará automáticamente. 
                El usuario recibirá instrucciones para configurar su acceso.
              </span>
            </div>
          </div>

          <!-- Información adicional (solo para edición) -->
          <div class="form-section" *ngIf="isEdit">
            <h3>
              <mat-icon>info</mat-icon>
              Información Adicional
            </h3>
            
            <div class="info-row">
              <span class="label">ID del usuario:</span>
              <span class="value">{{ data.user?.id }}</span>
            </div>
            
            <div class="info-row" *ngIf="data.user?.createdAt">
              <span class="label">Fecha de creación:</span>
              <span class="value">{{ data.user.createdAt | date:'medium' }}</span>
            </div>

            <div class="password-change-note">
              <mat-icon>info</mat-icon>
              <span>
                <strong>Nota:</strong> Para gestionar contraseñas y estado del usuario, 
                utiliza las funciones específicas después de guardar.
              </span>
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
          [disabled]="userForm.invalid || loading">
          
          <span *ngIf="!loading">
            <mat-icon>{{ isEdit ? 'save' : 'person_add' }}</mat-icon>
            {{ isEdit ? 'Guardar Cambios' : 'Crear Usuario' }}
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
    .user-create-dialog {
      width: 100%;
      max-width: 500px;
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

    .user-icon {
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

    .info-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 0;
      border-bottom: 1px solid #f0f0f0;
    }

    .info-row:last-child {
      border-bottom: none;
    }

    .label {
      font-weight: 500;
      color: #666;
      font-size: 0.9em;
    }

    .value {
      color: #333;
      font-size: 0.9em;
    }

    .password-change-note, .info-note {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      background-color: #e3f2fd;
      padding: 12px;
      border-radius: 8px;
      border-left: 4px solid #2196f3;
      margin-top: 12px;
    }

    .password-change-note mat-icon, .info-note mat-icon {
      color: #2196f3;
      font-size: 18px;
      margin-top: 2px;
    }

    .password-change-note span, .info-note span {
      font-size: 0.9em;
      color: #333;
      line-height: 1.4;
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

    /* Responsive */
    @media (max-width: 600px) {
      .user-create-dialog {
        max-width: 95vw;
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
      
      .user-icon {
        font-size: 28px;
        width: 28px;
        height: 28px;
      }
    }
  `]
})
export class UserCreateDialogComponent implements OnInit {
  userForm: FormGroup;
  loading = false;
  isEdit = false;
  
  roles = [
    { value: 'Admin', name: 'Administrador' },
    { value: 'User', name: 'Usuario' },
    { value: 'Manager', name: 'Gerente' },
    { value: 'Viewer', name: 'Solo lectura' }
  ];

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private snackBar: MatSnackBar,
    public dialogRef: MatDialogRef<UserCreateDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.isEdit = !!data?.user;
    this.userForm = this.createForm();
  }

  ngOnInit() {
    if (this.isEdit && this.data.user) {
      this.loadUserData(this.data.user);
    }
  }

  createForm(): FormGroup {
    return this.fb.group({
      fullName: ['', [Validators.required]],
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      role: ['', Validators.required]
    });
  }

  loadUserData(user: any) {
    this.userForm.patchValue({
      fullName: user.fullName || user.name || '',
      username: user.username || '',
      email: user.email || '',
      role: user.role || ''
    });
  }

  onSubmit() {
    if (this.userForm.valid) {
      this.loading = true;
      const formData = this.userForm.value;
      
      // Preparar datos para la API según Swagger
      const userData = {
        username: formData.username,
        email: formData.email,
        fullName: formData.fullName,
        role: formData.role
      };

      const request = this.isEdit 
        ? this.apiService.put(`/Users/${this.data.user.id}`, userData)
        : this.apiService.post('/Users', userData);

      request.subscribe({
        next: (response: any) => {
          this.loading = false;
          if (response.success) {
            const message = this.isEdit 
              ? `Usuario "${formData.username}" actualizado exitosamente`
              : `Usuario "${formData.username}" creado exitosamente`;
            
            this.snackBar.open(message, 'Cerrar', { duration: 4000 });
            this.dialogRef.close({ success: true, user: response.data });
          } else {
            this.snackBar.open('Error en la operación', 'Cerrar', { 
              duration: 5000 
            });
          }
        },
        error: (error) => {
          this.loading = false;
          console.error('Error:', error);
          
          const errorMessage = this.isEdit 
            ? 'Error al actualizar el usuario'
            : 'Error al crear el usuario';
            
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
    Object.keys(this.userForm.controls).forEach(key => {
      this.userForm.get(key)?.markAsTouched();
    });
  }

  close(): void {
    this.dialogRef.close();
  }
}