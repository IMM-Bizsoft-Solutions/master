import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TooltipModule } from 'primeng/tooltip';
import { ToolbarModule } from 'primeng/toolbar';
import { FluidModule } from 'primeng/fluid';
import { MessageService, ConfirmationService } from 'primeng/api';
import { WebApiService } from '../../../services/app-web-api.service';
import { Role } from '../../../models/user-role.model';
import { TranslatePipe, TranslateModule } from '@ngx-translate/core';
import { InputIconModule } from "primeng/inputicon";
import { IconFieldModule } from "primeng/iconfield";
import { HasPermissionDirective } from '../../../directives/has-permission.directive';

@Component({
  selector: 'app-role-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    TableModule,
    ButtonModule,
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
  templateUrl: './role-list.component.html',
  providers: [MessageService, ConfirmationService, TranslatePipe]
})
export class RoleListComponent implements OnInit {
  roles: Role[] = [];
  filteredRoles: Role[] = [];
  searchTerm: string = '';
  loading: boolean = false;

  private api = inject(WebApiService);
  private router = inject(Router);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslatePipe);

  async ngOnInit() {
    await this.loadRoles();
  }

  async loadRoles() {
    this.loading = true;
    try {
      const res: any = await this.api.get('roles');
      const data: any[] = res.result || res || [];
      this.roles = data.map(role => ({
        ...role,
        permissions: (role.permissions || []).map((p: any) => ({
          ...p,
          active: p.allow_view === 'Y',
          allowWrite: p.allow_write === 'Y',
          allowDelete: p.allow_delete === 'Y'
        }))
      }));
      this.filteredRoles = [...this.roles];
    } catch {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('ROLE_MASTER.ROLE_LOAD_ROLES_ERROR') });
    } finally {
      this.loading = false;
    }
  }

  filterRoles(event: any, dt: any) {
    dt.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  confirmDelete(role: Role) {
    this.confirmationService.confirm({
      key: 'DeleteRole',
      message: this.translate.transform('ROLE_MASTER.ROLE_DELETE_CONF'),
      header: this.translate.transform('APP_CONFIRMATION'),
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.deleteRole(role);
      }
    });
  }

  async deleteRole(role: Role) {
    if (!role.id) return;
    this.loading = true;
    try {
      await this.api.delete('roles/' + role.id);
      this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('ROLE_MASTER.ROLE_DELETE_SUCCESS') });
      await this.loadRoles();
    } catch (err: any) {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: err.error?.detail || this.translate.transform('ROLE_MASTER.ROLE_DELETE_ERROR') });
    } finally {
      this.loading = false;
    }
  }

  editRole(role: Role) {
    this.router.navigate(['/app/user-role/manage', role.id]);
  }

  clear(table: any) {
    table.clear();
  }

  formatDate(dateStr: string | undefined): string {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-GB');
  }

  getPermissionIcon(value: string): 'check' | 'times' {
    return value === 'Y' ? 'check' : 'times';
  }
}
