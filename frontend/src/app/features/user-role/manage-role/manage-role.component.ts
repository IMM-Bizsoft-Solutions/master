import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { TabViewModule } from 'primeng/tabview';
import { InputTextModule } from 'primeng/inputtext';
import { InputSwitchModule } from 'primeng/inputswitch';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { TableModule } from 'primeng/table';
import { CheckboxModule } from 'primeng/checkbox';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { MessageModule } from 'primeng/message';
import { ToolbarModule } from 'primeng/toolbar';
import { FluidModule } from 'primeng/fluid';
import { MessageService } from 'primeng/api';
import { UserRoleService } from '../../../services/user-role.service';
import { Role, RoleFormData, AppFeature, Permission } from '../../../models/user-role.model';
import { TranslatePipe, TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-manage-role',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    TabViewModule,
    InputTextModule,
    InputSwitchModule,
    ButtonModule,
    ToastModule,
    TableModule,
    CheckboxModule,
    ProgressSpinnerModule,
    MessageModule,
    ToolbarModule,
    FluidModule,
    TranslateModule
  ],
  templateUrl: './manage-role.component.html',
  providers: [MessageService, TranslatePipe]
})
export class ManageRoleComponent implements OnInit {
  form!: FormGroup;
  isEditMode: boolean = false;
  roleId: string | null = null;
  submitted: boolean = false;
  loading: boolean = false;
  saving: boolean = false;
  activeTab: number = 0;
   role_code:string | null = null;
   role_name:string | null = null;
  features: AppFeature[] = [];
  permissions: Permission[] = [];

  private fb = inject(FormBuilder);
  private userRoleService = inject(UserRoleService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private messageService = inject(MessageService);
  private translate = inject(TranslatePipe);

  ngOnInit() {
    this.initForm();
    
    this.roleId = this.route.snapshot.params['id'] || null;
    this.isEditMode = !!this.roleId;
    
    if (this.isEditMode) {
      this.loadDataForEdit();
    } else {
      this.loadFeatures();
    }
  }

  initForm() {
    this.form = this.fb.group({
      role_code: ['', [Validators.required, Validators.maxLength(50)]],
      role_name: ['', [Validators.required, Validators.maxLength(100)]]
    });
  }

  loadFeatures() {
    this.userRoleService.getFeatures().subscribe({
      next: (data) => {
        this.features = data;
        this.permissions = data.map(f => ({
          feature_id: f.id,
          feature_name: f.feature_name,
          allow_view: 'N',
          allow_write: 'N',
          allow_delete: 'N'
        }));
      },
      error: () => {
        this.messageService.add({ severity: 'warn', summary: this.translate.transform('APP_WARNING'), detail: this.translate.transform('ROLE_MASTER.ROLE_LOAD_FEATURES_ERROR') });
      }
    });
  }

  loadDataForEdit() {
    if (!this.roleId) return;
    
    this.loading = true;
    
    forkJoin({
      features: this.userRoleService.getFeatures(),
      role: this.userRoleService.getById(this.roleId)
    }).subscribe({
      next: ({ features, role }) => {
        this.features = features;
        
        this.permissions = features.map(f => {
          const existing = role.permissions.find((p: Permission) => p.feature_id === f.id);
          return existing ? { ...existing } : {
            feature_id: f.id,
            feature_name: f.feature_name,
            allow_view: 'N',
            allow_write: 'N',
            allow_delete: 'N'
          };
        });
        
        this.form.patchValue({
          role_code: role.role_code,
          role_name: role.role_name
        });
        
        this.loading = false;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: this.translate.transform('ROLE_MASTER.ROLE_LOAD_ERROR') });
        this.loading = false;
      }
    });
  }

  onSubmit() {
    this.submitted = true;
    
    if (this.form.invalid) {
      this.messageService.add({ severity: 'warn', summary: this.translate.transform('APP_WARNING'), detail: this.translate.transform('VALIDATION.VALIDATION_MSG') });
      this.activeTab = 0;
      return;
    }

    if (!this.hasAtLeastOnePermission) {
      this.messageService.add({ severity: 'warn', summary: this.translate.transform('APP_WARNING'), detail: this.translate.transform('ROLE_MASTER.SELECT_ONE_PERMISSION') });
      this.activeTab = 1;
      return;
    }
    
    this.saving = true;
    
    const formData: RoleFormData = {
      id: this.roleId,
      role_code: this.form.value.role_code,
      role_name: this.form.value.role_name,
      active: 'Y',
      permissions: this.permissions
    };

    if (this.isEditMode && this.roleId) {
      this.userRoleService.update(this.roleId, formData).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('ROLE_MASTER.ROLE_UPDATE_SUCCESS') });
          this.saving = false;
          setTimeout(() => this.router.navigate(['/user-role']), 1500);
        },
        error: (err) => {
          this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: err.error?.detail || this.translate.transform('ROLE_MASTER.ROLE_SAVE_ERROR') });
          this.saving = false;
        }
      });
    } else {
      this.userRoleService.create(formData).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: this.translate.transform('APP_SUCCESS'), detail: this.translate.transform('ROLE_MASTER.ROLE_SUCCESS') });
          this.saving = false;
          setTimeout(() => this.router.navigate(['/user-role']), 1500);
        },
        error: (err) => {
          this.messageService.add({ severity: 'error', summary: this.translate.transform('APP_ERROR'), detail: err.error?.detail || this.translate.transform('ROLE_MASTER.ROLE_SAVE_ERROR') });
          this.saving = false;
        }
      });
    }
  }

  onCancel() {
    this.router.navigate(['/user-role']);
  }

  onPermissionChange(featureId: string, type: 'view' | 'write' | 'delete', checked: boolean) {
    const perm = this.permissions.find(p => p.feature_id === featureId);
    if (perm) {
      if (type === 'view') {
        perm.allow_view = checked ? 'Y' : 'N';
      } else if (type === 'write') {
        perm.allow_write = checked ? 'Y' : 'N';
      } else if (type === 'delete') {
        perm.allow_delete = checked ? 'Y' : 'N';
      }
    }
  }

  isPermissionChecked(featureId: string, type: 'view' | 'write' | 'delete'): boolean {
    const perm = this.permissions.find(p => p.feature_id === featureId);
    if (!perm) return false;
    if (type === 'view') return perm.allow_view === 'Y';
    if (type === 'write') return perm.allow_write === 'Y';
    if (type === 'delete') return perm.allow_delete === 'Y';
    return false;
  }

  get f() {
    return this.form.controls;
  }

  get hasAtLeastOnePermission(): boolean {
    return this.permissions.some(p => 
      p.allow_view === 'Y' || p.allow_write === 'Y' || p.allow_delete === 'Y'
    );
  }
}
