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
import { ItemService } from '../../../../services/item.service';
import { LovService } from '../../../../services/lov.service';
import { Item } from '../../../../models/item.model';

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

  statusOptions: any[] = [];

  private itemService = inject(ItemService);
  private lovService = inject(LovService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  get totalItems(): number {
    return this.items.length;
  }

  get activeItems(): number {
    return this.items.filter(item => item.status === 'A').length;
  }

  get inactiveItems(): number {
    return this.items.filter(item => item.status === 'I').length;
  }

  ngOnInit() {
    this.loadItems();
    this.loadStatusOptions();
  }

  loadItems() {
    this.loading = true;
    this.itemService.getAll().subscribe({
      next: (data: any) => {
        const responseData = data.result || data;
        this.items = Array.isArray(responseData) ? responseData : [];
        this.filterItems();
        this.loading = false;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load items' });
        this.loading = false;
      }
    });
  }

  loadStatusOptions() {
    this.lovService.getByGroup('STATUS').subscribe({
      next: (res: any) => {
        const items = res.result || [];
        this.statusOptions = [
          ...items.map((item: any) => ({
            label: item.text,
            value: item.value
          }))
        ];
      },
      error: () => {
        this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Failed to load unit options' });
      }
    });
  }

  filterItems() {
    this.filteredItems = this.items.filter(item => {
      const matchesSearch = !this.searchTerm || 
        item.item_name?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        item.item_code?.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchesStatus = !this.statusFilter || item.status === this.statusFilter;
      return matchesSearch && matchesStatus;
    });
  }

  onSearch() {
    this.filterItems();
  }

  clearSearch() {
    this.searchTerm = '';
    this.onSearch();
  }

  onStatusFilter() {
    this.filterItems();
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
