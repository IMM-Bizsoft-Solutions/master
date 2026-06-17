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
import { WebApiService } from '../../../../services/app-web-api.service';
import { AppLovService } from '../../../../services/app-lov.service';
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
  private api = inject(WebApiService);
  private appLov = inject(AppLovService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private messageService = inject(MessageService);

  async ngOnInit() {
    this.initForm();
    await this.loadLovOptions();
    this.itemId = this.route.snapshot.params['id'] ? +this.route.snapshot.params['id'] : null;
    this.isEditMode = !!this.itemId;
    
    if (this.isEditMode) {
      await this.loadItem();
    }
  }

  async loadLovOptions() {
    try {
      const data = await this.appLov.getLovByGrpCode(['ITEM_UNITS', 'STATUS']);
      this.unitOptions = (data['ITEM_UNITS'] || []).map(item => ({ label: item.text, value: item.value }));
      this.statusOptions = (data['STATUS'] || []).map(item => ({ label: item.text, value: item.value }));
    } catch {
      this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Failed to load options' });
    }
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

  async loadItem() {
    this.loading = true;
    try {
      const res: any = await this.api.get('items/' + this.itemId!);
      this.form.patchValue(res.result || res);
    } catch {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load item data' });
    } finally {
      this.loading = false;
    }
  }

  async onSubmit() {
    this.submitted = true;
    
    if (this.form.invalid) {
      return;
    }

    this.loading = true;
    const formData: ItemFormData = this.form.value;

    try {
      if (this.isEditMode) {
        await this.api.put('items/' + this.itemId!, formData);
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Item updated successfully' });
      } else {
        await this.api.post('items', formData);
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Item created successfully' });
      }
      setTimeout(() => this.router.navigate(['/app/items']), 1500);
    } catch (err: any) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.detail || 'Operation failed' });
    } finally {
      this.loading = false;
    }
  }

  onCancel() {
    this.router.navigate(['/app/items']);
  }

  get f() {
    return this.form.controls;
  }
}
