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
  selector: 'app-customer-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    TableModule,
    ButtonModule,
    RippleModule,
    InputTextModule,
    ToastModule,
    ConfirmDialogModule,
    TooltipModule,
    ToolbarModule,
    FluidModule,
    DrawerModule,
    PanelModule,
    InputNumberModule,
    SelectModule,
    CheckboxModule,
    CalendarModule,
    TranslateModule,
    InputIconModule,
    IconFieldModule,
    HasPermissionDirective
  ],
  templateUrl: './customer-list.component.html',
  providers: [MessageService, ConfirmationService, TranslatePipe]
})
export class CustomerListComponent implements OnInit {
  customers: Customer[] = [];
  searchTerm: string = '';
  loading: boolean = false;
  drawerVisible = false;
  isEditMode = false;
  selectedCustomerId: string | null = null;
  form!: FormGroup;
  submitted = false;

  titleOptions: any[] = [];
  paymentMethodOptions: any[] = [];
  termsOptions: any[] = [];
  deliveryOptions: any[] = [];
  languageOptions: any[] = [];
  customerTypeOptions: any[] = [];
  taxOptions: any[] = [];
  parentCustomerOptions: any[] = [];
  parentCustomersLoaded = false;

  private api = inject(WebApiService);
  private appLov = inject(AppLovService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslatePipe);
  private fb = inject(FormBuilder);

  async ngOnInit() {
    this.initForm();
    await this.loadLovOptions();
    await this.loadCustomers();
  }

  initForm() {
    this.form = this.fb.group({
      name_contact_info: this.fb.group({
        title: [''],
        first_name: [''],
        company_name: [''],
        middle_name: [''],
        last_name: [''],
        display_name: ['', Validators.required],
        email: [''],
        mobile_number: [''],
        fax: [''],
        website: [''],
        sub_customer: [false],
        parent_customer: [''],
        billing_address_customer: [false]
      }),
      address_info: this.fb.group({
        billing_address: this.fb.group({
          address_line1: [''],
          address_line2: [''],
          city: [''],
          state: [''],
          country: [''],
          pincode: ['']
        }),
        shipping_address: this.fb.group({
          address_line1: [''],
          address_line2: [''],
          city: [''],
          state: [''],
          country: [''],
          pincode: ['']
        }),
        same_as_billing: [false]
      }),
      payment_info: this.fb.group({
        payment_method: [''],
        terms: [''],
        delivery_options: [''],
        language: [''],
        credit_limit: [0]
      }),
      additional_info: this.fb.group({
        customer_type: [''],
        taxes: [''],
        opening_bal: [0],
        date: ['']
      })
    });

    this.form.get('address_info.same_as_billing')?.valueChanges.subscribe(checked => {
      const billing = this.form.get('address_info.billing_address')?.value;
      const shippingGroup = this.form.get('address_info.shipping_address') as FormGroup;
      if (checked && shippingGroup) {
        shippingGroup.patchValue({ ...billing });
        Object.keys(shippingGroup.controls).forEach(key => {
          shippingGroup.get(key)?.disable();
        });
      } else if (shippingGroup) {
        shippingGroup.reset({
          address_line1: '', address_line2: '', city: '',
          state: '', country: '', pincode: ''
        });
        Object.keys(shippingGroup.controls).forEach(key => {
          shippingGroup.get(key)?.enable();
        });
      }
    });

    this.form.get('name_contact_info.sub_customer')?.valueChanges.subscribe(checked => {
      if (checked && !this.parentCustomersLoaded) {
        this.loadParentCustomers();
      }
      if (!checked) {
        this.form.get('name_contact_info.parent_customer')?.reset();
        this.form.get('name_contact_info.billing_address_customer')?.reset();
        this.enableBillingFields();
      }
    });

    this.form.get('name_contact_info.parent_customer')?.valueChanges.subscribe(parentId => {
      if (parentId && this.form.get('name_contact_info.billing_address_customer')?.value) {
        this.copyBillingFromParent(parentId);
      }
    });

    this.form.get('name_contact_info.billing_address_customer')?.valueChanges.subscribe(checked => {
      const parentId = this.form.get('name_contact_info.parent_customer')?.value;
      if (checked && parentId) {
        this.copyBillingFromParent(parentId);
      } else {
        this.enableBillingFields();
        this.form.get('address_info.billing_address')?.reset({
          address_line1: '', address_line2: '', city: '',
          state: '', country: '', pincode: ''
        });
      }
    });
  }

  async loadLovOptions() {
    try {
      const data = await this.appLov.getLovByGrpCode([
        'TITLE', 'PAYMENT_METHODS', 'TERMS', 'DELIVERY_OPTIONS',
        'LANGUAGES', 'CUSTOMER_TYPE', 'TAX'
      ]);
      this.titleOptions = (data['TITLE'] || []).map(i => ({ label: i.text, value: i.value }));
      this.paymentMethodOptions = (data['PAYMENT_METHODS'] || []).map(i => ({ label: i.text, value: i.value }));
      this.termsOptions = (data['TERMS'] || []).map(i => ({ label: i.text, value: i.value }));
      this.deliveryOptions = (data['DELIVERY_OPTIONS'] || []).map(i => ({ label: i.text, value: i.value }));
      this.languageOptions = (data['LANGUAGES'] || []).map(i => ({ label: i.text, value: i.value }));
      this.customerTypeOptions = (data['CUSTOMER_TYPE'] || []).map(i => ({ label: i.text, value: i.value }));
      this.taxOptions = (data['TAX'] || []).map(i => ({ label: i.text, value: i.value }));
    } catch {
      this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Failed to load options' });
    }
  }

