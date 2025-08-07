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
import { MatTooltipModule } from '@angular/material/tooltip';
import { ApiService } from '../../services/api.service';
import { UserCreateDialogComponent } from '../user-create-dialog/user-create-dialog.component';


@Component({
  selector: 'app-users',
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
    MatDialogModule,
    MatTooltipModule
  ],
  templateUrl: './users.component.html',   
  styleUrl: './users.component.css'         
})
export class UsersComponent implements OnInit {

  users: any[] = [];
  filteredUsers: any[] = [];
  loading = false;
  displayedColumns: string[] = ['id', 'username', 'email', 'role', 'status', 'created', 'actions'];

  constructor(
    private apiService: ApiService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.loading = true;
    console.log('👥 Loading users...');
    
    this.apiService.get('/Users').subscribe({
      next: (response: any) => {
        this.loading = false;
        console.log('👥 Users response:', response);
        
        if (response && response.success) {
          this.users = response.data.users || response.data || [];
          this.filteredUsers = [...this.users];
          
          this.snackBar.open(`${this.users.length} usuarios cargados`, 'Cerrar', { 
            duration: 3000 
          });
        } else {
          this.users = [];
          this.filteredUsers = [];
          this.snackBar.open('No se encontraron usuarios', 'Cerrar', { 
            duration: 3000 
          });
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('❌ Error loading users:', error);
        
        if (error.status === 401) {
          this.snackBar.open('⚠️ No tienes permisos para ver usuarios. Contacta al administrador.', 'Cerrar', { 
            duration: 8000 
          });
        } else if (error.status === 403) {
          this.snackBar.open('🔒 Acceso denegado. Se requieren permisos de administrador.', 'Cerrar', { 
            duration: 8000 
          });
        } else {
          this.snackBar.open('Error cargando usuarios', 'Cerrar', { 
            duration: 5000 
          });
        }
        
        this.users = [];
        this.filteredUsers = [];
      }
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.toLowerCase();
    
    this.filteredUsers = this.users.filter(user => 
      (user.username || '').toLowerCase().includes(filterValue) ||
      (user.email || '').toLowerCase().includes(filterValue) ||
      (user.role || '').toLowerCase().includes(filterValue)
    );
  }

  getRoleClass(role: string): string {
    if (!role) return 'role-default';
    
    const roleClass = role.toLowerCase();
    if (roleClass.includes('admin')) return 'role-admin';
    if (roleClass.includes('user')) return 'role-user';
    return 'role-default';
  }

  createUser() {
    const dialogRef = this.dialog.open(UserCreateDialogComponent, {
      width: '500px',
      maxWidth: '90vw',
      disableClose: true,
      data: { user: null }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.success) {
        this.loadUsers();
      }
    });
  }

  viewUser(user: any) {
    this.snackBar.open(`Ver usuario: ${user.username}`, 'Cerrar', { 
      duration: 2000 
    });
  }

  editUser(user: any) {
    const dialogRef = this.dialog.open(UserCreateDialogComponent, {
      width: '500px',
      maxWidth: '90vw',
      disableClose: true,
      data: { user: user }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.success) {
        this.loadUsers();
      }
    });
  }

  toggleUserStatus(user: any) {
    const action = user.isActive ? 'desactivar' : 'activar';
    const endpoint = user.isActive ? `/Users/${user.id}/deactivate` : `/Users/${user.id}/activate`;
    
    if (confirm(`¿Estás seguro de que quieres ${action} al usuario "${user.username}"?`)) {
      this.apiService.put(endpoint, {}).subscribe({
        next: (response: any) => {
          if (response.success) {
            this.snackBar.open(`Usuario ${action}do exitosamente`, 'Cerrar', { 
              duration: 4000 
            });
            this.loadUsers();
          } else {
            this.snackBar.open(`Error al ${action} el usuario`, 'Cerrar', { 
              duration: 5000 
            });
          }
        },
        error: (error) => {
          console.error(`Error ${action}ing user:`, error);
          this.snackBar.open(`Error al ${action} el usuario`, 'Cerrar', { 
            duration: 5000 
          });
        }
      });
    }
  }
}
