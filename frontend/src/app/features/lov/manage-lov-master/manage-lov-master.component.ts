import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { FluidModule } from 'primeng/fluid';
import { ToolbarModule } from 'primeng/toolbar';
import { MessageService, ConfirmationService } from 'primeng/api';
import { WebApiService } from '../../../services/app-web-api.service';
import { CardModule } from 'primeng/card';
import { TranslatePipe, TranslateModule } from '@ngx-translate/core';
import { HasPermissionDirective } from '../../../directives/has-permission.directive';
import { AppLovService } from '@/services/app-lov.service';

interface LovItem {
  id?: string;
  value: string;
  text: string;
  dispOrder: number;
  keyType?: string;
  active?: string;
}

@Component({
  selector: 'app-manage-lov-master',
  standalone: true,
  imports: [
    CardModule,
    CommonModule,
    RouterModule,
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    InputNumberModule,
    ToastModule,
    ConfirmDialogModule,
    FluidModule,
    ToolbarModule,
    TranslateModule,
    HasPermissionDirective
  ],
  templateUrl: './manage-lov-master.component.html',
  providers: [MessageService, ConfirmationService, TranslatePipe]
})
export class ManageLovMasterComponent implements OnInit {
  group: string = '';
  items: LovItem[] = [];
  isEditMode: boolean = false;
  loading: boolean = false;
  hasChanges: boolean = false;
  editingGroupCode: string = '';
  showErrors = false;

  private api = inject(WebApiService);
  private router = inject(Router);
   private appLov = inject(AppLovService);
  private route = inject(ActivatedRoute);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslatePipe);

  async ngOnInit() {
    const groupCode = this.route.snapshot.params['id'];
    
    if (groupCode) {
      this.isEditMode = true;
      this.editingGroupCode = groupCode;
      this.group = groupCode;
      await this.loadGroupItems(groupCode);
    } else {
      this.addRow();
    }
  }

  async loadGroupItems(groupCode: string) {
    this.loading = true;
    try {
      const res: any = await this.api.get('lov/fetchLovGroupByCode/' + groupCode);
      const result = res.result || [];
      if (Array.isArray(result)) {
        this.items = result.map((item: any) => ({
          id: item.id,
          value: item.value,
          text: item.text,
          dispOrder: item.dispOrder
        }));
      }
      this.hasChanges = false;
    } catch {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('LOV_MASTER.LOV_ERROR') });
    } finally {
      this.loading = false;
    }
  }

  addRow() {
    this.items.push({
      value: '',
      text: '',
      dispOrder: this.items.length + 1,
      keyType: 'U',
      active: 'Y'
    });
    this.hasChanges = true;
  }

  removeRow(index: number) {
     const item = this.items[index];

  // If it is newly added row, remove from array fully
  if (!item.id) {
    this.items.splice(index, 1);
  } 
    else {
    item.active = 'N';
  }
    this.hasChanges = true;
  }

  getActiveItems(): LovItem[] {
    return this.items.filter(item => item.active !== 'N');
  }

  reorderItems() {
    this.items.forEach((item, index) => {
      if (!item.dispOrder || item.dispOrder === 0) {
        item.dispOrder = index + 1;
      }
    });
  }

  onInputChange() {
    this.hasChanges = true;
  }

  validate(): boolean {
    if (!this.group || this.group.trim() === '') {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('LOV_MASTER.FILL_GRP_CODE') });
      return false;
    }

    for (let i = 0; i < this.items.length; i++) {
      const item = this.items[i];

      if (!item.value || item.value.trim() === '') {
        this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: `${this.translate.transform('LOV_MASTER.VALUE')} is required in row ${i + 1}` });
        return false;
      }

      if (!item.text || item.text.trim() === '') {
        this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: `${this.translate.transform('LOV_MASTER.TEXT')} is required in row ${i + 1}` });
        return false;
      }

      if (!item.dispOrder || item.dispOrder <= 0) {
        this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: `${this.translate.transform('LOV_MASTER.DIS_ORDER')} must be greater than 0 in row ${i + 1}` });
        return false;
      }
    }

    const values = this.items.map(item => item.value.trim().toLowerCase());
    const duplicatesValue = values.some((val, idx) => values.indexOf(val) !== idx);
    if (duplicatesValue) {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('LOV_MASTER.DUPLICATE_VALUE') });
      return false;
    }

    const texts = this.items.map(item => item.text.trim().toLowerCase());
    const duplicatesText = texts.some((txt, idx) => texts.indexOf(txt) !== idx);
    if (duplicatesText) {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('LOV_MASTER.DUPLICATE_TEXT') });
      return false;
    }

    const orders = this.items.map(item => item.dispOrder);
    const duplicatesOrder = orders.some((ord, idx) => orders.indexOf(ord) !== idx);
    if (duplicatesOrder) {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('LOV_MASTER.DUPLICATE_DIS') });
      return false;
    }

    return true;
  }

  async onSave() {
    if (!this.validate()) {
      return;
    }

    this.loading = true;

    const payload = this.items.filter(item => item.active !== 'N' || item.id).
    map(item => ({
      id: item.id || null,
      group: this.group.trim(),
      value: item.value.trim(),
      text: item.text.trim(),
      dispOrder: item.dispOrder,
      keyType: item.keyType || 'U',
      active: item.active || 'Y'
    }));

    try {
      const res: any = await this.api.post('lov/saveLov', payload);
      if (res.status === 'SUCCESS') {
        this.appLov.clearLovInLocal();
        this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('LOV_MASTER.LOV_SUCCESS') });
        setTimeout(() => this.router.navigate(['/app/lov']), 1500);
      } else {
        this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: res.message || this.translate.transform('LOV_MASTER.LOV_ERROR') });
        this.loading = false;
      }
    } catch (err: any) {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: err.error?.message || this.translate.transform('LOV_MASTER.LOV_ERROR') });
      this.loading = false;
    }
  }

  onCancel() {
    if (this.hasChanges) {
      this.confirmationService.confirm({
        key: 'LOV_cancel',
        message: this.translate.transform('APP_DELETE_CANCEL'),
        header: this.translate.transform('APP_CONFIRMATION'),
        icon: 'pi pi-exclamation-triangle',
        accept: () => {
          this.router.navigate(['/app/lov']);
        }
      });
    } else {
      this.router.navigate(['/app/lov']);
    }
  }
}
