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
import { PartyService } from '../party.service';
import { PartyFormData } from '../../models/party.model';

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
    ToastModule
  ],
  templateUrl: './party-form.component.html',
  styleUrls: ['./party-form.component.css'],
  providers: [MessageService]
})
export class PartyFormComponent implements OnInit {
  form!: FormGroup;
  isEditMode: boolean = false;
  partyId: number | null = null;
  submitted: boolean = false;
  loading: boolean = false;

  categoryOptions = [
    { label: 'Customer', value: 'Customer' },
    { label: 'Vendor', value: 'Vendor' },
    { label: 'Both', value: 'Both' }
  ];

  statusOptions = [
    { label: 'Active', value: 'Active' },
    { label: 'Inactive', value: 'Inactive' }
  ];

  private fb = inject(FormBuilder);
  private partyService = inject(PartyService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private messageService = inject(MessageService);

  ngOnInit() {
    this.initForm();
    this.partyId = this.route.snapshot.params['id'] ? +this.route.snapshot.params['id'] : null;
    this.isEditMode = !!this.partyId;
    
    if (this.isEditMode) {
      this.loadParty();
    }
  }

  initForm() {
    this.form = this.fb.group({
      party_name: ['', [Validators.required, Validators.maxLength(100)]],
      category: ['Customer'],
      gstin: ['', [Validators.maxLength(15)]],
      pan: ['', [Validators.maxLength(10)]],
      billing_address: [''],
      shipping_address: [''],
      mobile: ['', [Validators.maxLength(15)]],
      email: ['', [Validators.email]],
      credit_limit: [0],
      opening_balance: [0],
      status: ['Active']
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