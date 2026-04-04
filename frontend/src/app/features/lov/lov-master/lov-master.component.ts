import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ContextMenuModule } from 'primeng/contextmenu';
import { MessageService, ConfirmationService } from 'primeng/api';
import { LovService } from '../../../services/lov.service';

interface LovMasterItem {
  group: string;
  description?: string;
  listExpended?: any[];
}

@Component({
  selector: 'app-lov-master',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    ToastModule,
    ConfirmDialogModule,
    ContextMenuModule
  ],
  templateUrl: './lov-master.component.html',
  styleUrls: ['./lov-master.component.css'],
  providers: [MessageService, ConfirmationService]
})
export class LovMasterComponent implements OnInit {
  lovmasterlist: LovMasterItem[] = [];
  filteredGroups: LovMasterItem[] = [];
  searchTerm: string = '';
  loading: boolean = false;
  action: boolean = true;

  private lovService = inject(LovService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  ngOnInit() {
    this.showlov();
  }

  showlov() {
    this.loading = true;
    this.lovService.getAllGroups().subscribe({
      next: (response: any) => {
        const groupCodes: string[] = response.result || [];
        this.lovmasterlist = groupCodes.map((grp: string) => ({
          group: grp,
          description: '',
          listExpended: []
        }));
        this.filteredGroups = [...this.lovmasterlist];
        this.action = true;
        this.loading = false;
      },
      error: (err: any) => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load LOV groups' });
        this.loading = false;
      }
    });
  }

  listExpended(event: any): void {
    this.lovService.getByGroup(event.data.group).subscribe({
      next: (res: any) => {
        event.data.listExpended = res.result || [];
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load items' });
      }
    });
  }

  filterGroups(event: any, dt: any) {
    dt.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  confirmDelete(item: LovMasterItem) {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete "${item.group}" group?`,
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.deleteGroup(item);
      }
    });
  }

  deleteGroup(item: LovMasterItem) {
    this.loading = true;
    const firstItem = item.listExpended?.[0];
    
    if (firstItem?.id) {
      const payload = [{
        id: firstItem.id,
        group: item.group,
        value: firstItem.value,
        text: firstItem.text,
        dispOrder: firstItem.dispOrder,
        keyType: firstItem.keyType || 'U',
        active: 'N'
      }];

      this.lovService.saveLov(payload).subscribe({
        next: (res: any) => {
          if (res.status === 'SUCCESS') {
            this.lovmasterlist = this.lovmasterlist.filter(g => g.group !== item.group);
            this.filteredGroups = [...this.lovmasterlist];
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'LOV deleted successfully' });
          } else {
            this.messageService.add({ severity: 'error', summary: 'Error', detail: res.message || 'Failed to delete LOV' });
          }
          this.loading = false;
        },
        error: () => {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete LOV' });
          this.loading = false;
        }
      });
    } else {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Cannot delete: Item ID not found' });
      this.loading = false;
    }
  }

  editGroup(item: LovMasterItem) {
    window.location.href = `/lov/manage/${item.group}`;
  }
}
