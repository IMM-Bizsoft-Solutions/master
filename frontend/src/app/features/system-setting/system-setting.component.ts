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
import { SystemSettingService } from '../../services/system-setting.service';
import { SystemSetting } from '../../models/system-setting.model';
import { TranslatePipe, TranslateModule } from '@ngx-translate/core';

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
    TranslateModule
  ],
  templateUrl: './system-setting.component.html',
  styleUrl: './system-setting.component.css',
  providers: [MessageService, TranslatePipe]
})
export class SystemSettingComponent implements OnInit {
  configureList: SystemSetting[] = [];
  smsmail: SystemSetting[] = [];
  sys: SystemSetting[] = [];
  loading: boolean = false;

  private systemSettingService = inject(SystemSettingService);
  private messageService = inject(MessageService);
  private translate = inject(TranslatePipe);

  ngOnInit(): void {
    this.configerlistdata();
  }

  configerlistdata(): void {
    this.loading = true;
    this.systemSettingService.fetchSystemSettings().subscribe({
      next: (res: any) => {
        this.configureList = res.result || [];
        this.splitSettings();
        this.loading = false;
      },
      error: (err: any) => {
        this.messageService.add({
          severity: 'error',
          summary: this.translate.transform('APP_ERROR'),
          detail: err.error?.detail || 'Failed to load system settings'
        });
        this.loading = false;
      }
    });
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

  savesystem(): void {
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
    this.systemSettingService.saveSystemSettings(this.configureList).subscribe({
      next: (res: any) => {
        if (res.status === 'SUCCESS') {
          this.messageService.add({
            severity: 'success',
            summary: this.translate.transform('APP_SUCCESS'),
            detail: this.translate.transform('SYSTEM_SETTING.SYSTM_SUCS')
          });
          this.configerlistdata();
        } else {
          this.messageService.add({
            severity: 'error',
            summary: this.translate.transform('APP_ERROR'),
            detail: res.message || 'Failed to save settings'
          });
          this.loading = false;
        }
      },
      error: (err: any) => {
        this.messageService.add({
          severity: 'error',
          summary: this.translate.transform('APP_ERROR'),
          detail: err.error?.detail || 'An error occurred while saving'
        });
        this.loading = false;
      }
    });
  }
}
