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
    TooltipModule
  ],
  templateUrl: './ledger-list.component.html',
  styleUrls: ['./ledger-list.component.css'],
  providers: [MessageService, ConfirmationService]
})
export class LedgerListComponent implements OnInit {
  ledgers: Ledger[] = [];
  filteredLedgers: Ledger[] = [];
  searchTerm: string = '';
  statusFilter: string = '';
  loading: boolean = false;

  statusOptions: any[] = [];

  private ledgerService = inject(LedgerService);
  private lovService = inject(LovService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  ngOnInit() {
    this.loadLedgers();
    this.loadStatusOptions();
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

  loadStatusOptions() {
    this.lovService.getByGroup('STATUS').subscribe({
      next: (res: any) => {
        const items = res.result || [];
        this.statusOptions = items.map((item: any) => ({
          label: item.text,
          value: item.value
        }));
      },
      error: () => {
        this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Failed to load status options' });
      }
    });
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
