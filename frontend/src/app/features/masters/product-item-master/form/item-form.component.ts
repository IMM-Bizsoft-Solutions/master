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
import { FluidModule } from 'primeng/fluid';
import { MessageService } from 'primeng/api';
import { ItemService } from '../../../../services/item.service';
import { LovService } from '../../../../services/lov.service';
import { ItemFormData } from '../../../../models/item.model';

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
    ToastModule,
    FluidModule
  ],
  templateUrl: './item-form.component.html',
  styleUrl: './item-form.component.css',
  providers: [MessageService]
})
export class ItemFormComponent implements OnInit {
  form!: FormGroup;
  isEditMode: boolean = false;
  itemId: number | null = null;
  submitted: boolean = false;
  loading: boolean = false;

  unitOptions: any[] = [];
  statusOptions: any[] = [];

  private fb = inject(FormBuilder);
  private itemService = inject(ItemService);
  private lovService = inject(LovService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private messageService = inject(MessageService);

  ngOnInit() {
    this.initForm();
    this.loadLovOptions();
    this.itemId = this.route.snapshot.params['id'] ? +this.route.snapshot.params['id'] : null;
    this.isEditMode = !!this.itemId;
    
    if (this.isEditMode) {
      this.loadItem();
    }
  }

  loadLovOptions() {
    this.lovService.getByGroup('ITEM_UNITS').subscribe({
      next: (res: any) => {
        const items = res.result || [];
        this.unitOptions = items.map((item: any) => ({
          label: item.text,
          value: item.value
        }));
      },
      error: () => {
        this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Failed to load unit options' });
      }
    });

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

  initForm() {
    this.form = this.fb.group({
      item_code: ['', [Validators.required, Validators.maxLength(50)]],
      item_name: ['', [Validators.required, Validators.maxLength(100)]],
      hsn_sac: ['', [Validators.maxLength(10)]],
      unit: [null],
      description: [''],
      purchase_rate: [null],
      sale_rate: [null],
      gst_percent: [0],
      opening_stock: [0],
      min_stock_level: [0],
      max_stock_level: [0],
      status: [null]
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
