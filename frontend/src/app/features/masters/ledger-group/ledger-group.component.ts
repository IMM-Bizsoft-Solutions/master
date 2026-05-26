import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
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
import { LedgerGroupService } from '../../../services/ledger-group.service';
import { LedgerGroup } from '../../../models/ledger-group.model';
import { TranslatePipe, TranslateModule } from '@ngx-translate/core';
import { InputIconModule } from "primeng/inputicon";
import { IconFieldModule } from "primeng/iconfield";
import { SelectModule } from 'primeng/select';

@Component({
  selector: 'app-ledger-group',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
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
    SelectModule
  ],
  templateUrl: './ledger-group.component.html',
  styleUrl: './ledger-group.component.css',
  providers: [MessageService, ConfirmationService, TranslatePipe]
})
export class LedgerGroupComponent implements OnInit {
  ledgerGroups: LedgerGroup[] = [];
  loading: boolean = false;
  clonedLedgerGroups: { [s: string]: LedgerGroup } = {};
  categoryOptions: any[] = [];
  balanceTypeOptions: any[] = [];
  editingRowKeys: { [s: string]: boolean } = {};

  private ledgerGroupService = inject(LedgerGroupService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslatePipe);

  ngOnInit() {
    this.loadLedgerGroups();
    this.initOptions();
  }

  initOptions() {
    this.categoryOptions = [
      { label: this.translate.transform('LEDGER_GROUP_MASTER.PRIMARY'), value: 'P' },
      { label: this.translate.transform('LEDGER_GROUP_MASTER.MAIN'), value: 'M' },
      { label: this.translate.transform('LEDGER_GROUP_MASTER.SUB'), value: 'S' },
      { label: this.translate.transform('LEDGER_GROUP_MASTER.GROUP_ACCOUNT'), value: null }
    ];

    this.balanceTypeOptions = [
      { label: 'DR', value: 'DR' },
      { label: 'CR', value: 'CR' }
    ];
  }

  loadLedgerGroups() {
    this.loading = true;
    this.ledgerGroupService.getAll().subscribe({
      next: (data: LedgerGroup[]) => {
        this.ledgerGroups = data;
        this.loading = false;
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: this.translate.transform('APP_ERROR'),
          detail: this.translate.transform('LEDGER_GROUP_MASTER.LOAD_ERROR')
        });
        this.loading = false;
      }
    });
  }

  onRowEditInit(event: any) {
    const lg = event.data as LedgerGroup;
    this.clonedLedgerGroups[lg.id] = { ...lg };
  }

  onRowEditSave(event: any) {
    const lg = event.data as LedgerGroup;
    if (!lg.name || lg.name.trim() === '') {
      this.messageService.add({
        severity: 'error',
        summary: this.translate.transform('APP_ERROR'),
        detail: this.translate.transform('LEDGER_GROUP_MASTER.FIELD_REQUIRED')
      });
      // Revert change
      const original = this.clonedLedgerGroups[lg.id];
      if (original) {
        Object.assign(lg, original);
      }
      delete this.clonedLedgerGroups[lg.id];
      return;
    }

    this.loading = true;
    const updateData = {
      name: lg.name.trim(),
      parent_id: lg.parent_id,
      key_group: lg.key_group,
      balance_type: lg.balance_type,
      active: lg.active,
      is_system: lg.is_system
    };

    this.ledgerGroupService.update(lg.id, updateData).subscribe({
      next: () => {
        delete this.clonedLedgerGroups[lg.id];
        this.messageService.add({
          severity: 'success',
          summary: this.translate.transform('APP_SUCCESS'),
          detail: this.translate.transform('LEDGER_GROUP_MASTER.UPDATE_SUCCESS')
        });
        this.loadLedgerGroups();
      },
      error: () => {
        const original = this.clonedLedgerGroups[lg.id];
        if (original) {
          Object.assign(lg, original);
        }
        delete this.clonedLedgerGroups[lg.id];
        this.messageService.add({
          severity: 'error',
          summary: this.translate.transform('APP_ERROR'),
          detail: this.translate.transform('LEDGER_GROUP_MASTER.UPDATE_ERROR')
        });
        this.loading = false;
      }
    });
  }

  onRowEditCancel(event: any) {
    const lg = event.data as LedgerGroup;
    const original = this.clonedLedgerGroups[lg.id];
    if (original) {
      Object.assign(lg, original);
    }
    delete this.clonedLedgerGroups[lg.id];
  }

  confirmDelete(lg: LedgerGroup) {
    this.confirmationService.confirm({
      key: 'DeleteLedgerGroup',
      message: this.translate.transform('LEDGER_GROUP_MASTER.DELETE_CONF'),
      header: this.translate.transform('APP_CONFIRMATION'),
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.deleteLedgerGroup(lg);
      }
    });
  }

  deleteLedgerGroup(lg: LedgerGroup) {
    this.loading = true;
    this.ledgerGroupService.delete(lg.id).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: this.translate.transform('APP_SUCCESS'),
          detail: this.translate.transform('LEDGER_GROUP_MASTER.DELETE_SUCCESS')
        });
        this.loadLedgerGroups();
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: this.translate.transform('APP_ERROR'),
          detail: this.translate.transform('LEDGER_GROUP_MASTER.DELETE_ERROR')
        });
        this.loading = false;
      }
    });
  }

  getCategoryLabel(keyGroup: string | null | undefined): string {
    if (!keyGroup) return this.translate.transform('LEDGER_GROUP_MASTER.GROUP_ACCOUNT');
    switch (keyGroup.toUpperCase()) {
      case 'P': return this.translate.transform('LEDGER_GROUP_MASTER.PRIMARY');
      case 'M': return this.translate.transform('LEDGER_GROUP_MASTER.MAIN');
      case 'S': return this.translate.transform('LEDGER_GROUP_MASTER.SUB');
      default: return this.translate.transform('LEDGER_GROUP_MASTER.GROUP_ACCOUNT');
    }
  }

  filterLedgerGroups(event: any, dt: any) {
    dt.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  clear(table: any) {
    table.clear();
  }
}
