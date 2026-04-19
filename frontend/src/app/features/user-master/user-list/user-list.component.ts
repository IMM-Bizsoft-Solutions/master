import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TooltipModule } from 'primeng/tooltip';
import { ToolbarModule } from 'primeng/toolbar';
import { FluidModule } from 'primeng/fluid';
import { MessageService, ConfirmationService } from 'primeng/api';
import { UserMasterService } from '../../../services/user-master.service';
import { UserMaster } from '../../../models/user-master.model';
import { TranslatePipe, TranslateModule } from '@ngx-translate/core';
import { InputIconModule } from "primeng/inputicon";
import { IconFieldModule } from "primeng/iconfield";

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    TableModule,
    ButtonModule,
    RippleModule,
    InputTextModule,
    ToastModule,
    ConfirmDialogModule,
    TooltipModule,
    ToolbarModule,
    FluidModule,
    TranslateModule,
    InputIconModule,
    IconFieldModule
  ],
  templateUrl: './user-list.component.html',
  providers: [MessageService, ConfirmationService, TranslatePipe]
})
export class UserListComponent implements OnInit {
  users: UserMaster[] = [];
  searchTerm: string = '';
  loading: boolean = false;

  private userMasterService = inject(UserMasterService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslatePipe);

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.loading = true;
    this.userMasterService.getAll().subscribe({
next: (data: UserMaster[]) => {
        this.users = data;
        this.loading = false;
      },
      error: (err: any) => {
        this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('USER_MASTER.USER_LOAD_USERS_ERROR') });
        this.loading = false;
      }
    });
  }

  filterUsers(event: any, dt: any) {
    dt.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  confirmDelete(user: UserMaster) {
    this.confirmationService.confirm({
      key: 'DeleteUser',
      message: this.translate.transform('USER_MASTER.USER_DELETE_CONF'),
      header: this.translate.transform('APP_CONFIRMATION'),
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.deleteUser(user);
      }
    });
  }

  deleteUser(user: UserMaster) {
    if (!user.id) return;
    
    this.loading = true;
    this.userMasterService.delete(user.id).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('USER_MASTER.USER_DELETE_SUCCESS') });
        this.loadUsers();
      },
      error: (err: any) => {
        this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: err.error?.detail || this.translate.transform('USER_MASTER.USER_DELETE_ERROR') });
        this.loading = false;
      }
    });
  }

  editUser(user: UserMaster) {
    window.location.href = `/user-master/manage/${user.id}`;
  }

  clear(table: any) {
    table.clear();
  }

  formatDate(dateStr: string | undefined | null): string {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-GB');
  }

  getRolesDisplay(roles: any[]): string {
    if (!roles || roles.length === 0) return '-';
    return roles.map(r => r.role_name).join(', ');
  }
}