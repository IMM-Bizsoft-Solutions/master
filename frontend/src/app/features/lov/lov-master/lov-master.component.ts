import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { FluidModule } from 'primeng/fluid';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ContextMenuModule } from 'primeng/contextmenu';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { ToolbarModule } from 'primeng/toolbar';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService, ConfirmationService } from 'primeng/api';
import { WebApiService } from '../../../services/app-web-api.service';
import { AppLovService } from '../../../services/app-lov.service';
import { TranslatePipe, TranslateModule } from '@ngx-translate/core';
import { HasPermissionDirective } from '../../../directives/has-permission.directive';

interface LovMasterItem {
  group: string;
  description?: string;
  listExpended?: any[];
}

@Component({
  selector: 'app-lov-master',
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
    ContextMenuModule,
    IconFieldModule,
    InputIconModule,
    FluidModule,
    ToolbarModule,
    TooltipModule,
    TranslateModule,
    HasPermissionDirective
  ],
  templateUrl: './lov-master.component.html',
  providers: [MessageService, ConfirmationService, TranslatePipe]
})
export class LovMasterComponent implements OnInit {
  lovmasterlist: LovMasterItem[] = [];
  filteredGroups: LovMasterItem[] = [];
  searchTerm: string = '';
  loading: boolean = false;
  action: boolean = true;

  private api = inject(WebApiService);
  private router = inject(Router);
  private appLov = inject(AppLovService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslatePipe);

  async ngOnInit() {
    await this.showlov();
  }

  async showlov() {
    this.loading = true;
    try {
      const res: any = await this.api.get('lov/fetchLovGroup');
      const groupCodes: string[] = res.result || [];
      this.lovmasterlist = groupCodes.map((grp: string) => ({
        group: grp,
        description: '',
        listExpended: []
      }));
      this.filteredGroups = [...this.lovmasterlist];
      this.action = true;
    } catch {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('LOV_MASTER.LOV_ERROR') });
    } finally {
      this.loading = false;
    }
  }

  async listExpended(event: any): Promise<void> {
    try {
      const res: any = await this.api.get('lov/fetchLovGroupByCode/' + event.data.group);
      event.data.listExpended = res.result || [];
    } catch {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('LOV_MASTER.LOV_ERROR') });
    }
  }

  filterGroups(event: any, dt: any) {
    dt.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  confirmDelete(item: LovMasterItem) {
    this.confirmationService.confirm({
      key: 'DeleteLOV',
      message: this.translate.transform('APP_DELETE_CONF'),
      header: this.translate.transform('APP_CONFIRMATION'),
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.deleteGroup(item);
      }
    });
  }

  async deleteGroup(item: LovMasterItem) {
    this.loading = true;
    const firstItem = item.listExpended?.[0];
    
    if (firstItem?.id) {
      const payload = [{
        id: firstItem.id,
        group: item.group,
        value: firstItem.value,
        text: firstItem.text,
        dispOrder: firstItem.dispOrder,
        keyType: firstItem.keyType || 'U',
        active: 'N'
      }];

      try {
        const res: any = await this.api.post('lov/saveLov', payload);
        if (res.status === 'SUCCESS') {
          this.lovmasterlist = this.lovmasterlist.filter(g => g.group !== item.group);
          this.filteredGroups = [...this.lovmasterlist];
          this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('LOV_MASTER.LOV_DEL_MSG') });
        } else {
          this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: res.message || this.translate.transform('LOV_MASTER.LOV_ERROR') });
        }
      } catch {
        this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('LOV_MASTER.LOV_ERROR') });
      }
    } else {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('LOV_MASTER.LOV_ERROR') });
    }
    this.loading = false;
  }
  clear(dt: any): void {
        dt.clear();
    }
  editGroup(item: LovMasterItem) {
    this.router.navigate(['/app/lov/manage', item.group]);
  }
}
