import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TooltipModule } from 'primeng/tooltip';
import { ToolbarModule } from 'primeng/toolbar';
import { FluidModule } from 'primeng/fluid';
import { DrawerModule } from 'primeng/drawer';
import { PanelModule } from 'primeng/panel';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { CheckboxModule } from 'primeng/checkbox';
import { CalendarModule } from 'primeng/calendar';
import { MessageService, ConfirmationService } from 'primeng/api';
import { CustomerService } from '../../../services/customer.service';
import { LovService } from '../../../services/lov.service';
import { Customer, CustomerFormData } from '../../../models/customer.model';
import { TranslatePipe, TranslateModule } from '@ngx-translate/core';
import { InputIconModule } from "primeng/inputicon";
import { IconFieldModule } from "primeng/iconfield";

@Component({
  selector: 'app-vendor',
  standalone: true,
  imports: [
    CommonModule, RouterModule, FormsModule, ReactiveFormsModule,
    TableModule, ButtonModule, RippleModule, InputTextModule,
    ToastModule, ConfirmDialogModule, TooltipModule, ToolbarModule,
    FluidModule, DrawerModule, PanelModule, InputNumberModule,
    SelectModule, CheckboxModule, CalendarModule, TranslateModule,
    InputIconModule, IconFieldModule
  ],
  templateUrl: './vendor.component.html',
  providers: [MessageService, ConfirmationService, TranslatePipe]
})
export class VendorComponent implements OnInit {
  vendors: Customer[] = [];
  searchTerm = '';
  loading = false;
  drawerVisible = false;
  isEditMode = false;
  selectedVendorId: string | null = null;
  form!: FormGroup;
  submitted = false;

  titleOptions: any[] = [];
  paymentMethodOptions: any[] = [];
  termsOptions: any[] = [];
  deliveryOptions: any[] = [];
  languageOptions: any[] = [];
  taxOptions: any[] = [];

  private customerService = inject(CustomerService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslatePipe);
  private fb = inject(FormBuilder);
  private lovService = inject(LovService);

  ngOnInit() {
    this.initForm();
    this.loadLovOptions();
    this.loadVendors();
  }

  initForm() {
    this.form = this.fb.group({
      name_contact_info: this.fb.group({
        title: [''], first_name: [''], company_name: [''],
        middle_name: [''], last_name: [''],
        display_name: ['', Validators.required],
        email: [''], mobile_number: [''], fax: [''], website: ['']
      }),
      address_info: this.fb.group({
        billing_address: this.fb.group({
          address_line1: [''], address_line2: [''], city: [''],
          state: [''], country: [''], pincode: ['']
        }),
        shipping_address: this.fb.group({
          address_line1: [''], address_line2: [''], city: [''],
          state: [''], country: [''], pincode: ['']
        }),
        same_as_billing: [false]
      }),
      payment_info: this.fb.group({
        payment_method: [''], terms: [''], delivery_options: [''],
        language: [''], credit_limit: [0],
        bank_account_number: [''], IFSC_code: ['']
      }),
      additional_info: this.fb.group({
        business_id: [''], billing_rate: [0], terms: [''],
        account_number: [''], expense_category: [''],
        opening_bal: [0], date: ['']
      })
    });

    this.form.get('address_info.same_as_billing')?.valueChanges.subscribe(checked => {
      const billing = this.form.get('address_info.billing_address')?.value;
      const shippingGroup = this.form.get('address_info.shipping_address') as FormGroup;
      if (checked && shippingGroup) {
        shippingGroup.patchValue({ ...billing });
        Object.keys(shippingGroup.controls).forEach(k => shippingGroup.get(k)?.disable());
      } else if (shippingGroup) {
        shippingGroup.reset({ address_line1: '', address_line2: '', city: '', state: '', country: '', pincode: '' });
        Object.keys(shippingGroup.controls).forEach(k => shippingGroup.get(k)?.enable());
      }
    });
  }

  loadLovOptions() {
    const load = (group: string, target: string) => {
      this.lovService.getByGroup(group).subscribe({
        next: (res: any) => {
          const items = res.result || [];
          (this as any)[target] = items.map((i: any) => ({ label: i.text, value: i.value }));
        }
      });
    };
    load('TITLE', 'titleOptions');
    load('PAYMENT_METHODS', 'paymentMethodOptions');
    load('TERMS', 'termsOptions');
    load('DELIVERY_OPTIONS', 'deliveryOptions');
    load('LANGUAGES', 'languageOptions');
    load('TAX', 'taxOptions');
  }

