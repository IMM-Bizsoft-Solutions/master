import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TooltipModule } from 'primeng/tooltip';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { FluidModule } from 'primeng/fluid';
import { MessageService, ConfirmationService } from 'primeng/api';
import { LedgerService } from '../../../../services/ledger.service';
import { LovService } from '../../../../services/lov.service';
import { Ledger } from '../../../../models/ledger.model';

@Component({
  selector: 'app-ledger-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    DropdownModule,
    ToastModule,
    ConfirmDialogModule,
    TooltipModule,
    IconFieldModule,
    InputIconModule,
    FluidModule
  ],
  templateUrl: './ledger-list.component.html',
  providers: [MessageService, ConfirmationService]
})
export class LedgerListComponent implements OnInit {
  ledgers: Ledger[] = [];
  filteredLedgers: Ledger[] = [];
  searchTerm: string = '';
  statusFilter: string = '';
  loading: boolean = false;

  statusOptions: any[] = [];
  statusMap: { [key: string]: string } = {};

  categoryOptions: any[] = [];
  categoryMap: { [key: string]: string } = {};

  customerCategoryOptions: any[] = [];
  customerCategoryMap: { [key: string]: string } = {};

  catOptions: any[] = [];
  catMap: { [key: string]: string } = {};

  ledgerGroupOptions: any[] = [];
  ledgerGroupMap: { [key: string]: string } = {};

  private ledgerService = inject(LedgerService);
  private lovService = inject(LovService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  ngOnInit() {
    this.loadLedgers();
    this.loadLovMaps();
  }

  loadLedgers() {
    this.loading = true;
    this.ledgerService.getAll().subscribe({
      next: (data: any) => {
        const responseData = data.result || data;
        this.ledgers = Array.isArray(responseData) ? responseData : [];
        this.filterLedgers();
        this.loading = false;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load ledgers' });
        this.loading = false;
      }
    });
  }

  loadLovMaps() {
    this.lovService.getByGroup('STATUS').subscribe({
      next: (res: any) => {
        const items = res.result || [];
        this.statusOptions = items.map((item: any) => ({
          label: item.text,
          value: item.value
        }));
        this.statusMap = {};
        items.forEach((item: any) => {
          this.statusMap[item.value] = item.text;
        });
      },
      error: () => {
        this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Failed to load status options' });
      }
    });

    this.lovService.getByGroup('LEDGER_CATEGORY').subscribe({
      next: (res: any) => {
        const items = res.result || [];
        this.categoryOptions = items.map((item: any) => ({
          label: item.text,
          value: item.value
        }));
        this.categoryMap = {};
        items.forEach((item: any) => {
          this.categoryMap[item.value] = item.text;
        });
      },
      error: () => {
        this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Failed to load category options' });
      }
    });

    this.lovService.getByGroup('CUSTOMER_CATEGORY_').subscribe({
      next: (res: any) => {
        const items = res.result || [];
        this.customerCategoryOptions = items.map((item: any) => ({
          label: item.text,
          value: item.value
        }));
        this.customerCategoryMap = {};
        items.forEach((item: any) => {
          this.customerCategoryMap[item.value] = item.text;
        });
      },
      error: () => {
        this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Failed to load customer category options' });
      }
    });

    this.lovService.getByGroup('CATEGORY').subscribe({
      next: (res: any) => {
        const items = res.result || [];
        this.catOptions = items.map((item: any) => ({
          label: item.text,
          value: item.value
        }));
        this.catMap = {};
        items.forEach((item: any) => {
          this.catMap[item.value] = item.text;
        });
      },
      error: () => {
        this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Failed to load category options' });
      }
    });

    this.lovService.getByGroup('LEDGER_GROUP').subscribe({
      next: (res: any) => {
        const items = res.result || [];
        this.ledgerGroupOptions = items.map((item: any) => ({
          label: item.text,
          value: item.value
        }));
        this.ledgerGroupMap = {};
        items.forEach((item: any) => {
          this.ledgerGroupMap[item.value] = item.text;
        });
      },
      error: () => {
        this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Failed to load ledger group options' });
      }
    });
  }

  getStatusText(value: string): string {
    return this.statusMap[value] || value || '-';
  }

  getCategoryText(value: string): string {
    return this.categoryMap[value] || value || '-';
  }

  getCustomerCategoryText(value: string): string {
    return this.customerCategoryMap[value] || value || '-';
  }

  getCatText(value: string): string {
    return this.catMap[value] || value || '-';
  }

  getLedgerGroupText(value: string): string {
    return this.ledgerGroupMap[value] || value || '-';
  }

  filterLedgers() {
    this.filteredLedgers = this.ledgers.filter(ledger => {
      const matchesSearch = !this.searchTerm || 
        ledger.ledger_name?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        (ledger.category && ledger.category.toLowerCase().includes(this.searchTerm.toLowerCase()));
      const matchesStatus = !this.statusFilter || ledger.status === this.statusFilter;
      return matchesSearch && matchesStatus;
    });
  }

  onSearch() {
    this.filterLedgers();
  }

  clearSearch() {
    this.searchTerm = '';
    this.onSearch();
  }

  onStatusFilter() {
    this.filterLedgers();
  }

  confirmDelete(ledger: Ledger) {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete "${ledger.ledger_name}"?`,
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.deleteLedger(ledger);
      }
    });
  }

  deleteLedger(ledger: Ledger) {
    this.ledgerService.delete(ledger.id!).subscribe({
      next: () => {
        this.ledgers = this.ledgers.filter(l => l.id !== ledger.id);
        this.filterLedgers();
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Ledger deleted successfully' });
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete ledger' });
      }
    });
  }
}
