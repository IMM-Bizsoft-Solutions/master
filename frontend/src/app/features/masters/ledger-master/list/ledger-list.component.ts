import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TooltipModule } from 'primeng/tooltip';
import { MenuModule } from 'primeng/menu';
import { MessageService, ConfirmationService, MenuItem } from 'primeng/api';
import { LedgerService } from '../ledger.service';
import { Ledger } from '../../models/ledger.model';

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
    TagModule,
    ToastModule,
    ConfirmDialogModule,
    TooltipModule,
    MenuModule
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
  selectedLedger: Ledger | null = null;
  menuItems: MenuItem[] = [];

  private ledgerService = inject(LedgerService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  statusOptions = [
    { label: 'All', value: '' },
    { label: 'Active', value: 'Active' },
    { label: 'Inactive', value: 'Inactive' }
  ];

  ngOnInit() {
    this.loadLedgers();
  }

  buildMenuItems(ledger: Ledger): MenuItem[] {
    return [
      {
        label: 'Edit',
        icon: 'pi pi-pencil',
        routerLink: ['edit', ledger.id]
      },
      {
        label: 'View',
        icon: 'pi pi-eye',
        routerLink: ['view', ledger.id]
      },
      {
        label: ledger.status === 'Active' ? 'Deactivate' : 'Activate',
        icon: ledger.status === 'Active' ? 'pi pi-times' : 'pi pi-check',
        command: () => this.toggleStatus(ledger)
      },
      {
        label: 'Delete',
        icon: 'pi pi-trash',
        styleClass: 'p-menu-item-delete',
        command: () => this.confirmDelete(ledger)
      }
    ];
  }

  onMenuClick(ledger: Ledger) {
    this.selectedLedger = ledger;
    this.menuItems = this.buildMenuItems(ledger);
  }

  loadLedgers() {
    this.loading = true;
    this.ledgerService.getAll().subscribe({
      next: (data) => {
        this.ledgers = data;
        this.filteredLedgers = data;
        this.loading = false;
      },
      error: (err) => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load ledgers' });
        this.loading = false;
      }
    });
  }

  filterLedgers() {
    this.filteredLedgers = this.ledgers.filter(ledger => {
      const matchesSearch = !this.searchTerm || 
        ledger.ledger_name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        (ledger.category && ledger.category.toLowerCase().includes(this.searchTerm.toLowerCase()));
      const matchesStatus = !this.statusFilter || ledger.status === this.statusFilter;
      return matchesSearch && matchesStatus;
    });
  }

  onSearch() {
    this.filterLedgers();
  }

  onStatusFilter() {
    this.filterLedgers();
  }

  toggleStatus(ledger: Ledger) {
    const newStatus = ledger.status === 'Active' ? 'Inactive' : 'Active';
    this.ledgerService.updateStatus(ledger.id!, newStatus).subscribe({
      next: () => {
        ledger.status = newStatus;
        this.messageService.add({ severity: 'success', summary: 'Success', detail: `Status updated to ${newStatus}` });
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update status' });
      }
    });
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