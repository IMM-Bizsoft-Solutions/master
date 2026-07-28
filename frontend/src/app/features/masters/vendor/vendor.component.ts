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
import { WebApiService } from '../../../services/app-web-api.service';
import { AppLovService } from '../../../services/app-lov.service';
import { Customer, CustomerFormData } from '../../../models/customer.model';
import { TranslatePipe, TranslateModule } from '@ngx-translate/core';
import { InputIconModule } from "primeng/inputicon";
import { IconFieldModule } from "primeng/iconfield";
import { HasPermissionDirective } from '../../../directives/has-permission.directive';

@Component({
  selector: 'app-vendor',
  standalone: true,
  imports: [
    CommonModule, RouterModule, FormsModule, ReactiveFormsModule,
    TableModule, ButtonModule, RippleModule, InputTextModule,
    ToastModule, ConfirmDialogModule, TooltipModule, ToolbarModule,
    FluidModule, DrawerModule, PanelModule, InputNumberModule,
    SelectModule, CheckboxModule, CalendarModule, TranslateModule,
    InputIconModule, IconFieldModule,
    HasPermissionDirective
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

  private api = inject(WebApiService);
  private appLov = inject(AppLovService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslatePipe);
  private fb = inject(FormBuilder);

  async ngOnInit() {
    this.initForm();
    await this.loadLovOptions();
    await this.loadVendors();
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

  async loadLovOptions() {
    try {
      const data = await this.appLov.getLovByGrpCode([
        'TITLE', 'PAYMENT_METHODS', 'TERMS', 'DELIVERY_OPTIONS', 'LANGUAGES', 'TAX'
      ]);
      this.titleOptions = (data['TITLE'] || []).map(i => ({ label: i.text, value: i.value }));
      this.paymentMethodOptions = (data['PAYMENT_METHODS'] || []).map(i => ({ label: i.text, value: i.value }));
      this.termsOptions = (data['TERMS'] || []).map(i => ({ label: i.text, value: i.value }));
      this.deliveryOptions = (data['DELIVERY_OPTIONS'] || []).map(i => ({ label: i.text, value: i.value }));
      this.languageOptions = (data['LANGUAGES'] || []).map(i => ({ label: i.text, value: i.value }));
      this.taxOptions = (data['TAX'] || []).map(i => ({ label: i.text, value: i.value }));
    } catch {
      this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Failed to load options' });
    }
  }

  async loadVendors() {
    this.loading = true;
    try {
      const res: any = await this.api.get('parties?key_group=V');
      this.vendors = res.result || res || [];
    } catch {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('VENDOR_MASTER.VENDOR_LOAD_ERROR') });
    } finally {
      this.loading = false;
    }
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

  async onSubmit() {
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

    try {
      if (this.isEditMode && this.selectedVendorId) {
        await this.api.put('parties/' + this.selectedVendorId, formData);
        this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('VENDOR_MASTER.VENDOR_UPDATE_SUCCESS') });
      } else {
        await this.api.post('parties', formData);
        this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('VENDOR_MASTER.VENDOR_SAVE_SUCCESS') });
      }
      this.closeDrawer();
      await this.loadVendors();
    } catch {
      const key = this.isEditMode ? 'VENDOR_MASTER.VENDOR_UPDATE_ERROR' : 'VENDOR_MASTER.VENDOR_SAVE_ERROR';
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform(key) });
    } finally {
      this.loading = false;
    }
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

  async deleteVendor(vendor: Customer) {
    if (!vendor.id) return;
    this.loading = true;
    try {
      await this.api.delete('parties/' + vendor.id);
      this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('VENDOR_MASTER.VENDOR_DELETE_SUCCESS') });
      await this.loadVendors();
    } catch {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('VENDOR_MASTER.VENDOR_DELETE_ERROR') });
    } finally {
      this.loading = false;
    }
  }

  clear(table: any) { table.clear(); }
}