  loadVendors() {
    this.loading = true;
    this.customerService.getAllVendor().subscribe({
      next: (data: Customer[]) => { this.vendors = data; this.loading = false; },
      error: () => {
        this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('VENDOR_MASTER.VENDOR_LOAD_ERROR') });
        this.loading = false;
      }
    });
  }

  filterVendors(event: any, dt: any) {
    dt.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  showAddDrawer() {
    this.isEditMode = false;
    this.selectedVendorId = null;
    this.submitted = false;
    this.initForm();
    this.drawerVisible = true;
  }

  showEditDrawer(vendor: Customer) {
    this.isEditMode = true;
    this.selectedVendorId = vendor.id;
    this.submitted = false;
    this.initForm();
    const additionalInfo = vendor.additional_info
      ? { ...vendor.additional_info }
      : { business_id: '', billing_rate: 0, terms: '', account_number: '', expense_category: '', opening_bal: 0, date: '' };
    if (additionalInfo.date != null) {
      const parsed = new Date(additionalInfo.date);
      if (!isNaN(parsed.getTime())) { additionalInfo.date = parsed; }
    }
    this.form.patchValue({
      name_contact_info: vendor.name_contact_info || {},
      address_info: vendor.address_info || {
        billing_address: { address_line1: '', address_line2: '', city: '', state: '', country: '', pincode: '' },
        shipping_address: { address_line1: '', address_line2: '', city: '', state: '', country: '', pincode: '' },
        same_as_billing: false
      },
      payment_info: vendor.payment_info || { payment_method: '', terms: '', delivery_options: '', language: '', credit_limit: 0, bank_account_number: '', IFSC_code: '' },
      additional_info: additionalInfo
    });
    this.drawerVisible = true;
  }

  closeDrawer() {
    this.drawerVisible = false;
    this.submitted = false;
  }

  onSubmit() {
    this.submitted = true;
    if (this.form.invalid) return;
    this.loading = true;
    const formValue = this.form.value;
    const additionalInfo = { ...formValue.additional_info };
    if (additionalInfo.date) {
      const d = new Date(additionalInfo.date);
      if (!isNaN(d.getTime())) { additionalInfo.date = d.toISOString().split('T')[0]; }
    }
    const formData: CustomerFormData = {
      name_contact_info: formValue.name_contact_info,
      address_info: formValue.address_info,
      payment_info: formValue.payment_info,
      additional_info: additionalInfo,
      active: 'Y',
      key_group: 'V'
    };

    const obs = this.isEditMode && this.selectedVendorId
      ? this.customerService.update(this.selectedVendorId, formData)
      : this.customerService.create(formData);
    const successKey = this.isEditMode ? 'VENDOR_MASTER.VENDOR_UPDATE_SUCCESS' : 'VENDOR_MASTER.VENDOR_SAVE_SUCCESS';
    const errorKey = this.isEditMode ? 'VENDOR_MASTER.VENDOR_UPDATE_ERROR' : 'VENDOR_MASTER.VENDOR_SAVE_ERROR';

    obs.subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform(successKey) });
        this.closeDrawer();
        this.loadVendors();
        this.loading = false;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform(errorKey) });
        this.loading = false;
      }
    });
  }

  confirmDelete(vendor: Customer) {
    this.confirmationService.confirm({
      key: 'DeleteVendor',
      message: this.translate.transform('VENDOR_MASTER.VENDOR_DELETE_CONF'),
      header: this.translate.transform('APP_CONFIRMATION'),
      icon: 'pi pi-exclamation-triangle',
      accept: () => this.deleteVendor(vendor)
    });
  }

  deleteVendor(vendor: Customer) {
    if (!vendor.id) return;
    this.loading = true;
    this.customerService.delete(vendor.id).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('VENDOR_MASTER.VENDOR_DELETE_SUCCESS') });
        this.loadVendors();
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('VENDOR_MASTER.VENDOR_DELETE_ERROR') });
        this.loading = false;
      }
    });
  }

  clear(table: any) { table.clear(); }
}
