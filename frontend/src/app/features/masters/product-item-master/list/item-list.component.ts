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
import { ItemService } from '../item.service';
import { Item } from '../../models/item.model';

@Component({
  selector: 'app-item-list',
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
  templateUrl: './item-list.component.html',
  styleUrls: ['./item-list.component.css'],
  providers: [MessageService, ConfirmationService]
})
export class ItemListComponent implements OnInit {
  items: Item[] = [];
  filteredItems: Item[] = [];
  searchTerm: string = '';
  statusFilter: string = '';
  loading: boolean = false;

  private itemService = inject(ItemService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  statusOptions = [
    { label: 'All', value: '' },
    { label: 'Active', value: 'Active' },
    { label: 'Inactive', value: 'Inactive' }
  ];

  ngOnInit() {
    this.loadItems();
  }

  loadItems() {
    this.loading = true;
    this.itemService.getAll().subscribe({
      next: (data) => {
        this.items = data;
        this.filteredItems = data;
        this.loading = false;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load items' });
        this.loading = false;
      }
    });
  }

  filterItems() {
    this.filteredItems = this.items.filter(item => {
      const matchesSearch = !this.searchTerm || 
        item.item_name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        item.item_code.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchesStatus = !this.statusFilter || item.status === this.statusFilter;
      return matchesSearch && matchesStatus;
    });
  }

  onSearch() {
    this.filterItems();
  }

  onStatusFilter() {
    this.filterItems();
  }

  toggleStatus(item: Item) {
    const newStatus = item.status === 'Active' ? 'Inactive' : 'Active';
    this.itemService.updateStatus(item.id!, newStatus).subscribe({
      next: () => {
        item.status = newStatus;
        this.messageService.add({ severity: 'success', summary: 'Success', detail: `Status updated to ${newStatus}` });
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update status' });
      }
    });
  }

  confirmDelete(item: Item) {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete "${item.item_name}"?`,
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.deleteItem(item);
      }
    });
  }

  deleteItem(item: Item) {
    this.itemService.delete(item.id!).subscribe({
      next: () => {
        this.items = this.items.filter(i => i.id !== item.id);
        this.filterItems();
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Item deleted successfully' });
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete item' });
      }
    });
  }
}