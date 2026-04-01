import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextarea } from 'primeng/inputtextarea';
import { DropdownModule } from 'primeng/dropdown';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ItemService } from '../item.service';
import { ItemFormData } from '../../models/item.model';

@Component({
  selector: 'app-item-form',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    InputTextModule,
    InputNumberModule,
    InputTextarea,
    DropdownModule,
    ButtonModule,
    ToastModule
  ],
  templateUrl: './item-form.component.html',
  styleUrls: ['./item-form.component.css'],
  providers: [MessageService]
})
export class ItemFormComponent implements OnInit {
  form!: FormGroup;
  isEditMode: boolean = false;
  itemId: number | null = null;
  submitted: boolean = false;
  loading: boolean = false;

  private fb = inject(FormBuilder);
  private itemService = inject(ItemService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private messageService = inject(MessageService);

  unitOptions = [
    { label: 'PCS', value: 'PCS' },
    { label: 'KG', value: 'KG' },
    { label: 'MTR', value: 'MTR' },
    { label: 'LTR', value: 'LTR' },
    { label: 'BOX', value: 'BOX' },
    { label: 'SET', value: 'SET' },
    { label: 'DOZEN', value: 'DOZEN' }
  ];

  statusOptions = [
    { label: 'Active', value: 'Active' },
    { label: 'Inactive', value: 'Inactive' }
  ];

  ngOnInit() {
    this.initForm();
    this.itemId = this.route.snapshot.params['id'] ? +this.route.snapshot.params['id'] : null;
    this.isEditMode = !!this.itemId;
    
    if (this.isEditMode) {
      this.loadItem();
    }
  }

  initForm() {
    this.form = this.fb.group({
      item_code: ['', [Validators.required, Validators.maxLength(50)]],
      item_name: ['', [Validators.required, Validators.maxLength(100)]],
      hsn_sac: ['', [Validators.maxLength(10)]],
      unit: ['PCS'],
      description: [''],
      purchase_rate: [null],
      sale_rate: [null],
      gst_percent: [0],
      opening_stock: [0],
      min_stock_level: [0],
      max_stock_level: [0],
      status: ['Active']
    });
  }

  loadItem() {
    this.loading = true;
    this.itemService.getById(this.itemId!).subscribe({
      next: (data) => {
        this.form.patchValue(data);
        this.loading = false;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load item data' });
        this.loading = false;
      }
    });
  }

  onSubmit() {
    this.submitted = true;
    
    if (this.form.invalid) {
      return;
    }

    this.loading = true;
    const formData: ItemFormData = this.form.value;

    if (this.isEditMode) {
      this.itemService.update(this.itemId!, formData).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Item updated successfully' });
          setTimeout(() => this.router.navigate(['/items']), 1500);
        },
        error: (err) => {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.detail || 'Failed to update item' });
          this.loading = false;
        }
      });
    } else {
      this.itemService.create(formData).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Item created successfully' });
          setTimeout(() => this.router.navigate(['/items']), 1500);
        },
        error: (err) => {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.detail || 'Failed to create item' });
          this.loading = false;
        }
      });
    }
  }

  onCancel() {
    this.router.navigate(['/items']);
  }

  get f() {
    return this.form.controls;
  }
}