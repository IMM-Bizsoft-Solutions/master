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
import { PartyService } from '../../../../services/party.service';
import { PartyFormData } from '../../../../models/party.model';
import { LovService } from '../../../../services/lov.service';

@Component({
  selector: 'app-party-form',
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
  templateUrl: './party-form.component.html',
  styleUrl: './party-form.component.css',
  providers: [MessageService]
})
export class PartyFormComponent implements OnInit {
  form!: FormGroup;
  isEditMode: boolean = false;
  partyId: number | null = null;
  submitted: boolean = false;
  loading: boolean = false;

  categoryOptions: any[] = [];
  statusOptions: any[] = [];

  private fb = inject(FormBuilder);
  private partyService = inject(PartyService);
  private lovService = inject(LovService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private messageService = inject(MessageService);

  ngOnInit() {
    this.initForm();
    this.loadLovOptions();
    this.partyId = this.route.snapshot.params['id'] ? +this.route.snapshot.params['id'] : null;
    this.isEditMode = !!this.partyId;
    
    if (this.isEditMode) {
      this.loadParty();
    }
  }

  loadLovOptions() {
    this.lovService.getByGroup('CUSTOMER_CATEGORY_').subscribe({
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
      party_name: ['', [Validators.required, Validators.maxLength(100)]],
      category: [null],
      gstin: ['', [Validators.maxLength(15)]],
      pan: ['', [Validators.maxLength(10)]],
      billing_address: [''],
      shipping_address: [''],
      mobile: ['', [Validators.maxLength(15)]],
      email: ['', [Validators.email]],
      credit_limit: [0],
      opening_balance: [0],
      status: [null]
    });
  }

  loadParty() {
    this.loading = true;
    this.partyService.getById(this.partyId!).subscribe({
      next: (data) => {
        this.form.patchValue(data);
        this.loading = false;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load party data' });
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
    const formData: PartyFormData = this.form.value;

    if (this.isEditMode) {
      this.partyService.update(this.partyId!, formData).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Party updated successfully' });
          setTimeout(() => this.router.navigate(['/parties']), 1500);
        },
        error: (err) => {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.detail || 'Failed to update party' });
          this.loading = false;
        }
      });
    } else {
      this.partyService.create(formData).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Party created successfully' });
          setTimeout(() => this.router.navigate(['/parties']), 1500);
        },
        error: (err) => {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.detail || 'Failed to create party' });
          this.loading = false;
        }
      });
    }
  }

  onCancel() {
    this.router.navigate(['/parties']);
  }

  get f() {
    return this.form.controls;
  }
}
