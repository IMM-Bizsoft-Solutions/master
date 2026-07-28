import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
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
import { WebApiService } from '../../../services/app-web-api.service';
import { UserMaster } from '../../../models/user-master.model';
import { TranslatePipe, TranslateModule } from '@ngx-translate/core';
import { InputIconModule } from "primeng/inputicon";
import { IconFieldModule } from "primeng/iconfield";
import { HasPermissionDirective } from '../../../directives/has-permission.directive';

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
    IconFieldModule,
    HasPermissionDirective
  ],
  templateUrl: './user-list.component.html',
  providers: [MessageService, ConfirmationService, TranslatePipe]
})
export class UserListComponent implements OnInit {
  users: UserMaster[] = [];
  searchTerm: string = '';
  loading: boolean = false;
  private api = inject(WebApiService);
  private router = inject(Router);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslatePipe);

  async ngOnInit() {
    await this.loadUsers();
  }

  async loadUsers() {
    this.loading = true;
    try {
      const res: any = await this.api.get('users');
      this.users = res.result || res || [];
    } catch {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('USER_MASTER.USER_LOAD_USERS_ERROR') });
    } finally {
      this.loading = false;
    }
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

  async deleteUser(user: UserMaster) {
    if (!user.id) return;
    this.loading = true;
    try {
      await this.api.delete('users/' + user.id);
      this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('USER_MASTER.USER_DELETE_SUCCESS') });
      await this.loadUsers();
    } catch (err: any) {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: err.error?.detail || this.translate.transform('USER_MASTER.USER_DELETE_ERROR') });
    } finally {
      this.loading = false;
    }
  }

  editUser(user: UserMaster) {
    this.router.navigate(['/app/user-master/manage', user.id]);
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