  async loadParentCustomers() {
    try {
      const res: any = await this.api.get('parties?key_group=C');
      const customers: Customer[] = res.result || res;
      this.parentCustomerOptions = customers
        .filter((c: Customer) => !this.isEditMode || c.id !== this.selectedCustomerId)
        .map((c: Customer) => ({ label: c.name_contact_info.display_name, value: c.id }));
      this.parentCustomersLoaded = true;
    } catch {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load parent customers' });
    }
  }

  async copyBillingFromParent(parentId: string) {
    try {
      const res: any = await this.api.get('parties/' + parentId);
      const parent: Customer = res.result || res;
      const billing = parent.address_info?.billing_address;
      if (billing) {
        this.form.get('address_info.billing_address')?.patchValue(billing);
        this.disableBillingFields();
      }
    } catch {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load parent customer' });
    }
  }

  disableBillingFields() {
    const billingGroup = this.form.get('address_info.billing_address') as FormGroup;
    if (billingGroup) {
      Object.keys(billingGroup.controls).forEach(key => {
        billingGroup.get(key)?.disable();
      });
    }
  }

  enableBillingFields() {
    const billingGroup = this.form.get('address_info.billing_address') as FormGroup;
    if (billingGroup) {
      Object.keys(billingGroup.controls).forEach(key => {
        billingGroup.get(key)?.enable();
      });
    }
  }

  async loadCustomers() {
    this.loading = true;
    try {
      const res: any = await this.api.get('parties?key_group=C');
      this.customers = res.result || res || [];
    } catch {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('CUSTOMER_MASTER.CUSTOMER_LOAD_ERROR') });
    } finally {
      this.loading = false;
    }
  }

  filterCustomers(event: any, dt: any) {
    dt.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  showAddDrawer() {
    this.isEditMode = false;
    this.selectedCustomerId = null;
    this.submitted = false;
    this.initForm();
    this.drawerVisible = true;
  }

  showEditDrawer(customer: Customer) {
    this.isEditMode = true;
    this.selectedCustomerId = customer.id;
    this.submitted = false;
    this.initForm();
    
     const additionalInfo = customer.additional_info
      ? { ...customer.additional_info }
      : { customer_type: '', taxes: '', opening_bal: 0, date: '' };
    if (additionalInfo.date != null) {
      const parsed = new Date(additionalInfo.date);
      if (!isNaN(parsed.getTime())) {
        additionalInfo.date = parsed;
      }
    }
    this.form.patchValue({
      name_contact_info: customer.name_contact_info || {},
      address_info: customer.address_info || {
        billing_address: { address_line1: '', address_line2: '', city: '', state: '', country: '', pincode: '' },
        shipping_address: { address_line1: '', address_line2: '', city: '', state: '', country: '', pincode: '' },
        same_as_billing: false
      },
      payment_info: customer.payment_info || { payment_method: '', terms: '', delivery_options: '', language: '', credit_limit: 0 },
      additional_info: additionalInfo
    });

    if (customer.name_contact_info?.sub_customer) {
      this.loadParentCustomers();
      if (customer.name_contact_info?.billing_address_customer && customer.name_contact_info?.parent_customer) {
        this.copyBillingFromParent(customer.name_contact_info.parent_customer);
      }
    }

    this.drawerVisible = true;
  }

  closeDrawer() {
    this.drawerVisible = false;
    this.submitted = false;
    this.parentCustomerOptions = [];
    this.parentCustomersLoaded = false;
  }

  async onSubmit() {
    this.submitted = true;

    if (this.form.invalid) {
      return;
    }

    this.loading = true;
    const formValue = this.form.value;
    const additionalInfo = { ...formValue.additional_info };
    if (additionalInfo.date) {
      const d = new Date(additionalInfo.date);
      if (!isNaN(d.getTime())) {
        additionalInfo.date = d.toISOString().split('T')[0];
      }
    }
    const formData: CustomerFormData = {
      name_contact_info: formValue.name_contact_info,
      address_info: formValue.address_info,
      payment_info: formValue.payment_info,
      additional_info: additionalInfo,
      active: 'Y',
      key_group: 'C'
    };

    try {
      if (this.isEditMode && this.selectedCustomerId) {
        await this.api.put('parties/' + this.selectedCustomerId, formData);
        this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('CUSTOMER_MASTER.CUSTOMER_UPDATE_SUCCESS') });
      } else {
        await this.api.post('parties', formData);
        this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('CUSTOMER_MASTER.CUSTOMER_SAVE_SUCCESS') });
      }
      this.closeDrawer();
      await this.loadCustomers();
    } catch {
      const key = this.isEditMode ? 'CUSTOMER_MASTER.CUSTOMER_UPDATE_ERROR' : 'CUSTOMER_MASTER.CUSTOMER_SAVE_ERROR';
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform(key) });
    } finally {
      this.loading = false;
    }
  }

  confirmDelete(customer: Customer) {
    this.confirmationService.confirm({
      key: 'DeleteCustomer',
      message: this.translate.transform('CUSTOMER_MASTER.CUSTOMER_DELETE_CONF'),
      header: this.translate.transform('APP_CONFIRMATION'),
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.deleteCustomer(customer);
      }
    });
  }

  async deleteCustomer(customer: Customer) {
    if (!customer.id) return;
    this.loading = true;
    try {
      await this.api.delete('parties/' + customer.id);
      this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('CUSTOMER_MASTER.CUSTOMER_DELETE_SUCCESS') });
      await this.loadCustomers();
    } catch {
      this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('CUSTOMER_MASTER.CUSTOMER_DELETE_ERROR') });
    } finally {
      this.loading = false;
    }
  }

  clear(table: any) {
    table.clear();
  }
}
