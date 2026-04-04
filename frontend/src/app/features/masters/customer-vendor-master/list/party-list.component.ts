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
import { MessageService, ConfirmationService } from 'primeng/api';
import { PartyService } from '../../../../services/party.service';
import { Party } from '../../../../models/party.model';

@Component({
  selector: 'app-party-list',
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
    TooltipModule
  ],
  templateUrl: './party-list.component.html',
  styleUrls: ['./party-list.component.css'],
  providers: [MessageService, ConfirmationService]
})
export class PartyListComponent implements OnInit {
  parties: Party[] = [];
  filteredParties: Party[] = [];
  searchTerm: string = '';
  statusFilter: string = '';
  categoryFilter: string = '';
  loading: boolean = false;

  private partyService = inject(PartyService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  statusOptions = [
    { label: 'All', value: '' },
    { label: 'Active', value: 'Active' },
    { label: 'Inactive', value: 'Inactive' }
  ];

  categoryOptions = [
    { label: 'All', value: '' },
    { label: 'Customer', value: 'Customer' },
    { label: 'Vendor', value: 'Vendor' },
    { label: 'Both', value: 'Both' }
  ];

  ngOnInit() {
    this.loadParties();
  }

  loadParties() {
    this.loading = true;
    this.partyService.getAll().subscribe({
      next: (data) => {
        this.parties = data;
        this.filteredParties = data;
        this.loading = false;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load parties' });
        this.loading = false;
      }
    });
  }

  filterParties() {
    this.filteredParties = this.parties.filter(party => {
      const matchesSearch = !this.searchTerm || 
        party.party_name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        (party.category && party.category.toLowerCase().includes(this.searchTerm.toLowerCase()));
      const matchesStatus = !this.statusFilter || party.status === this.statusFilter;
      const matchesCategory = !this.categoryFilter || party.category === this.categoryFilter;
      return matchesSearch && matchesStatus && matchesCategory;
    });
  }

  onSearch() {
    this.filterParties();
  }

  onStatusFilter() {
    this.filterParties();
  }

  onCategoryFilter() {
    this.filterParties();
  }

  toggleStatus(party: Party) {
    const newStatus = party.status === 'Active' ? 'Inactive' : 'Active';
    this.partyService.updateStatus(party.id!, newStatus).subscribe({
      next: () => {
        party.status = newStatus;
        this.messageService.add({ severity: 'success', summary: 'Success', detail: `Status updated to ${newStatus}` });
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update status' });
      }
    });
  }

  confirmDelete(party: Party) {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete "${party.party_name}"?`,
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.deleteParty(party);
      }
    });
  }

  deleteParty(party: Party) {
    this.partyService.delete(party.id!).subscribe({
      next: () => {
        this.parties = this.parties.filter(p => p.id !== party.id);
        this.filterParties();
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Party deleted successfully' });
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete party' });
      }
    });
  }

  getCategorySeverity(category: string | undefined): "success" | "info" | "warn" | "danger" | "secondary" | "contrast" | undefined {
    switch (category) {
      case 'Customer': return 'info';
      case 'Vendor': return 'success';
      case 'Both': return 'warn';
      default: return 'secondary';
    }
  }
}