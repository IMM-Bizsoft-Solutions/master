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
import { LedgerService } from '../../../../services/ledger.service';
import { LovService } from '../../../../services/lov.service';
import { LedgerFormData } from '../../../../models/ledger.model';

@Component({
  selector: 'app-ledger-form',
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
  templateUrl: './ledger-form.component.html',
  providers: [MessageService]
})
export class LedgerFormComponent implements OnInit {
  form!: FormGroup;
  isEditMode: boolean = false;
  ledgerId: number | null = null;
  submitted: boolean = false;
  loading: boolean = false;

  categoryOptions: any[] = [];
  customerCategoryOptions: any[] = [];
  catOptions: any[] = [];
  ledgerGroupOptions: any[] = [];
  statusOptions: any[] = [];

  private fb = inject(FormBuilder);
  private ledgerService = inject(LedgerService);
  private lovService = inject(LovService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private messageService = inject(MessageService);

  ngOnInit() {
    this.initForm();
    this.loadLovOptions();
    this.ledgerId = this.route.snapshot.params['id'] ? +this.route.snapshot.params['id'] : null;
    this.isEditMode = !!this.ledgerId;
    
    if (this.isEditMode) {
      this.loadLedger();
    }
  }

  loadLovOptions() {
    this.lovService.getByGroup('LEDGER_CATEGORY').subscribe({
      next: (res: any) => {
        const items = res.result || [];
        this.categoryOptions = items.map((item: any) => ({
          label: item.text,
          value: item.value
        }));
      },
      error: () => {
        this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Failed to load category options' });
      }
    });
    this.lovService.getByGroup('CUSTOMER_CATEGORY_').subscribe({
      next: (res: any) => {
        const items = res.result || [];
        this.customerCategoryOptions = items.map((item: any) => ({
          label: item.text,
          value: item.value
        }));
      },
      error: () => {
        this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Failed to load customer category options' });
      }
    });
    this.lovService.getByGroup('CATEGORY').subscribe({
      next: (res: any) => {
        const items = res.result || [];
        this.catOptions = items.map((item: any) => ({
          label: item.text,
          value: item.value
        }));
      },
      error: () => {
        this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Failed to load category options' });
      }
    });
    this.lovService.getByGroup('LEDGER_GROUP').subscribe({
      next: (res: any) => {
        const items = res.result || [];
        this.ledgerGroupOptions = items.map((item: any) => ({
          label: item.text,
          value: item.value
        }));
      },
      error: () => {
        this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Failed to load ledger group options' });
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
  }  //   });
  //   this.lovService.getByGroup('CUSTOMER_CATEGORY_').subscribe({
  //     next: (res: any) => {
  //       const items = res.result || [];
  //       this.categoryOptions = items.map((item: any) => ({
  //         label: item.text,
  //         value: item.value
  //       }));
  //     },
  //     error: () => {
  //       this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Failed to load category options' });
  //     }
  //   });
  //   this.lovService.getByGroup('CATEGORY').subscribe({
  //     next: (res: any) => {
  //       const items = res.result || [];
  //       this.categoryOptions = items.map((item: any) => ({
  //         label: item.text,
  //         value: item.value
  //       }));
  //     },
  //     error: () => {
  //       this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Failed to load category options' });
  //     }
  //   });
  //   this.lovService.getByGroup('LEDGER_GROUP').subscribe({
  //     next: (res: any) => {
  //       const items = res.result || [];
  //       this.ledgerGroupOptions = items.map((item: any) => ({
  //         label: item.text,
  //         value: item.value
  //       }));
  //     },
  //     error: () => {
  //       this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Failed to load ledger group options' });
  //     }
  //   });

  //   this.lovService.getByGroup('STATUS').subscribe({
  //     next: (res: any) => {
  //       const items = res.result || [];
  //       this.statusOptions = items.map((item: any) => ({
  //         label: item.text,
  //         value: item.value
  //       }));
  //     },
  //     error: () => {
  //       this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Failed to load status options' });
  //     }
  //   });
  // }

  initForm() {
    this.form = this.fb.group({
      ledger_name: ['', [Validators.required, Validators.maxLength(100)]],
      category: [null],
      customer_category: [null],
      cat: [null],
      ledger_group: [null],
      gstin: ['', [Validators.maxLength(15)]],
      pan: ['', [Validators.maxLength(10)]],
      email: ['', [Validators.email]],
      mobile: ['', [Validators.maxLength(15)]],
      billing_address: [''],
      shipping_address: [''],
      credit_limit: [0],
      opening_balance: [0],
      status: [null]
    });
  }

  loadLedger() {
    this.loading = true;
    this.ledgerService.getById(this.ledgerId!).subscribe({
      next: (data) => {
        this.form.patchValue(data);
        this.loading = false;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load ledger data' });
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
    const formData: LedgerFormData = this.form.value;

    if (this.isEditMode) {
      this.ledgerService.update(this.ledgerId!, formData).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Ledger updated successfully' });
          setTimeout(() => this.router.navigate(['/ledgers']), 1500);
        },
        error: (err) => {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.detail || 'Failed to update ledger' });
          this.loading = false;
        }
      });
    } else {
      this.ledgerService.create(formData).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Ledger created successfully' });
          setTimeout(() => this.router.navigate(['/ledgers']), 1500);
        },
        error: (err) => {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.detail || 'Failed to create ledger' });
          this.loading = false;
        }
      });
    }
  }

  onCancel() {
    this.router.navigate(['/ledgers']);
  }

  get f() {
    return this.form.controls;
  }
}
