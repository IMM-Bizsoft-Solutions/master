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
    IconFieldModule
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

  private customerService = inject(CustomerService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslatePipe);
  private fb = inject(FormBuilder);
  private lovService = inject(LovService);

  ngOnInit() {
    this.initForm();
    this.loadLovOptions();
    this.loadCustomers();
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
        sub_customer: [false]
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
  }

  loadLovOptions() {
    this.lovService.getByGroup('TITLE').subscribe({
      next: (res: any) => {
        const items = res.result || [];
        this.titleOptions = items.map((item: any) => ({ label: item.text, value: item.value }));
      }
    });

    this.lovService.getByGroup('PAYMENT_METHODS').subscribe({
      next: (res: any) => {
        const items = res.result || [];
        this.paymentMethodOptions = items.map((item: any) => ({ label: item.text, value: item.value }));
      }
    });

    this.lovService.getByGroup('TERMS').subscribe({
      next: (res: any) => {
        const items = res.result || [];
        this.termsOptions = items.map((item: any) => ({ label: item.text, value: item.value }));
      }
    });

    this.lovService.getByGroup('DELIVERY_OPTIONS').subscribe({
      next: (res: any) => {
        const items = res.result || [];
        this.deliveryOptions = items.map((item: any) => ({ label: item.text, value: item.value }));
      }
    });

    this.lovService.getByGroup('LANGUAGES').subscribe({
      next: (res: any) => {
        const items = res.result || [];
        this.languageOptions = items.map((item: any) => ({ label: item.text, value: item.value }));
      }
    });

    this.lovService.getByGroup('CUSTOMER_TYPE').subscribe({
      next: (res: any) => {
        const items = res.result || [];
        this.customerTypeOptions = items.map((item: any) => ({ label: item.text, value: item.value }));
      }
    });

    this.lovService.getByGroup('TAX').subscribe({
      next: (res: any) => {
        const items = res.result || [];
        this.taxOptions = items.map((item: any) => ({ label: item.text, value: item.value }));
      }
    });
  }

  loadCustomers() {
    this.loading = true;
    this.customerService.getAll().subscribe({
      next: (data: Customer[]) => {
        this.customers = data;
        this.loading = false;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('CUSTOMER_MASTER.CUSTOMER_LOAD_ERROR') });
        this.loading = false;
      }
    });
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

    this.form.patchValue({
      name_contact_info: customer.name_contact_info || {},
      address_info: customer.address_info || {
        billing_address: { address_line1: '', address_line2: '', city: '', state: '', country: '', pincode: '' },
        shipping_address: { address_line1: '', address_line2: '', city: '', state: '', country: '', pincode: '' },
        same_as_billing: false
      },
      payment_info: customer.payment_info || { payment_method: '', terms: '', delivery_options: '', language: '', credit_limit: 0 },
      additional_info: customer.additional_info || { customer_type: '', taxes: '', opening_bal: 0, date: '' }
    });

    this.drawerVisible = true;
  }

  closeDrawer() {
    this.drawerVisible = false;
    this.submitted = false;
  }

  onSubmit() {
    this.submitted = true;

    if (this.form.invalid) {
      return;
    }

    this.loading = true;
    const formValue = this.form.value;
    const formData: CustomerFormData = {
      name_contact_info: formValue.name_contact_info,
      address_info: formValue.address_info,
      payment_info: formValue.payment_info,
      additional_info: formValue.additional_info,
      active: 'Y'
    };

    if (this.isEditMode && this.selectedCustomerId) {
      this.customerService.update(this.selectedCustomerId, formData).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('CUSTOMER_MASTER.CUSTOMER_UPDATE_SUCCESS') });
          this.closeDrawer();
          this.loadCustomers();
          this.loading = false;
        },
        error: () => {
          this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('CUSTOMER_MASTER.CUSTOMER_UPDATE_ERROR') });
          this.loading = false;
        }
      });
    } else {
      this.customerService.create(formData).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('CUSTOMER_MASTER.CUSTOMER_SAVE_SUCCESS') });
          this.closeDrawer();
          this.loadCustomers();
          this.loading = false;
        },
        error: () => {
          this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('CUSTOMER_MASTER.CUSTOMER_SAVE_ERROR') });
          this.loading = false;
        }
      });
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

  deleteCustomer(customer: Customer) {
    if (!customer.id) return;

    this.loading = true;
    this.customerService.delete(customer.id).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('CUSTOMER_MASTER.CUSTOMER_DELETE_SUCCESS') });
        this.loadCustomers();
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('CUSTOMER_MASTER.CUSTOMER_DELETE_ERROR') });
        this.loading = false;
      }
    });
  }

  clear(table: any) {
    table.clear();
  }
}
