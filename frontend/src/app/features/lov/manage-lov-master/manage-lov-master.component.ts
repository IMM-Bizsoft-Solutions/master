import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { LovService } from '../../../services/lov.service';

interface LovItem {
  id?: string;
  value: string;
  text: string;
  dispOrder: number;
  keyType?: string;
  active?: string;
}

@Component({
  selector: 'app-manage-lov-master',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    InputNumberModule,
    ToastModule,
    ConfirmDialogModule
  ],
  templateUrl: './manage-lov-master.component.html',
  styleUrls: ['./manage-lov-master.component.css'],
  providers: [MessageService, ConfirmationService]
})
export class ManageLovMasterComponent implements OnInit {
  group: string = '';
  items: LovItem[] = [];
  isEditMode: boolean = false;
  loading: boolean = false;
  hasChanges: boolean = false;
  editingGroupCode: string = '';

  private lovService = inject(LovService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  ngOnInit() {
    const groupCode = this.route.snapshot.params['id'];
    
    if (groupCode) {
      this.isEditMode = true;
      this.editingGroupCode = groupCode;
      this.group = groupCode;
      this.loadGroupItems(groupCode);
    } else {
      this.addRow();
    }
  }

  loadGroupItems(groupCode: string) {
    this.loading = true;
    this.lovService.getByGroup(groupCode).subscribe({
      next: (data: any) => {
        const result = data.result || [];
        if (Array.isArray(result)) {
          this.items = result.map((item: any) => ({
            id: item.id,
            value: item.value,
            text: item.text,
            dispOrder: item.dispOrder
          }));
        }
        this.loading = false;
        this.hasChanges = false;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load LOV data' });
        this.loading = false;
      }
    });
  }

  addRow() {
    this.items.push({
      value: '',
      text: '',
      dispOrder: this.items.length + 1,
      keyType: 'U',
      active: 'Y'
    });
    this.hasChanges = true;
  }

  removeRow(index: number) {
    this.items[index].active = 'N';
    this.hasChanges = true;
  }

  getActiveItems(): LovItem[] {
    return this.items.filter(item => item.active !== 'N');
  }

  reorderItems() {
    this.items.forEach((item, index) => {
      if (!item.dispOrder || item.dispOrder === 0) {
        item.dispOrder = index + 1;
      }
    });
  }

  onInputChange() {
    this.hasChanges = true;
  }

  validate(): boolean {
    if (!this.group || this.group.trim() === '') {
      this.messageService.add({ severity: 'error', summary: 'Validation Error', detail: 'Group Code is required' });
      return false;
    }

    for (let i = 0; i < this.items.length; i++) {
      const item = this.items[i];

      if (!item.value || item.value.trim() === '') {
        this.messageService.add({ severity: 'error', summary: 'Validation Error', detail: `Value is required in row ${i + 1}` });
        return false;
      }

      if (!item.text || item.text.trim() === '') {
        this.messageService.add({ severity: 'error', summary: 'Validation Error', detail: `Text is required in row ${i + 1}` });
        return false;
      }

      if (!item.dispOrder || item.dispOrder <= 0) {
        this.messageService.add({ severity: 'error', summary: 'Validation Error', detail: `Display Order must be greater than 0 in row ${i + 1}` });
        return false;
      }
    }

    const values = this.items.map(item => item.value.trim().toLowerCase());
    const duplicatesValue = values.some((val, idx) => values.indexOf(val) !== idx);
    if (duplicatesValue) {
      this.messageService.add({ severity: 'error', summary: 'Validation Error', detail: 'Duplicate Value found' });
      return false;
    }

    const texts = this.items.map(item => item.text.trim().toLowerCase());
    const duplicatesText = texts.some((txt, idx) => texts.indexOf(txt) !== idx);
    if (duplicatesText) {
      this.messageService.add({ severity: 'error', summary: 'Validation Error', detail: 'Duplicate Text found' });
      return false;
    }

    const orders = this.items.map(item => item.dispOrder);
    const duplicatesOrder = orders.some((ord, idx) => orders.indexOf(ord) !== idx);
    if (duplicatesOrder) {
      this.messageService.add({ severity: 'error', summary: 'Validation Error', detail: 'Duplicate Display Order found' });
      return false;
    }

    return true;
  }

  onSave() {
    if (!this.validate()) {
      return;
    }

    this.loading = true;

    const payload = this.items.map(item => ({
      id: item.id || null,
      group: this.group.trim(),
      value: item.value.trim(),
      text: item.text.trim(),
      dispOrder: item.dispOrder,
      keyType: item.keyType || 'U',
      active: item.active || 'Y'
    }));

    this.lovService.saveLov(payload).subscribe({
      next: (res: any) => {
        if (res.status === 'SUCCESS') {
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Data Saved Successfully' });
          setTimeout(() => this.router.navigate(['/lov']), 1500);
        } else {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: res.message || 'Failed to save LOV' });
          this.loading = false;
        }
      },
      error: (err) => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'Failed to save LOV' });
        this.loading = false;
      }
    });
  }

  onCancel() {
    if (this.hasChanges) {
      this.confirmationService.confirm({
        message: 'Discard changes?',
        header: 'Confirm',
        icon: 'pi pi-exclamation-triangle',
        accept: () => {
          this.router.navigate(['/lov']);
        }
      });
    } else {
      this.router.navigate(['/lov']);
    }
  }
}
