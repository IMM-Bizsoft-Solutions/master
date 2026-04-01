import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { DropdownModule } from 'primeng/dropdown';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { LedgerService } from '../ledger.service';
import { LedgerFormData } from '../../models/ledger.model';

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
    DropdownModule,
    ButtonModule,
    ToastModule
  ],
  templateUrl: './ledger-form.component.html',
  styleUrls: ['./ledger-form.component.css'],
  providers: [MessageService]
})
export class LedgerFormComponent implements OnInit {
  form!: FormGroup;
  isEditMode: boolean = false;
  ledgerId: number | null = null;
  submitted: boolean = false;
  loading: boolean = false;

  private fb = inject(FormBuilder);
  private ledgerService = inject(LedgerService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private messageService = inject(MessageService);

  categoryOptions = [
    { label: 'Supplier', value: 'Supplier' },
    { label: 'Customer', value: 'Customer' },
    { label: 'Expense', value: 'Expense' },
    { label: 'Income', value: 'Income' },
    { label: 'Bank', value: 'Bank' },
    { label: 'Cash', value: 'Cash' }
  ];

  ledgerGroupOptions = [
    { label: 'Sundry Creditors', value: 'Sundry Creditors' },
    { label: 'Sundry Debtors', value: 'Sundry Debtors' },
    { label: 'Direct Expenses', value: 'Direct Expenses' },
    { label: 'Indirect Expenses', value: 'Indirect Expenses' },
    { label: 'Direct Income', value: 'Direct Income' },
    { label: 'Indirect Income', value: 'Indirect Income' },
    { label: 'Bank Accounts', value: 'Bank Accounts' },
    { label: 'Cash in Hand', value: 'Cash in Hand' }
  ];

  statusOptions = [
    { label: 'Active', value: 'Active' },
    { label: 'Inactive', value: 'Inactive' }
  ];

  ngOnInit() {
    this.initForm();
    this.ledgerId = this.route.snapshot.params['id'] ? +this.route.snapshot.params['id'] : null;
    this.isEditMode = !!this.ledgerId;
    
    if (this.isEditMode) {
      this.loadLedger();
    }
  }

  initForm() {
    this.form = this.fb.group({
      ledger_name: ['', [Validators.required, Validators.maxLength(100)]],
      category: [''],
      ledger_group: [''],
      gstin: ['', [Validators.maxLength(15)]],
      pan: ['', [Validators.maxLength(10)]],
      email: ['', [Validators.email]],
      mobile: ['', [Validators.maxLength(15)]],
      opening_balance: [0],
      status: ['Active']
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