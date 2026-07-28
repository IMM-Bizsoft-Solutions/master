import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { FluidModule } from 'primeng/fluid';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { MessageService } from 'primeng/api';
import { WebApiService } from '../../services/app-web-api.service';
import { SystemSetting } from '../../models/system-setting.model';
import { TranslatePipe, TranslateModule } from '@ngx-translate/core';
import { HasPermissionDirective } from '../../directives/has-permission.directive';

@Component({
  selector: 'app-system-setting',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    TableModule,
    TabsModule,
    ButtonModule,
    InputTextModule,
    ToastModule,
    FluidModule,
    IconFieldModule,
    InputIconModule,
    TranslateModule,
    HasPermissionDirective
  ],
  templateUrl: './system-setting.component.html',
  styleUrl: './system-setting.component.css',
  providers: [MessageService, TranslatePipe]
})
export class SystemSettingComponent implements OnInit {
  configureList: SystemSetting[] = [];
  smsmail: SystemSetting[] = [];
  sys: SystemSetting[] = [];
  voucherSequences: any[] = [];
  activeTab: string = '0';
  loading: boolean = false;
  loadingVoucher: boolean = false;

  private api = inject(WebApiService);
  private messageService = inject(MessageService);
  private translate = inject(TranslatePipe);

  async ngOnInit(): Promise<void> {
    await Promise.all([
      this.configerlistdata(),
      this.loadVoucherSequences()
    ]);
  }

  async configerlistdata(): Promise<void> {
    this.loading = true;
    try {
      const res: any = await this.api.get('systemSettings/fetchSystemSettings');
      this.configureList = res.result || [];
      this.splitSettings();
    } catch (err: any) {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: err.error?.detail || 'Failed to load system settings' });
    } finally {
      this.loading = false;
    }
  }

  async loadVoucherSequences(): Promise<void> {
    this.loadingVoucher = true;
    try {
      const res: any = await this.api.get('voucher-sequences');
      this.voucherSequences = res.result || [];
    } catch (err: any) {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: err.error?.detail || 'Failed to load voucher sequences' });
    } finally {
      this.loadingVoucher = false;
    }
  }

  async saveVoucherSequences(): Promise<void> {
    const hasEmptyValue = this.voucherSequences.some(
      (item) => !item.prefix || item.prefix.trim() === '' || item.numberWidth == null
    );
    if (hasEmptyValue) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.transform('APP_WARNING'),
        detail: this.translate.transform('SYSTEM_SETTING.VOUCHER_ERR_MSG')
      });
      return;
    }
    this.loadingVoucher = true;
    try {
      const res: any = await this.api.post('voucher-sequences/bulk-save', this.voucherSequences);
      if (res.status === 'SUCCESS') {
        this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('SYSTEM_SETTING.VOUCHER_SAVE_SUCCESS') });
        await this.loadVoucherSequences();
      } else {
        this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: res.message || 'Failed to save voucher sequences' });
        this.loadingVoucher = false;
      }
    } catch (err: any) {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: err.error?.detail || 'An error occurred while saving' });
      this.loadingVoucher = false;
    }
  }

  splitSettings(): void {
    this.smsmail = this.configureList.filter(
      (item) => item.sysModule === 'MODULE_SMS_EMAIL'
    );
    this.sys = this.configureList.filter(
      (item) => item.sysModule === 'MODULE_SYS'
    );
  }

  onGlobalFilter(table: any, event: Event): void {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  clear(table: any, searchInput: HTMLInputElement): void {
    table.clear();
    if (searchInput) {
      searchInput.value = '';
    }
  }

  async savesystem(): Promise<void> {
    // Check if any keyValue is empty
    const hasEmptyValue = this.configureList.some(
      (item) => !item.keyValue || item.keyValue.trim() === ''
    );

    if (hasEmptyValue) {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.transform('APP_WARNING'),
        detail: this.translate.transform('SYSTEM_SETTING.SYSTEM_ERR_MSG')
      });
      return;
    }

    this.loading = true;
    try {
      const res: any = await this.api.post('systemSettings/saveSystemSettings', this.configureList);
      if (res.status === 'SUCCESS') {
        this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('SYSTEM_SETTING.SYSTM_SUCS') });
        await this.configerlistdata();
      } else {
        this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: res.message || 'Failed to save settings' });
        this.loading = false;
      }
    } catch (err: any) {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: err.error?.detail || 'An error occurred while saving' });
      this.loading = false;
    }
  }
}
